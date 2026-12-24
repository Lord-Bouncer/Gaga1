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
 '<div class="coastDock"><div><button onclick="ascentSquad()">Отряд ♥ '+r.hp+'%</button><button onclick="coastFocus()">Шаг '+n+'/9</button><button onclick="scout03()">Путь ◆</button></div>'+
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
 7:['Тайна',[(k<7&&!r.key?'Ключ на шаг 8 и ':'')+'Щит 12%','+'+cash(1)+' монет','50% на '+cash(2)+' монет']],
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
