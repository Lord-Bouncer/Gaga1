let ascentPage=typeof coastPreview!=='undefined'&&coastPreview?'map':'home', ascentChoice=2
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
 if(cfg.td.route)coastBegin(cfg,team)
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
 if(state.tower.floor<=10)return gameQuestionBox('Выбери дорогу и нажимай на сияющие точки. После 3-го и 6-го шагов можно сменить путь. Множители повышают монеты и опыт. Ворота учитывают весь маршрут. Здоровье общее для отряда. После победы возвращается 15%, минимум до 35%. Поражение оставляет тебя перед боем. На 5-м этаже ждет страж, на 10-м — Регент Бездны.','notice')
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
  const road=map.querySelectorAll('.thread')[kind==='chest'?1:0]
  const bounds=map.querySelector('.spireMap').getBoundingClientRect()
  const origin=road.getPointAtLength(0)
  const frames=Array.from({length:25},(_,j)=>{
   const t=j/24,p=road.getPointAtLength(road.getTotalLength()*t)
   const x=(p.x-origin.x)*bounds.width/100,y=(p.y-origin.y)*bounds.height/100
   return {transform:`translate(${x}px,${y}px) scale(${1-.52*t})`,opacity:Math.min(1,4*(1-t))}
  })
  await hero.animate(frames,{duration:kind==='boss'?900:570,easing:'ease-in-out'}).finished.catch(()=>{})
 }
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
// Measurements in percent of each vertical painting: gate, left and right ledges, height of the fork, magic seal.
const spireRoads=[
 [24,16,83,49,82],[25,17,83,50,81],[25,17,83,50,82],
 [25,17,82,50,81],[25,17,83,50,81],[24,17,83,50,81],
 [24,16,83,50,81],[25,16,84,49,81],[25,16,84,49,82],[25,17,83,50,81]
]
function ascMap(f,n,i){
 if(f<=10)return coastMap(f,getTopSquad())
 const end=f+10-n,boss=BOSSES_DB[i],team=getTopSquad()
 const [gate,l,r,y,seal]=spireRoads[i],paths=[],nodes=[]
 const gift=ascentGift(),spring=state.tower.spring===Math.ceil(f/10)
 function point(type,x,base,live){
  const label=type==='boss'?boss.name+' · '+end:ascentLabels[type]
  const tag=live?'button':'div'
  nodes.push(`<${tag} class="ascNode ${type} ${live?'ready':''}" style="left:${x}%;bottom:${100-base}%" ${live?`onclick="ascentVisit(this,'${type}',${f})" aria-label="${label}"`:''}>
  ${type==='boss'?`<b>${label}</b>`:`<img alt="${label}" src="art/spire/${type}.webp">`}</${tag}>`)
 }
 const branch=ascentSteps[n].length===2
 const path=(x,h)=>`M50 ${seal} C50 ${seal-12} ${x===50?50:x<50?39:61} ${h+6} ${x} ${h}`
 point('boss',50,gate,n===10)
 if(n===10){
  paths.push(`M50 ${seal} C50 59 12 53 ${l} ${y} S84 42 57 37 S65 31 50 ${gate}`)
 }else if(branch){
  ascentSteps[n].forEach((type,j)=>{
   const x=j?r:l
   point(type,x,y,true)
   paths.push(path(x,y))
  })
  point(ascentSteps[n+1][0],50,y-7,false)
 }else{
  point(ascentSteps[n][0],50,54,true)
  paths.push(path(50,54))
  if(n<9){
   const next=ascentSteps[n+1]
   if(next.length===2)next.forEach((type,j)=>point(type,j?r:l,y,false))
   else point(next[0],50,y-7,false)
  }
 }
 return `<div class="spireMap ${branch?"forked":"direct"}" style="background-image:url(art/spire/zone${i}.webp)">
 <div class="ascMapTitle">${regions[i][0]}<small>Этаж ${n} из 10</small></div>
 <svg class="ascRoad" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 ${paths.map(d=>`<path class="aura" d="${d}"/><path class="thread" d="${d}"/><path class="light" d="${d}" pathLength="100"/>`).join('')}</svg>
 ${nodes.join('')}
 <img class="ascTraveler" alt="" src="art/spire/traveler.webp" style="bottom:${98.5-seal}%">
 ${gift||spring?`<button class="ascStatus" onclick="gameQuestionBox('${gift?gifts[gift][2]+'. ':''}${spring?'Щит источника 12% до победы.':''}','notice')">${gift?gifts[gift][0]:''}${spring?' +12%':''}</button>`:''}</div>
 <footer class="ascTeam"><button class="spireSquad" onclick="ascentSquad()">Отряд</button>${[0,1,2].map(j=>`<button onclick="ascentSquad()" aria-label="${team[j]?.name||'Добавить героя'}">${team[j]?`<img alt="" src="${cardImage(team[j],false)}">`:'+'}</button>`).join('')}</footer>`
}
function renderTowerSub(box){
 const f=state.tower.floor,n=(f-1)%10+1,i=getTowerFloorData(f).biomeIdx
 if(ascentPage!=='home')ascentPage=n>1&&!ascentGift()?'gift':'map'
 const home=ascentPage==='home',still=state.settings.calm||state.settings.light
 // Warm just the next scene. Never download the other nine regions on entry.
 if(typeof Image!=='undefined'&&!globalThis.navigator?.connection?.saveData){
  const next=new Image()
  next.fetchPriority='low'
  next.src=f<=10?'art/abyss/f'+f+'.webp':'art/spire/'+(home||ascentPage==='gift'?'zone':'battle')+i+'.webp'
 }
 box.innerHTML=`<section class="ascScene asc-${ascentPage}"><div class="ascCanvas ${still?'still':''}">
 ${home?`<div class="ascVista"><i></i><i></i><i></i></div>
 <div class="spireTitle">Башня судеб</div><button class="ascInfo" aria-label="Правила Башни" onclick="ascentInfo()">i</button>
 <div class="ascIntro"><strong>${f<=10?"Башня Бездны":regions[i][0]}</strong><small>Этаж ${n} из 10</small>
 <div class="ascGauge"><span style="width:${n*10}%"></span></div>
 <button aria-label="Продолжить" onclick="ascentGo('map')">Продолжить</button></div>`:ascentPage==='gift'?ascGifts():ascMap(f,n,i)}
 ${still?'':ascSparks()}
 <button class="ascBack" aria-label="Назад" onclick="ascentBack()">‹</button>
 </div></section>`
 if(f<=10&&ascentPage==="map")coastFocus()
}

