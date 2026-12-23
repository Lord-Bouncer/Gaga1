// Absolute floors 1–10 only. The saved trail is the single source of route progress.
const coastNames=['Колокола Бездны','Костница','Затонувшая часовня','Печь кающихся','Сад немых','Скрипторий пепла','Ледяной хор','Багровые зеркала','Звёздный провал','Трон Регента']
const abyssMobs=['Звонарь','Гончая','Безмолвная','Латник','Свечник','Терновник','Регент Бездны']
// Portrait indices for three sentries and one elite per floor. Only the last gate gets the Regent.
const abyssGuards=[[4,1,3,0],[3,0,4,1],[4,5,0,3],[1,3,0,4],[5,4,1,2],[4,0,3,5],[0,3,5,4],[3,4,5,1],[3,1,0,5],[1,3,4,0]]
function abyssEnemy(base,index){
 return {...base,abyss:index,name:abyssMobs[index]}
}
function abyssArt(index){
 return 'art/abyss/m'+index+'.webp'
}
const coastLanes=['Лёгкий','Средний','Хардкор'], coastRates=[1,1.5,2.2]
const coastTitles=['Бой','Элитный отряд','Сокровищница','Привал','Торговец','Алтарь света','Алтарь крови','Тайное событие','Скрытый разлом','Регент Бездны','Врата','Источник']
const coastSwitch=n=>n===0||n===3||n===6
const coastLast=r=>r.trail[r.trail.length-1]??1
const coastRate=r=>r.trail.reduce((s,l)=>s+coastRates[l],0)/Math.max(1,r.trail.length)
const coastValid=(r,l)=>Number.isInteger(l)&&l>=0&&l<3&&(coastSwitch(r.trail.length)||coastLast(r)===l)
function coastMod(f){
 return ['Гнев отступника · +10% атаки','Покров теней · +15% щита на первый бой','Золото проклятых · +25% золота в сундуках'][(f-1)%3]
}
function coastRun(){
 const t=state.tower,r=t.coast
 if(r?.floor===t.floor&&Number.isInteger(r.seed)&&[r.hp,r.attack,r.ward].every(Number.isFinite)&&r.hp>=1&&r.hp<=100&&Array.isArray(r.trail)&&r.trail.length<=9&&r.trail.every((l,j)=>coastValid({trail:r.trail.slice(0,j)},l)))return r
 const run={floor:t.floor,seed:Math.floor(Math.random()*65535),trail:[],hp:100,attack:t.floor%3===1?10:0,ward:t.floor%3===2?15:0,key:false}
 t.coast=run
 saveState()
 return run
}
function coastKind(r,l,k){
 if(k===9)return r.floor===10?9:r.floor===5?1:10
 const turn=(r.seed+r.floor*7+l*3)%4
 const decks=[
 [0,11,2,7,3,5,0,2,3],
 [0,4,7,0,5,2,1,7,2],
 [1,6,2,0,7,1,6,1,2]]
 if(k===7&&r.key)return 8
 if(k===8&&r.floor%5!==0)return [2,7,1][l]
 const swap=(turn>>(k<3?0:1))&1
 const j=k%3===0||!swap?k:k%3===1?k+1:k-1
 return decks[l][j]
}
function coastPoint(r,l,k){
 if(k<0)return [50,227]
 if(k===9)return [50,10]
 return [20+30*l+(r.floor%3+5)*Math.sin(r.floor*1.6+k*2.15+l*.8),204-20.8*k+2*Math.cos(k+l+r.floor)]
}
function coastMap(f,team){
 const r=coastRun(),n=r.trail.length,last=coastLast(r)
 let roads='',nodes=''
 const xy=([x,y])=>'left:'+x+'%;top:'+y/2.4+'%'
 const line=(d,l,cls='')=>'<g class="lane'+l+' '+cls+'"><path d="'+d+'"/><path d="'+d+'"/><path d="'+d+'"/></g>'
 for(let l=0;l<3;l++){
  let [x,y]=coastPoint(r,l,-1),d='M'+x+' '+y
  for(let k=0;k<=9;k++){
   const p=coastPoint(r,l,k),[a,b]=p,h=(y+b)/2
   d+=' C'+x+' '+h+' '+a+' '+h+' '+a+' '+b
   if((k===2||k===5)&&l<2)roads+=line('M'+p+' L'+coastPoint(r,l+1,k),'X','cross')
   x=a;y=b
   if(k===9&&l!==last)continue
   const kind=coastKind(r,l,k),live=k===n&&coastValid(r,l),done=r.trail[k]===l
   const badge=kind===9?'art/abyss/e9.webp':kind===1?abyssArt(abyssGuards[f-1][3]):'art/coast/i'+kind+'.webp'
   const label=k===9?(f===10?'Регент Бездны':f===5?'Безмолвная':'Этаж '+(f+1)):coastTitles[kind]
   nodes+='<button style="'+xy(p)+'" class="coastNode lane'+l+(live?' live':'')+(done?' done':k<n?' past':'')+(k===9?' gate':'')+'" aria-label="'+label+' · '+coastLanes[l]+'" '+(live?'onclick="coastVisit(this,'+l+','+k+')"':'disabled')+'><img alt="" src="'+badge+'">'+(k===9?'<b>'+label+'</b>':'')+'</button>'
  }
  roads+=line(d,l)
 }
 const gateArt=abyssArt(f===10?6:abyssGuards[f-1][3])
 const player=team[0]?'<img alt="" src="'+cardImage(team[0],false)+'">':'♛'
 const buttons=coastLanes.map((name,l)=>'<button class="lane'+l+'" '+(coastValid(r,l)?'onclick="coastNext('+l+')"':'disabled')+'>'+name+'<small>×'+String(coastRates[l]).replace('.',',')+'</small></button>').join('')
 const pos=coastPoint(r,last,n-1)
 return '<div class="coastHead"><strong>'+coastNames[f-1]+'</strong><small>'+(coastPreview?'Пробный отряд':'Башня Бездны')+' · '+f+' / 10</small></div><button class="ascInfo" onclick="ascentInfo()" aria-label="Правила">?</button>'+
 '<div class="coastScroll"><div class="abyssSummit '+(f===10?'regent':'')+'" style="background-image:url(art/abyss/f'+f+'.webp)"><img alt="" src="'+gateArt+'"><b>'+(f===10?'♛ &nbsp; БОСС &nbsp; · &nbsp; РЕГЕНТ БЕЗДНЫ':f===5?'ЭЛИТА · БЕЗМОЛВНАЯ':abyssMobs[abyssGuards[f-1][3]])+'</b></div><div class="coastLand" data-floor="'+f+'" data-step="'+n+'" style="background-image:url(art/abyss/f'+f+'.webp)"><svg viewBox="0 0 100 240" preserveAspectRatio="none" aria-hidden="true">'+roads+'</svg>'+
 '<div class="coastMist" style="height:'+Math.max(0,(pos[1]-52)/2.4)+'%"></div>'+nodes+
 '<button aria-label="Отряд" onclick="ascentSquad()" class="coastHero '+(state.tower.crimsonCrest?'crimson':'')+'" style="'+xy(pos)+'">'+player+'</button></div></div>'+
 '<div class="coastDock"><div><button onclick="ascentSquad()">Отряд ♥ '+r.hp+'%</button><button onclick="coastFocus()">Шаг '+n+'/9</button><button onclick="coastStats()">Усиления ◆</button></div>'+
 (n===9?'<button class="coastExit" onclick="coastNext('+last+')">'+(f===10?'В бой с Регентом':f===5?'Безмолвная':'На этаж '+(f+1))+'</button>':buttons)+'</div>'
}
function coastTarget(land,y,n){
 const scroll=land.parentElement
 return n===9?0:Math.max(0,Math.min(scroll.scrollHeight-scroll.clientHeight,
  land.offsetTop+land.clientHeight*y/240-scroll.clientHeight*.78))
}
function coastStill(canvas){
 return canvas.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches
}
function coastFocus(initial=false){
 const land=document.querySelector('.coastLand')
 if(!land)return
 const r=coastRun(),n=r.trail.length
 land.parentElement.scrollTo({top:coastTarget(land,coastPoint(r,coastLast(r),n-1)[1],n),
  behavior:initial||coastStill(land.closest('.ascCanvas'))?'instant':'smooth'})
}
// Keep the scrolling surface and hero alive across hub renders, including battle returns.
function coastRefresh(box,f,still){
 const land=box.querySelector('.coastLand'),r=coastRun(),n=r.trail.length
 if(!land||+land.dataset.floor!==f)return false
 const old=+land.dataset.step,scroll=land.parentElement,canvas=scroll.parentElement
 if(n!==old&&n!==old+1)return false
 canvas.classList.toggle('still',still)
 const next=document.createElement('template')
 next.innerHTML=coastMap(f,getTopSquad())
 const find=sel=>next.content.querySelector(sel)
 const nodes=next.content.querySelectorAll('.coastNode')
 land.querySelectorAll('.coastNode').forEach((node,i)=>{
  if(!node.isEqualNode(nodes[i]))node.replaceWith(nodes[i])
 })
 canvas.querySelector('.coastDock').replaceWith(find('.coastDock'))
 land.querySelector('.coastMist').style.height=find('.coastMist').style.height
 const hero=land.querySelector('.coastHero'),dest=find('.coastHero')
 if(hero.innerHTML!==dest.innerHTML)hero.innerHTML=dest.innerHTML
 hero.className=dest.className
 if(old===n)return true
 land.dataset.step=n
 const lane=coastLast(r),[x,y]=coastPoint(r,lane,n-2),[a,b]=coastPoint(r,lane,n-1)
 const start=coastPoint(r,r.trail[n-2]??lane,n-2),mid=(y+b)/2
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',`M${start} L${x} ${y} C${x} ${mid} ${a} ${mid} ${a} ${b}`)
 const length=path.getTotalLength(),from=scroll.scrollTop,to=coastTarget(land,b,n)
 const duration=coastStill(canvas)?0:Math.min(900,440+length*4+Math.abs(to-from)*.42)
 const scaleX=land.clientWidth/100,scaleY=land.clientHeight/240
 canvas.inert=true
 let begin
 function frame(time){
  if(!hero.isConnected)return
  begin??=time
  const t=duration?Math.min(1,(time-begin)/duration):1,u=t*t*(3-2*t)
  if(t===1){
   hero.style.cssText=dest.style.cssText
   scroll.scrollTop=to
   canvas.inert=false
   return
  }
  const point=path.getPointAtLength(length*u)
  hero.style.transform=`translate3d(${(point.x-start[0])*scaleX}px,${(point.y-start[1])*scaleY}px,0)`
  scroll.scrollTop=from+(to-from)*u
  requestAnimationFrame(frame)
 }
 frame(performance.now())
 return true
}
function coastStats(){
 const r=coastRun()
 gameQuestionBox(coastMod(r.floor)+'\nЗдоровье отряда '+r.hp+'% · Атака +'+r.attack+'% · Щит +'+r.ward+'% до победы.\n'+(ascentGift()?gifts[ascentGift()][2]+' до конца главы. ':'')+(r.key?'Разлом открыт. ':'')+'Бонусы маршрута действуют до ворот. '+(state.tower.crimsonCrest?'Открыта багровая рамка.':'Пройди весь этаж на хардкоре для багровой рамки.'),'notice')
}
function coastNext(l){document.querySelector('.coastNode.live.lane'+l)?.click()}
function coastEncounter(r,l,k,kind){
 const td=getTowerFloorData(r.floor),elite=kind===1
 if(k!==9&&td.isBoss){
  td.isBoss=false
  td.squad=getTowerFloorData(9).squad
 }
 const factor=[1,1.25,1.6][l]*(elite?1.18:1)
 if(elite){
  const m=creatures[0][3]
  Object.assign(td.squad[1],{mob:m,name:m.name,element:m.element})
 }
 td.squad.forEach((s,j)=>{
  s.power=Math.round(s.power*factor)
  const slot=elite&&j===1?3:(j+k+r.floor)%3
  const key=s.isBoss?'boss':'mob'
  s[key]=abyssEnemy(s[key],s.isBoss?6:abyssGuards[r.floor-1][slot])
  s.name=s[key].name
 })
 td.totalPow=td.squad.reduce((v,s)=>v+s.power,0)
 td.route={l,k,kind,seed:r.seed}
 const rate=k===9?coastRate(r):coastRates[l]*(elite?.33:.22)
 td.rewardCoins=Math.round(td.rewardCoins*rate)
 td.rewardXp=Math.round(td.rewardXp*rate)
 if(k!==9)td.rewardPack=td.rewardItem=null
 return td
}
function coastReady(td){
 const r=state.tower.coast
 if(td.floor!==state.tower.floor)return false
 if(td.floor>10)return true
 return !!td.route&&r?.floor===td.floor&&td.route.seed===r.seed&&td.route.k===r.trail.length&&coastValid(r,td.route.l)
}
function coastBegin(cfg,team){
 const r=state.tower.coast
 for(const f of team){
  f.hp=Math.max(1,Math.round(f.maxHp*r.hp/100))
  f.atk=Math.round(f.atk*(1+r.attack/100))
  if(r.ward)kitWard(f,f.maxHp*r.ward/100)
 }
}
function coastWin(td,team){
 const r=state.tower.coast
 r.trail.push(td.route.l)
 const ratio=team.reduce((v,f)=>v+Math.max(0,f.hp),0)/team.reduce((v,f)=>v+f.maxHp,0)
 r.hp=Math.min(100,Math.max(35,Math.round(ratio*100)+15))
 r.ward=0
 state.tower.spring=0
 state.coins+=td.rewardCoins
 addXP(td.rewardXp)
 return battleResultHTML(true,coastTitles[td.route.kind]+' · победа','Шаг '+r.trail.length+' из 9',
 ['+'+td.rewardCoins+' монет','+'+td.rewardXp+' XP'],'Отряд восстановился до '+r.hp+'%. Путь открыт.')
}
function coastChoice(kind,title,detail,options){
 const dlg=document.createElement('dialog')
 dlg.className='ascSquad coastDialog'+(kind===9?' regentDialog':'')
 dlg.innerHTML='<div class="coastBanner" style="background-image:url(art/abyss/f'+state.tower.floor+'.webp)"><img alt="" src="'+(kind===9?abyssArt(6):kind===1?abyssArt(abyssGuards[state.tower.floor-1][3]):'art/abyss/e'+kind+'.webp')+'"></div><strong>'+title+'</strong><p>'+detail+'</p><form method="dialog">'+options.map((v,i)=>'<button value="'+i+'">'+v+'</button>').join('')+'<button value="">Назад</button></form>'
 document.body.append(dlg)
 return new Promise(resolve=>{
  dlg.onclose=()=>{dlg.remove();resolve(dlg.returnValue)}
  dlg.showModal()
 })
}
async function coastVisit(btn,l,k){
 const r=coastRun()
 const active=()=>inAscent()&&!isBusy&&btn.isConnected&&state.tower.coast===r&&r.floor===state.tower.floor&&k===r.trail.length&&coastValid(r,l)
 if(!active()||btn.closest('[inert]')||btn.disabled||document.querySelector('.coastDialog'))return
 if(!getTopSquad().length)return showToast('Сначала получи героя в призыве')
 const kind=coastKind(r,l,k),td=coastEncounter(r,l,k,kind)
 const cash=Math.round(getTowerFloorData(r.floor).rewardCoins*.28*coastRates[l]*(kind===2&&r.floor%3===0?1.25:1))
 const price=Math.round(cash*.65)
 const combat=[0,1,9].includes(kind)
 const events={
  2:['Под крышкой блестит золото.',['Забрать '+cash+' монет']],
  3:['На привале можно восстановить силы или заняться оружием.',['Здоровье +40%','Атака +8%']],
  4:['У вас '+state.coins+' монет. Торговец предлагает припасы до конца этажа.',['Атака +15% за '+price,'Лечение +50% за '+price,'Пройти мимо']],
  5:['Выбери одно благословение.',['Атака +12%','Щит +30% до победы','Восстановить здоровье']],
  6:['Отдать 20% здоровья за силу до конца этажа?',['Атака +25%','Отказаться']],
  7:k>=7?['Последний шанс перед воротами.',['Взять щит +15%','Взять '+cash+' монет','Испытать удачу · 50% на '+3*cash]]:['Незнакомка предлагает ключ от разлома или мешочек золота. Ключ открывает тайный путь на восьмом шаге.',['Взять ключ и щит +15%','Взять '+cash+' монет','Испытать удачу · 50% на '+3*cash]],
  8:['Ключ открывает проход в тайную сокровищницу.',['Забрать '+2*cash+' монет','Атака +30%']],
  10:['Награда за маршрут · '+td.rewardCoins+' монет и '+td.rewardXp+' XP.',['На этаж '+(r.floor+1)]],
  11:['Вода возвращает силы отряду.',['Лечение +50% и щит +10%']]
 }
 const [detail,options]=combat?['Сила врага '+td.totalPow+' · Здоровье отряда '+r.hp+'%<br>Победа даст '+td.rewardCoins+' монет и '+td.rewardXp+' XP.',['Подготовить отряд']]:events[kind]
 const answer=await coastChoice(kind,kind===9?'Босс · Регент Бездны':kind===1?'Элита · '+abyssMobs[abyssGuards[r.floor-1][3]]:coastTitles[kind],detail,options)
 if(answer===''||!active())return
 const a=Number(answer)
 if(kind===4&&a<2&&state.coins<price)return showToast('Не хватает монет')
 if(kind===6&&!a&&r.hp<=20)return showToast('Нужно больше 20% здоровья')
 if(combat)return openBattlePrep('tower',r.floor,td)
 const before=JSON.stringify(state)
 if(kind===10){
  const {marks,lootArm}=completeTowerFloor(td)
  const report=document.createElement('span')
  report.innerHTML=lootArm||''
  if(saveState()){
   ascentGo('map')
   return gameQuestionBox('Этаж '+r.floor+' пройден · +'+td.rewardCoins+' монет · +'+td.rewardXp+' XP'+(marks?' · +'+marks+' знаков':'')+'\n'+report.textContent+(r.trail.every(x=>x===2)?' · Багровая рамка':'') ,'notice')
  }
  Object.assign(state,JSON.parse(before))
  return ascentGo('map')
 }else{
  let gain=0
  switch(kind){
   case 2:gain=cash;break
   case 3:if(a)r.attack+=8;else r.hp+=40;break
   case 4:if(a<2){state.coins-=price;if(a)r.hp+=50;else r.attack+=15}break
   case 5:if(!a)r.attack+=12;else if(a===1)r.ward+=30;else r.hp=100;break
   case 6:if(!a){r.hp-=20;r.attack+=25}break
   case 7:if(!a){if(k<7)r.key=true;r.ward+=15}else gain=a===1?cash:Math.random()<.5?cash*3:0;break
   case 8:if(!a)gain=cash*2;else r.attack+=30;break
   case 11:r.hp+=50;r.ward+=10;break
  }
  r.hp=Math.min(100,r.hp)
  state.coins+=gain
  r.trail.push(l)
  if(gain||kind===7&&a===2)showToast(gain?'+'+gain+' монет':'Мешочек оказался пуст')
 }
 if(!saveState())Object.assign(state,JSON.parse(before))
 ascentGo('map')
}
