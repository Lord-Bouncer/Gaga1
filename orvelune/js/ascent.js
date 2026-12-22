// Only the chapter's gift and unused spring survive a reload. The map is derived from the floor.
let ascentPage='home', ascentChoice=2
const gifts=[null,['Жатва','Кровавая жатва','Лечение на 8% нанесённого урона'],['Покров','Божественный покров','Щит на 18% здоровья в начале боя'],['Эхо','Эхо рассвета','+35% заряда ульты в начале боя']]
const ascentSteps=[[],['fight'],['fight','chest'],['mystery'],['fight'],['fight','chest'],['spring'],['mystery'],['fight','chest'],['fight'],['boss']]
const ascentLabels={fight:'В бой',chest:'Открыть сундук',mystery:'Событие',spring:'Источник',boss:'Хранитель'}
function inAscent(){return state.activeTab==='battle'&&state.battleTab==='tower'}
function ascentGift(){
 const t=state.tower
 return t.giftChapter===Math.ceil(t.floor/10)&&[1,2,3].includes(t.gift)?t.gift:0
}
function ascentStart(cfg,team){
 cfg.gift=ascentGift()
 for(const f of team){
  if(cfg.gift===2)kitWard(f,f.maxHp*.18)
  if(cfg.gift===3)f.ult=Math.min(100,f.ult+35)
  if(state.tower.spring===Math.ceil(cfg.td.floor/10))kitWard(f,f.maxHp*.12)
 }
}
function ascentWon(td){
 state.tower.spring=0
 if(td.isBoss)state.tower.gift=state.tower.giftChapter=0
 ascentPage=td.isBoss?'home':ascentGift()?'map':'gift'
 ascentChoice=2
}
function ascentGo(page){
 ascentPage=page
 renderBattleHub()
 syncRoutes()
}
function ascentBack(){
 if(ascentPage==='home')switchBattleTab('arena')
 else ascentGo('home')
}
function ascentSave(change){
 const before={...state.tower},coins=state.coins
 change(state.tower)
 if(saveState())return true
 state.tower=before
 state.coins=coins
 return false
}
function ascentAccept(){
 if(!inAscent()||ascentPage!=='gift'||ascentGift()||state.tower.floor%10===1)return
 if(ascentSave(t=>{t.gift=ascentChoice;t.giftChapter=Math.ceil(t.floor/10)}))ascentGo('map')
}
function ascentInfo(){
 const t=state.tower
 gameQuestionBox('Глава '+Math.ceil(t.floor/10)+' · Этаж '+t.floor+'\nВыбирай сияющие узлы. Мечи дают опыт и добычу за победу, сундук — только монеты. После первого боя выбери один дар до конца главы. На каждом десятом этаже тебя ждёт хранитель. Поражение не отнимает прогресс.','notice')
}
async function ascentVisit(btn,kind,floor){
 const active=()=>inAscent()&&btn.isConnected&&state.tower.floor===floor&&!isBusy
 if(!active()||!ascentSteps[(floor-1)%10+1].includes(kind))return
 if(!getTopSquad().length)return showToast('Сначала получи героя в призыве')
 const map=btn.closest('.ascCanvas')
 if(map.hasAttribute('inert'))return
 map.inert=true
 const hero=map.querySelector('.ascTraveler')
 if(hero?.animate&&!map.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const a=hero.getBoundingClientRect(),b=btn.getBoundingClientRect()
  const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.bottom
  hero.classList.add('moving')
  await hero.animate({transform:['translate(0,0)','translate('+x*.28+'px,'+y*.62+'px)','translate('+x+'px,'+y+'px) scale(.8)']},{duration:480,easing:'ease-in-out'}).finished.catch(()=>{})
 }
 hero?.classList.remove('moving')
 map.inert=false
 if(!active())return
 if(kind==='fight'||kind==='boss')return openBattlePrep('tower',floor)
 const base=getTowerFloorData(floor).rewardCoins
 let coins=Math.round(base*.75),spring=false
 if(kind==='mystery'){
  const risk=floor%10===3
  const choice=await ascentEvent(risk,coins,base)
  if(!choice)return
  if(choice==='special'){
   spring=!risk
   coins=risk&&Math.random()<.5?base*2:0
  }
 }else{
  spring=kind==='spring'
  if(spring)coins=0
  if(!await gameQuestionBox(spring?'Источник даёт щит на 12% здоровья до первой победы. Эффект не суммируется с другим источником. Продолжить?':'Взять '+coins+' монет и пройти этаж без боя, опыта и другой добычи?'))return
 }
 if(!active()||!ascentSave(t=>{
  if(spring)t.spring=Math.ceil(floor/10)
  state.coins+=coins
  t.maxFloor=Math.max(t.maxFloor,floor)
  t.floor++
 }))return
 ascentGo('map')
 showToast(spring?'Щит источника активен':coins?'+'+coins+' монет':'Мозаика погасла. Путь открыт')
}
function ascentEvent(risk,coins,base){
 const dlg=document.createElement('dialog')
 dlg.className='ascSquad'
 const full=state.tower.spring===Math.ceil(state.tower.floor/10)
 dlg.innerHTML=`<strong>${risk?'Забытая мозаика':'Тихая часовня'}</strong>
 <p>${risk?'Испытать удачу? Равные шансы получить '+base*2+' монет или ничего.':full?'Щит источника уже действует. Можно взять монеты.':'Источник даёт щит на 12% здоровья до первой победы.'}</p>
 <form method="dialog" class="ascOptions"><button value="safe">${coins} монет</button>
 ${!risk&&full?'':'<button value="special">'+(risk?'Рискнуть':'Взять щит')+'</button>'}<button value="">Назад</button></form>`
 document.body.append(dlg)
 return new Promise(resolve=>{
  dlg.onclose=()=>{dlg.remove();resolve(dlg.returnValue)}
  dlg.showModal()
 })
}
function ascentSquad(){
 const list=CARDS_DB.filter(c=>state.owned[c.id]>0).map(c=>heroBy(c.id))
 if(!list.length)return showToast('Сначала получи героя в призыве')
 const order=getTopSquad().map(c=>c.id)
 const dlg=document.createElement('dialog')
 dlg.className='ascSquad'
 dlg.innerHTML='<strong>Отряд · до трёх героев</strong><section></section><button>Готово</button>'
 const ok=dlg.lastElementChild
 function paint(){
  ok.disabled=!order.length
  dlg.querySelector('section').innerHTML=list.map((c,i)=>`<button data-index="${i}" aria-pressed="${order.includes(c.id)}"><img src="${cardImage(c,false)}" alt="">${order.includes(c.id)?(order.indexOf(c.id)+1)+' · ':''}${c.name}</button>`).join('')
 }
 dlg.onclick=e=>{
  if(e.target===ok){
   const old=state.squadOrder
   state.squadOrder=order
   if(!saveState()){state.squadOrder=old;return}
   dlg.close();ascentGo('map');return
  }
  const b=e.target.closest('[data-index]')
  if(!b)return
  const id=list[b.dataset.index].id,n=order.indexOf(id)
  if(n>=0)order.splice(n,1)
  else if(order.length<3)order.push(id)
  paint()
 }
 dlg.onclose=()=>dlg.remove()
 document.body.append(dlg);paint();dlg.showModal()
}
// Source rectangles in the approved 1536 × 1024 sheet.
function ascArt(x,y,w,h){
 return `background-image:url(art/ascent/atlas.webp);background-size:${153600/w}% ${102400/h}%;background-position:${100*x/(1536-w)}% ${100*y/(1024-h)}%;aspect-ratio:${w}/${h}`
}
function ascSparks(){
 return Array.from({length:14},(_,i)=>`<i class="ascSpark" style="left:${(i*37+12)%97}%;top:${20+(i*19)%72}%;animation-delay:-${i*.64}s"></i>`).join('')
}
function ascGifts(){
 const g=gifts[ascentChoice]
 return `<div class="ascTemple" style="${ascArt(1030,0,504,330)}"></div>
 <div class="ascDeck">${[[1045,352,147,270],[1207,352,150,270],[1368,352,149,270]].map((r,i)=>`<button style="${ascArt(...r)}" aria-label="${gifts[i+1][0]}" aria-pressed="${ascentChoice===i+1}" onclick="ascentChoice=${i+1};ascentGo('gift')"></button>`).join('')}</div>
 <div class="ascEffect" aria-live="polite"><strong>${g[1]}</strong>${g[2]}<br>До конца главы</div>
 <div class="ascAltar" style="${ascArt(1030,793,504,229)}"></div>
 <button class="ascAccept" aria-label="Принять дар" style="${ascArt(1109,877,347,80)}" onclick="ascentAccept()"></button>`
}
function ascMap(f,n,i){
 const end=f+10-n,boss=BOSSES_DB[i],team=getTopSquad(),exact=f===5
 const coords={fight:[584,552,101,94],chest:[828,552,112,94],spring:[679,409,93,86],mystery:[720,297,70,78]}
 const lines=[],nodes=[]
 let prev=[[49,77]]
 function node(type,x,y,live){
  const gate=type==='boss',label=gate?boss.name+' · '+end:ascentLabels[type]
  const tag=live?'button':'div'
  nodes.push(`<${tag} class="ascNode ${type} ${live?'ready':''}" style="left:${x}%;top:${y}%" ${live?`onclick="ascentVisit(this,'${type}',${f})" aria-label="${label}"`:''}>
  ${exact?'':gate?`${i===0?`<span style="${ascArt(746,68,181,154)}"></span>`:beastArt(boss)}<b>${label}</b>`:`<span style="${ascArt(...coords[type])}"></span>`}</${tag}>`)
 }
 for(let k=0;k<Math.min(3,10-n);k++){
  const choices=ascentSteps[n+k],y=[59,45,33][k]
  const row=choices.map((type,j)=>{
   const x=choices.length===1?[51,41,47][k]:[24,73][j]
   node(type,x,y,!k)
   return [x,y]
  })
  for(const [x,y2] of row)for(const [a,b] of prev)lines.push(`<path class="${!k?'lit':''}" d="M${a} ${b*2} C${a} ${b+y2} ${x} ${b+y2} ${x} ${y2*2}"/>`)
  prev=row
 }
 const gx=exact?64:50,gy=n===10?43:18
 node('boss',gx,gy,n===10)
 for(const [x,y] of prev)lines.push(`<path class="${n===10?'lit':''}" d="M${x} ${y*2} Q${x} ${gy*2+10} ${gx} ${gy*2}"/>`)
 const gift=ascentGift(),spring=state.tower.spring===Math.ceil(f/10)
 return `${exact?`<div class="ascCoast" style="${ascArt(514,0,508,881)}"></div>`:`
 <div class="ascZone" style="background-image:url(art/dawn/zone${i}.webp)"></div>
 <div class="ascMapTitle">${regions[i][0]}<small>Этаж ${n} из 10</small></div>
 <svg class="ascRoad" viewBox="0 0 100 200" preserveAspectRatio="none"><g>${lines.join('')}</g><g>${lines.join('')}</g></svg>
 <div class="ascBase" style="${ascArt(684,746,156,97)}"></div>`}
 ${nodes.join('')}
 <div class="ascTraveler" style="${ascArt(706,682,80,113)}"></div>
 ${gift||spring?`<button class="ascStatus" onclick="gameQuestionBox('${gift?gifts[gift][2]+'. ':''}${spring?'Щит источника 12% до победы.':''}','notice')">${gift?gifts[gift][0]:''}${spring?' +12%':''}</button>`:''}
 <footer class="ascTeam">${[0,1,2].map(j=>`<button onclick="ascentSquad()" aria-label="${team[j]?.name||'Добавить героя'}">${team[j]?`<img alt="" src="${cardImage(team[j],false)}">`:'+'}</button>`).join('')}<button onclick="ascentSquad()">${ico('swords',21)}Отряд</button></footer>`
}
function renderTowerSub(box){
 const f=state.tower.floor,n=(f-1)%10+1,i=getTowerFloorData(f).biomeIdx
 if(ascentPage!=='home')ascentPage=n>1&&!ascentGift()?'gift':'map'
 const home=ascentPage==='home',still=state.settings.calm||state.settings.light
 box.innerHTML=`<section class="ascScene asc-${ascentPage}"><div class="ascCanvas ${still?'still':''}">
 ${home?`<div class="ascVista" style="${ascArt(2,0,506,745)}"><i></i><i></i><i></i></div>
 <button class="ascInfo" aria-label="Правила Башни" onclick="ascentInfo()"></button>
 <div class="ascIntro"><strong>${regions[i][0]}</strong><small>Этаж ${n} из 10</small>
 <div class="ascGauge"><span style="width:${n*10}%"></span></div>
 <button aria-label="Продолжить" style="${ascArt(91,853,336,72)}" onclick="ascentGo('map')"></button></div>`:ascentPage==='gift'?ascGifts():ascMap(f,n,i)}
 ${still?'':ascSparks()}
 <button class="ascBack" style="${ascArt(19,15,45,44)}" aria-label="Назад" onclick="ascentBack()"></button>
 </div></section>`
}