// Tower-specific presentation. Keep the arena's timers, turn logic, slots and overlays.
function spireBattle(b){
 const {biomeIdx:i,isBoss}=b.cfg.td
 const floor=b.cfg.td.floor
 const bg=floor<=10?'art/abyss/f'+floor+'.webp':'art/spire/battle'+i+'.webp'
 return `<div class="spireSky ${floor<=10?'abyssSky':''}" style="background-image:linear-gradient(#050818c9,transparent 36%,#05081c40 65%,#0b1127),url(${bg})"></div>
 <header><button id="bPauseBtn" onclick="toggleBattlePause()" aria-label="Пауза">Ⅱ</button>
 <strong>${floor===10&&isBoss?"♛ БОСС · ЭТАЖ 10":floor<=10?coastNames[floor-1]:regions[i][0]}</strong><small id="bTopRibbon">${formatBattleRibbon()}</small></header>
 <section id="bEnemyRow" class="spireRow ${isBoss?'spireBoss':''}"></section>
 <div class="spireTurn"><div id="bTurnBanner">${ico('swords',18)}<span>Ваш ход</span></div><div id="bActionLog"></div></div>
 <section id="bMyRow" class="spireRow"></section>
 <div id="bPotionBar"></div>
 <div class="spireActions">
 <button onclick="askSurrender()">⚑ Сдаться</button>
 <button id="bSpeedBtn" onclick="toggleBattleSpeed()" aria-label="Скорость боя">×${state.battleSpeed}</button>
 <button id="bAutoBtn" class="${battleAuto?'is-on':''}" aria-pressed="${battleAuto}" onclick="toggleBattleAuto()">» Авто</button>
 </div>`
}
function spirePortrait(f){
 const hero=f.card,enemy=f.boss||f.mob
 let art
 if(hero)art=`<img src="${cardImage(hero,false)}" alt=""><i>${hero.rank}</i>`
 else if(enemy?.abyss!=null)art=`<span class="abyssFoe" style="background-image:url(${abyssArt(enemy.abyss)})"></span>`
 else if(f.isBoss)art=`<span style="background-image:url(art/spire/battle${enemy.zone}.webp)"></span>`
 else art=`<span style="${spireMobArt(enemy)}"></span>`
 return `<div class="spirePortrait ${hero?'heroArt':f.isBoss?'guardianArt':'foeArt'}">${art}<b${f.name.length>10&&!f.isBoss?' class="spireLong"':''}>${f.name}</b></div>`
}
function spireMobArt(m){
 return `background-image:url(art/spire/mob${m.zone}.webp);background-position:${[1,33.66,66.33,99][m.k]}% center`
}
