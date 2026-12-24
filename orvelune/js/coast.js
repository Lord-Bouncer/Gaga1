// Absolute floors 1–10 only. The saved trail is the single source of route progress.
const coastNames=['Колокола Бездны','Костница','Затонувшая часовня','Печь кающихся','Сад немых','Скрипторий пепла','Ледяной хор','Багровые зеркала','Звёздный провал','Трон Регента']
const abyssMobs=['Звонарь','Гончая','Безмолвная','Латник','Свечник','Терновник','Регент Бездны']
// Portrait indices for three sentries and one elite per floor. Only the last gate gets the Regent.
const abyssGuards=[[4,1,3,0],[3,0,4,1],[4,5,0,3],[1,3,0,4],[5,4,1,2],[4,0,3,5],[0,3,5,4],[3,4,5,1],[3,1,0,5],[1,3,4,0]]
function abyssEnemy(base,index){
 return {...base,abyss:index,name:abyssMobs[index]}
}
function abyssArt(index){
 if(index===6)return 'art/pilgrim/king.webp'
 return (index<2?'art/abyss/m':'art/pilgrim/m')+index+'.webp'
}
const coastLanes=['Лёгкий','Средний','Хардкор'], coastRates=[1,1.5,2.2]
const coastTitles=['Бой','Элитный отряд','Сокровищница','Привал','Торговец','Алтарь света','Алтарь крови','Тайное событие','Скрытый разлом','Регент Бездны','Врата','Источник']
const coastSwitch=n=>n===0||n===3||n===6
const coastLast=r=>r.trail[r.trail.length-1]??1
const coastRate=r=>r.trail.reduce((s,l)=>s+coastRates[l],0)/Math.max(1,r.trail.length)
const coastValid=(r,l)=>Number.isInteger(l)&&l>=0&&l<3&&(r.locked?.[r.trail.length]==null||r.locked[r.trail.length]===l)&&(coastSwitch(r.trail.length)||coastLast(r)===l)
function coastMod(f){
 return ['Гнев отступника · +6% урона','Покров теней · +12% щита на первый бой','Золото проклятых · +25% золота в сундуках'][(f-1)%3]
}
function coastRun(){
 const t=state.tower,r=t.coast
 if(r?.floor===t.floor&&Number.isInteger(r.seed)&&[r.hp,r.attack,r.ward].every(Number.isFinite)&&r.hp>=1&&r.hp<=100&&Array.isArray(r.trail)&&r.trail.length<=9&&r.trail.every((l,j)=>coastValid({trail:r.trail.slice(0,j)},l)))return r
 const run={floor:t.floor,seed:Math.floor(Math.random()*65535),trail:[],hp:100,attack:t.floor%3===1?6:0,ward:t.floor%3===2?12:0,key:false}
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
// Three consecutive flights. A landing is a real event, never a baked-in reward.
// Consistent perspective across all paintings. Each row contains three pairs of
// coordinates in percent of the full image, ordered from left to right.
const landings = [
 [[19,57.5],[50,57.5],[81,57.5]],
 [[16,41.5],[50,41.5],[84,41.5]],
 [[25,30],[50,30],[75,30]]
]
function coastPoint(l,k){
 if(k<0)return [50,82]
 if(k===9)return [50,17]
 return landings[k%3][l]
}
function pilgrimStyle([x,y],size){
 return 'left:'+x+'%;top:'+y+'%;--size:'+size+'%'
}
// Darken only the two closed bridges of this flight. At a new fork all lanes
// reopen unless the saved replay explicitly fixes the route.
function coastMarks(r,base){
 const n=r.trail.length,chosen=r.trail[base]??r.locked?.[base]
 if(chosen==null)return ''
 const side='M43 32 Q31 38 25 52 T16 74 Q17 90 19 103 Q20 121 35 135'
 const middle='M50 32 V134'
 let shade='',marks=''
 for(let l=0;l<3;l++){
  const closed=l!==chosen
  if(closed)shade+=`<path d="${l===1?middle:side}" ${l===2?'transform="translate(100 0) scale(-1 1)"':''}/>`
  for(let k=base;k<base+3;k++){
   if(!closed&&k>=n)continue
   const here=!closed&&k===n-1
   const label=closed?'Путь закрыт':'Пройдено'
   marks+=`<span class="trailSeal ${closed?'closed':'passed'}${here?' here':''}" role="img"
    aria-label="${coastLanes[l]} · ${coastTitles[coastKind(r,l,k)]} · ${label}"
    style="${pilgrimStyle(coastPoint(l,k),[22,18,14][k-base])}">
    <svg viewBox="0 0 48 48" aria-hidden="true">
     <path class="rim" d="M24 1 Q29 12 45 24 Q29 36 24 47 Q19 36 3 24 Q19 12 24 1Z"/>
     <path class="sign" d="${closed?'M18 18L30 30M18 30L30 18':'M14 24L21 31L34 16'}"/>
    </svg></span>`
  }
 }
 return `<svg class="trailShade" viewBox="0 0 100 180" preserveAspectRatio="none" aria-hidden="true">${shade}</svg>${marks}`
}
function coastMap(f){
 const r=coastRun(),n=r.trail.length,last=coastLast(r),base=Math.min(6,n-n%3)
 const exit=f===10?'В бой с Регентом':f===5?'Безмолвная':'На этаж '+(f+1)
 let nodes=''
 for(let k=base;k<base+3;k++){
  if(k<n)continue
  for(let l=0;l<3;l++){
   if(!coastValid(r,l))continue
   const kind=coastKind(r,l,k),live=k===n&&coastValid(r,l)
   const pos=coastPoint(l,k)
   const token=kind===3?'fire':'t'+(kind===11?3:kind)
   nodes+=`<button style="${pilgrimStyle(pos,[21,16,13][k-base])}" class="coastNode lane${l} ${live?'live':''}"
    aria-label="${coastTitles[kind]} · ${coastLanes[l]} · событие ${k+1}" ${live?'onclick="coastVisit(this,'+l+','+k+')"':'disabled'}>
    <img alt="" src="art/pilgrim/${token}.webp"></button>`
  }
 }
 if(n===9)nodes+=`<button class="coastNode live gate lane${last}" style="${pilgrimStyle(coastPoint(last,9),22)}" aria-label="${exit}" onclick="coastVisit(this,${last},9)">✦</button>`
 const pos=coastPoint(last,n===base?-1:n-1)
 const buttons=coastLanes.map((name,l)=>`<button class="lane${l}" ${coastValid(r,l)?'onclick="coastNext('+l+')"':'disabled'}>${name}<small>×${String(coastRates[l]).replace('.',',')}</small></button>`).join('')
 return `<div class="coastLand" data-floor="${f}" data-step="${n}" data-seed="${r.seed}" style="background-image:url(art/pilgrim/f${f}.webp)">
   <div class="coastMist"></div>${coastMarks(r,base)}${nodes}
   <button aria-label="Отряд" onclick="ascentSquad()" class="coastHero ${state.tower.crimsonCrest?'crimson':''}" style="${pilgrimStyle(pos,[30,23,17,13][n-base])}"><img alt="" src="art/pilgrim/traveller.webp"></button>
  </div>
  <div class="coastHead"><strong>${coastNames[f-1]}</strong><button onclick="scout03()" aria-label="Этаж ${f} из 10 · Разведка">Этаж ${f} из 10</button></div>
  <button class="ascInfo" onclick="ascentInfo()" aria-label="Правила">i</button>
  <div class="coastDock"><div><button onclick="ascentSquad()">Отряд ♥ ${r.hp}%</button><button onclick="scout03()">Разведка</button></div>
  ${n===9?'<button class="coastExit" onclick="coastNext('+last+')">'+exit+'</button>':buttons}</div>`
}
function coastRefresh(box,f,still){
 const land=box.querySelector('.coastLand'),r=coastRun(),n=r.trail.length
 if(!land||+land.dataset.floor!==f||+land.dataset.seed!==r.seed)return false
 const canvas=land.parentElement,old=+land.dataset.step
 canvas.classList.toggle('still',still)
 if(canvas.inert)return true
 const reduced=still||!land.animate||matchMedia('(prefers-reduced-motion: reduce)').matches
 function refresh(){
  if(!land.isConnected)return
  const next=document.createElement('template')
  next.innerHTML=coastMap(f)
  for(const key of ['.coastLand','.coastHead','.coastDock']){
   canvas.querySelector(key).replaceWith(next.content.querySelector(key))
  }
  canvas.inert=false
 }
 if(reduced||n!==old+1){refresh();return true}
 const hero=land.querySelector('.coastHero'),lane=coastLast(r)
 const [x,y]=coastPoint(lane,old)
 const dx=(x-parseFloat(hero.style.left))*land.clientWidth/100
 const dy=(y-parseFloat(hero.style.top))*land.clientHeight/100
 const scale=[23/30,17/23,13/17][old%3]
 const frame=(u,v)=>({transform:`translate3d(${dx*u}px,${dy*v}px,0) scale(${1+(scale-1)*v})`})
 canvas.inert=true
 const dest=land.querySelector('.live.lane'+lane)
 dest?.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'})
 const move=hero.animate([frame(0,0),frame(old%3 ? .55 : .82,.48),frame(1,1)],{duration:680,easing:'ease-in-out',fill:'forwards'})
 move.finished.then(async()=>{
  if(!land.isConnected)return
  const crossing=n===3||n===6
  if(crossing)await land.animate([{opacity:1},{opacity:0,transform:'scale(1.09)'}],{duration:320,fill:'forwards'}).finished
  refresh()
  if(crossing)canvas.querySelector('.coastLand')?.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:350})
 }).catch(refresh)
 return true
}
function coastNext(l){document.querySelector('.coastNode.live.lane'+l)?.click()}
function coastEncounter(r,l,k,kind){
 const td=getTowerFloorData(r.floor),elite=kind===1
 if(k!==9&&td.isBoss){
  td.isBoss=false
  td.squad=getTowerFloorData(9).squad
 }
 const factor=1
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
 td.rewardPack=null;td.rewardItem=null;td.route={l,k,kind,seed:r.seed}
 td.rewardCoins=k===9?routeBudget(r).gate:0
 if(k!==9)td.rewardXp=0
 return tuneEnemies(td,r,l,k,kind)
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
  cfg.buff=Math.min(.25,r.attack/100)
  if(r.ward)kitWard(f,f.maxHp*r.ward/100)
 }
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
 if(!getTopSquad().length)return showToast('Сначала получи героя')
 const kind=coastKind(r,l,k),td=coastEncounter(r,l,k,kind),practice=progress().practice
 const B=floor03(r.floor).B,price=Math.ceil(.05*B),cash=n=>Math.round(B*.05*n*coastRates[l]*(kind===2&&r.floor%3===0?1.25:1))
 const max=routeBudget({...r,trail:[...r.trail,...Array(9-k).fill(0)]}).C
 const full=(r.bonus||0)>=max-Math.round(.8*max)
 const combat=[0,1,9].includes(kind),old=r.decisions?.[k]
 const events={
 2:['Резерв до ворот',['+'+cash(1)+' монет']],
 3:['Привал',['Здоровье +35%','Урон +6%']],
 4:['Торговец · '+price+' монет',['Урон +8%','Лечение +40%','Пройти мимо']],
 5:['Благословение',['Урон +8%','Щит 16%','Полное лечение']],
 6:['Отдать 15 п.п. HP?',['Урон +12%','Отказаться']],
 7:['Тайна',[(k<7&&!r.key?'Ключ к разлому и ':'')+'Щит 12%','+'+cash(1)+' монет','50% на '+cash(2)+' монет']],
 8:['Скрытый разлом',['+'+cash(2)+' монет','Урон +12%']],
 10:[practice?'Завершить тренировку':'За ворота +'+routeBudget(r).gate+' монет · '+td.rewardXp+' XP',['Завершить этаж']],
 11:['Источник',['Лечение +40% и щит 8%']]
 }
 let [detail,options]=combat?['Сила '+td.totalPow+' · '+td.squad.map(s=>ELEMENTS[s.element].name).join(' / ')+' · HP '+r.hp+'%', ['Подготовить отряд']]:events[kind]
 if(!combat&&full&&[2,7,8].includes(kind))options.push('Вместо монет · щит 5%')
 if(practice&&kind===4)detail='Тренировка · бесплатно'
 if(old)options=['Повторить выбор · '+safeText(old.title)]
 const title=kind===9?'Регент Бездны':kind===1?'Элита · '+abyssMobs[abyssGuards[r.floor-1][3]]:coastTitles[kind]
 const answer=await coastChoice(kind,title,detail+(combat||k===9?'':' · урон +'+r.attack+'% из 25%'),options)
 if(answer===''||!active())return
 if(combat)return openBattlePrep('tower',r.floor,td)
 const a=old?.a??Number(answer)
 if(kind===4&&a<2&&!old&&!practice&&state.coins<price)return showToast('Не хватает монет')
 if(kind===6&&!a&&r.hp<=15)return showToast('Нужно больше 15% HP')
 if(!old&&r.attack>=25&&((kind===4||kind===6)&&!a))return showToast('Достигнут предел урона')
 let msg=''
 if(!atomic03(()=>{
  if(kind===10){msg=completeTowerFloor(td).lootArm;return}
  const choice=old||{a,title:options[a],result:Math.random()<.5,ward:options[a].startsWith('Вместо')}
  ;(r.decisions??={})[k]=choice
  let gain=0
  if(choice.ward)r.ward+=5
  else switch(kind){
   case 2:gain=cash(1);break
   case 3:if(a)r.attack+=6;else r.hp+=35;break
   case 4:if(a<2){if(!practice&&!old)state.coins-=price;if(a)r.hp+=40;else r.attack+=8}break
   case 5:if(!a)r.attack+=8;else if(a===1)r.ward+=16;else r.hp=100;break
   case 6:if(!a){r.hp-=15;r.attack+=12}break
   case 7:if(!a){if(k<7)r.key=true;r.ward+=12}else gain=a===1?cash(1):choice.result?cash(2):0;break
   case 8:r.key=false;if(!a)gain=cash(2);else r.attack+=12;break
   case 11:r.hp+=40;r.ward+=8;break
  }
  r.hp=Math.min(100,r.hp);r.attack=Math.min(25,r.attack);r.ward=Math.min(25,r.ward)
  r.bonus=(r.bonus||0)+gain
  const pay=recordStep(r,l)
  msg=[gain?'В резерв +'+gain:'',pay?'Участок +'+pay:''].filter(Boolean).join(' · ')
 }))return
 if(msg)showToast(msg)
 ascentGo(k===9?ascentPage:'map')
}
