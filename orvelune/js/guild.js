// The local simulator keeps player limits separate from membership.
const houses=['Лунная стража','Семь ветров','Роза сумерек','Песнь льда','Пепельный двор','Вестники зари','Крылья Орвелуна','Белый лотос','Дом грозы','Хрустальный лес','Тихая гавань','Орден огня','Звёздный дозор']
const raidNames=['Астарот','Игнисар','Левиафан','Элдрагор','Серафион'],raidEls=['dark','fire','water','nature','light']
const weekOf=d=>Math.floor((d+3)/7),guildXP=l=>1000+1000*l+200*l*l
const guild=()=>state.order?.home,order=()=>state.order??=newOrder()
const seedRoll=(x,y)=>Math.abs(Math.sin(x*918.3+y*45.78)*43546.84)%1
function newOrder(day=utcDay()){
 return {day,mail:[],attempts:0,home:null,until:0,tasks:{},badges:{},seed:Math.floor(Math.random()*99999),past:[],history:[]}
}
function mailReward(id,coins,shards,pack=null,weapon='w4_astral',whole=false){
 const s=order()
 if(!s.past.includes(id)){s.past.push(id);s.mail.push({id,coins,shards,pack,weapon,whole,day:s.day})}
}
function collectMail(){
 GuildService.tick()
 for(const m of order().mail){
  state.coins+=m.coins
  if(m.pack)state.packInventory[m.pack]=(state.packInventory[m.pack]||0)+1
  if(m.whole||m.shards)grantArm(armBy(m.weapon),m.whole?0:m.shards)
 }
 order().mail=[];saveState();renderTopbarAndIdle();guildUI()
}
function chron(text){
 const s=order();s.history.unshift(new Date(s.day*86400000).toISOString().slice(5,10)+' · '+text);s.history.length=Math.min(100,s.history.length)
}
function recruit(id,role=0,age=0){
 const seed=order().seed+id,f=seedRoll(seed,7),lvl=5+Math.floor(seedRoll(seed,2)*65)
 return {id,role,age:order().day-age,art:id%27,lvl,power:1500+lvl*lvl*38,rate:f<.15?.9:f<.5?.625:f<.85?.375:.1,last:order().day,life:0,score:0,week:0,days:0,today:0}
}
const memberName=m=>m.id?CARDS_DB[m.art].name:getMyDisplayName()
function makeHouse(i,name){
 const custom=i===0
 return {i,name:name||houses[i-1],crest:i%6,lvl:custom?1:i+1,xp:0,lang:'Русский',min:5,power:0,kind:0,motto:'',desc:'',notice:'',next:1,requests:[],members:[recruit(0,custom?3:0),...Array.from({length:custom?0:8+i*2},(_,j)=>recruit(j+1,j===0?3:0,10))],category:i>6?2:i>3?1:0}
}
function guildBuff(mode){
 return 1+(guild()?.lvl||0)*({arena:.0025,tower:.005,raid:.01}[mode]||0)
}
function giveXP(n){
 const g=guild()
 if(!g||g.lvl>=20)return
 g.xp+=n
 while(g.lvl<20&&g.xp>=guildXP(g.lvl)){
  g.xp-=guildXP(g.lvl);g.lvl++;chron('Уровень '+g.lvl)
 }
 if(g.lvl===20)g.xp=0
 order().badges.level=Math.max(order().badges.level||0,g.lvl)
}
const quests={packs:['Открыть паки',5,150,500],tower:['Бой в Башне',1,150,500],arena:['Бои Арены',3,200,700],donate:['Взнос',1,100,-1000],first:['Рейд I',1,50,0],second:['Рейд II',1,50,0]}
function mission(k,q=1){
 GuildService.tick()
 if(!guild()||!quests[k])return
 const [,goal,xp,coins]=quests[k],s=order(),v=s.tasks[k]||0
 if(v>=goal||state.coins+coins<0)return
 s.tasks[k]=Math.min(v+q,goal)
 if(s.tasks[k]===goal){
  const me=guild().members[0];me.score+=50;me.life+=50;giveXP(xp);state.coins+=coins
 }
 saveState()
}
function rankings(g,weekly=false,day=order().day){
 const key=weekly?'week':'today'
 const result=houses.map((name,i)=>({name,i:i+1,value:Array.from({length:weekly?(day+3)%7+1:1},(_,n)=>Math.round((8+i*2)*(120000+560000*seedRoll(i+order().seed,day-n)))).reduce((a,b)=>a+b,0)})).filter(m=>m.i!==g.i)
 result.push({name:g.name,i:g.i,value:g.members.reduce((v,m)=>v+m[key],0),mine:true})
 return result.sort((a,b)=>b.value-a.value||a.i-b.i)
}
function settleHouse(g,day,weekly){
 const rank=rankings(g,weekly,day).findIndex(m=>m.mine)+1,me=g.members[0]
 if(weekly?me.days<3:!me.today)return
 const group=rank===1?0:rank<=3?1:rank<=10?2:3
 const {coins,shards,pack}=guildPrize(group,weekly)
 if(!weekly)mailReward('day'+day,coins,shards)
 else{
  const mine=g.members.filter(m=>m.week>me.week||m.week===me.week&&m.id<me.id).length+1
  const p=mine===1?0:mine<=3?1:mine<=10?2:3
  mailReward('week'+weekOf(day),coins,shards,pack)
  mailReward('personal'+weekOf(day),0,(rank<=3?[0,50,10,5]:[25,15,5,3])[p],null,'w4_astral',rank<=3&&!p)
  if(rank===1)order().badges.champion=1
 }
 chron((weekly?'Неделя':'День')+' · место '+rank)
}
function simulate(g,day){
 let xp=0
 for(const m of g.members.slice(1)){
  if(seedRoll(order().seed+m.id,day)>=m.rate)continue
  m.last=day;m.life+=250;m.score+=250;m.power+=15;m.days++;xp+=580
  m.today=Math.round(m.power*(4+seedRoll(day,m.id)*8));m.week+=m.today
 }
 giveXP(Math.min(7000,xp))
 if(g.kind!==2&&g.members.length>=7&&g.members.length+g.requests.length<30&&g.requests.length<5){
  const applicant=recruit(++g.next)
  if(applicant.power>=g.power&&applicant.lvl>=g.min){
   if(g.members[0].role<2&&g.kind===0){g.members.push(applicant);order().badges.size=Math.max(order().badges.size||0,g.members.length)}
   else g.requests.push(applicant)
  }
 }
}
const GuildService={
 tick(){
  const s=order()
  if(!s||!Number.isInteger(s.day))return
  const now=utcDay()
  if(s.day>=now)return
  for(;s.day<now;s.day++){
   const d=s.day,g=guild(),weekly=weekOf(d)!==weekOf(d+1)
   if(weekly&&!g)delete s.tier
   if(weekly&&now-d<=7)awardStandings(weekOf(d))
   if(g){
    simulate(g,d)
    if(now-d<=30)settleHouse(g,d,false)
    if(weekly){
     if(now-d<=30)settleHouse(g,d,true)
     const top=g.members.filter(m=>m.role<2&&m.days>=4&&d-m.age>=6).sort((a,b)=>b.score-a.score||b.days-a.days||a.age-b.age).slice(0,6)
     for(const m of g.members){if(m.role<2)m.role=+top.includes(m);m.score=m.week=m.days=0}
     g.category=s.tier=raidTier()
    }
    for(const m of g.members)m.today=0
   }
   s.attempts=0;s.tasks={}
  }
  s.mail=s.mail.filter(m=>now-m.day<=30);s.past=s.past.slice(-150);saveState()
 },
 enter(i,name){
  this.tick()
  const s=order()
  if(guild()||s.until>Date.now()||state.level<(i?5:10)||!i&&(state.coins<50000||!name||name.length<3||name.length>20))return
  if(!i){state.coins-=50000;s.badges.founded=1}
  s.home=makeHouse(i,name);s.home.next=s.home.members.length-1
  s.tier??=raidTier();s.home.category=s.tier;chron('Вступление · '+s.home.name);guildSave()
 },
 async leave(disband=false,kicked=false){
  this.tick()
  const g=guild(),s=order()
  if(!g||disband!==(g.members[0].role===3))return
  if(disband){
   if(!await gameQuestionBox('Расформировать гильдию?')||await gameQuestionBox('Введи название для подтверждения','input')!==g.name||!await gameQuestionBox('Удалить гильдию окончательно?'))return
  }else if(!kicked&&!await gameQuestionBox('Покинуть гильдию? Следующее вступление через 24 часа.'))return
  // Lock earned standings to the departing membership. The week has only one reward ID.
  settleHouse(g,s.day,false);settleHouse(g,s.day,true)
  chron('Выход · '+g.name);s.home=null;s.until=Date.now()+(kicked?1:24)*3600000;guildSave()
 }
}
function raidTier(){
 return Math.max(0,...getTopSquad().map(c=>{const i=RANK_KEYS.indexOf(c.rank);return i>=7?2:i>=4?1:0}))
}
function guildSave(tab){
 const s=order(),g=guild()
 if(g){s.badges.size=Math.max(s.badges.size||0,g.members.length);s.badges.level=Math.max(s.badges.level||0,g.lvl)}
 saveState();renderTopbarAndIdle();if(state.activeTab==='home')renderLobby();guildUI(tab)
}
const gGoals=[['Рождение Ордена','founded',1],['Первые союзники','size',10],['Единое знамя','size',30],['Возвышение','level',5],['Золотой век','level',10],['Астральное величие','level',15],['Вечное наследие','level',20],['Охотники на титанов','fights',100],['Покорители стихий','bosses',5],['Небесные чемпионы','champion',1]]
journeys.guild=['Гильдия']
gGoals.forEach(([title,k,target],i)=>ACHIEVEMENTS.push({id:'guild'+i,title,type:'guild',desc:({size:'Участники гильдии',level:'Уровень гильдии',fights:'Бои в рейде',bosses:'Разные боссы',champion:'Первое место недели',founded:'Основать гильдию'})[k],target,coins:500+100*i,read:()=>order()?.badges[k]||0}))
let raidGroup=[],raidTimer,raidSpeed=1
const phaseHP=2500000
function raidRun(){
 GuildService.tick()
 if(raidDay!==undefined&&order().day!==raidDay)return raidPick()
 const s=order(),g=guild()
 if(!g||s.attempts>=2||new Set(raidGroup).size!==3||raidGroup.length!==3||raidGroup.some(id=>!state.owned[id]||!heroBy(id)))return
 const type=s.day%5,me=g.members[0],tier=g.category
 const boss={hp:1e15,maxHp:1e15,isBoss:true,element:raidEls[type],base:[180,8500,85000][tier]}
 const party=raidGroup.map(id=>({...armFighter(heroBy(id)),c:heroBy(id)}))
 const raidAura=()=>1+(Math.max(0,...party.filter(x=>x.hp===undefined||x.hp>0).map(x=>x.arm.id==='w4_astral'?x.arm.e:0)))*.10
 const initialAura=raidAura()
 party.forEach(t=>{t.power=Math.round(t.arm.power*guildBuff('raid')*initialAura);t.maxHp=t.hp=Math.round(t.power*4.4)})
 kitStart(party)
 let damage=0,steps=[]
 for(let r=1;r<=10&&party.some(t=>t.hp>0);r++){
  let critical=false
  let barrier=type===4&&r%3===0?boss.base:0
  for(const a of party.filter(t=>t.hp>0)){
   const raw=a.power*(raidAura()/initialAura)*.72*getElementMult(a.c.element,boss.element)*(r%3===0&&type===2?.8:1)*(type===3?.92:1)
   kitBegin(a,r)
   const crit=Math.random()<kitCrit(a,party,r)
   critical ||= crit
   boss.ward=barrier
   const hit=armedHit(a,boss,raw,crit,party,false,true)
   damage+=hit;barrier=boss.ward
  }
  if(type===3&&r%3===0)damage=Math.max(0,damage-Math.round(.2*boss.base))
  const weak=boss.weak||0
  for(const a of party.filter(t=>t.hp>0)){
   const def=a.arm.def
   if(!type&&r%3===0)a.arm.def*=.8
   boss.weak=weak
   const raw=[73,3500,35000][tier]*[1,1.1,1.2,1.3,1.4,1.65,1.9,2.15,2.4,2.65][r-1]*(type===1&&r>1?1.12:1)
   kitTake(a,armedHit(boss,a,raw,false,[boss]))
   a.arm.def=def
  }
  steps.push({damage,critical,hp:party.map(x=>Math.ceil(x.hp*100/x.maxHp))})
 }
 if(!me.today)me.days++
 const total=g.members.reduce((v,m)=>v+m.today,0)
 me.today+=damage;me.week+=damage
 if(Math.floor(total/phaseHP)!==Math.floor((total+damage)/phaseHP))chron('Рейд · фаза '+(1+Math.floor((total+damage)/phaseHP)))
 s.badges.fights=(s.badges.fights||0)+1;s.badges['b'+type]=1;s.badges.bosses=raidNames.filter((_,i)=>s.badges['b'+i]).length
 s.raidTeam=raidGroup.slice();s.attempts++;s.last={day:s.day,damage,type,steps}
 const forgeMarks=kitReward('raid')
 state.coins+=500;grantArm(armBy('w4_astral'),1)
 const riftReward=earnRift(s.attempts===1?"first":"second")
 mission(s.attempts===1?'first':'second')
 saveState();renderTopbarAndIdle();renderLobby()
 function showRaidResult(){
  Steel.stop()
  clearTimeout(raidTimer)
  paintGuild()
  Steel.play('win')
  sheet('Итоги рейда',`<section class="spoils">${achievementMedal(17)}<small>${raidNames[type]} · ${steps.length} из 10 раундов</small>
   <h3>${formatNum(damage)} урона</h3><p>Фаза ${1+Math.floor(total/phaseHP)}${Math.floor(total/phaseHP)===Math.floor((total+damage)/phaseHP)?'':' → '+(1+Math.floor((total+damage)/phaseHP))}</p>
   <div><span>${stat('coin','+500')}</span><span>${achievementMedal(47)} +1 осколок Клинка</span></div><p>+${forgeMarks} знаков кузницы</p><p>${riftReward}</p><p>Осталось атак · ${2-s.attempts}</p>
   ${act('К рейду',"guildUI('raid')",true,true)}</section>`)
 }
 let frame=0
 paintGuild()
 sheet(raidNames[type],`<section class="encounter" style="--flare:${ELEMENTS[raidEls[type]].color}">
  <div class="raidCanvas">${raidArt(type)}<span id="raidRound"></span><div id="raidBlow"></div><div class="elementWave" id="counterWave"></div><div id="bossVitals"></div></div>
  <div class="totalHit">Урон отряда <b id="raidSum"></b></div>
  <div class="raidSquad">${party.map((a,j)=>`<div id="fighter${j}">${renderFramedCard(a.c,{})}<progress aria-label="Здоровье · ${a.c.name}" id="fighterHp${j}" max="100" value="100"></progress><small id="fighterPct${j}">100%</small></div>`).join('')}</div>
  <div class="raidControls"><button id="raidRate" aria-label="Скорость боя">×${raidSpeed}</button><button id="skipRaid">Пропустить　»</button></div>
 </section>`)
 byId('skipRaid').onclick=showRaidResult
 byId('raidRate').onclick=()=>{raidSpeed=3-raidSpeed;byId('raidRate').textContent='×'+raidSpeed}
 function replay(){
  clearTimeout(raidTimer)
  const row=steps[frame],previous=steps[frame-1]
  if(!row){showRaidResult();return}
  frame++
  const scale=1/raidSpeed
  Steel.play('swing',0,1.35)
  Steel.play(row.critical?'crit':'hit',.08)
  Steel.play(type===4&&frame%3===0?'block':'boss',.43*scale,[.79,1.12,.91,.85,1.23][type])
  byId('raidRound').textContent='Раунд '+frame+' / 10'
  byId('bossVitals').innerHTML=raidGauge(total+row.damage)
  byId('raidSum').textContent=formatNum(row.damage)
  byId('raidBlow').innerHTML=`<b style="animation-duration:${scale*.89}s">${row.critical?'✦ ':''}−${formatNum(row.damage-(previous?.damage||0))}</b>`
  const motion=!state.settings.calm&&!state.settings.light&&typeof matchMedia!=='undefined'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  if(motion){
   const wave=byId('counterWave')
   wave.animate?.([{opacity:0,transform:'scale(.25)'},{opacity:.85,offset:.42},{opacity:0,transform:'scale(1.3) translateY(28%)'}],{duration:420*scale,delay:410*scale})
  }
  if(motion)box35.querySelector('.raidArt')?.animate?.([{filter:'brightness(1.55)'},{transform:'scale(1.045) translateY(-1%)'},{transform:'none'}],{duration:480*scale,delay:80})
  party.forEach((a,i)=>{
   const fighter=byId('fighter'+i)
   if(motion&&(!previous||previous.hp[i]))fighter.animate?.([{transform:'none'},{transform:'translateY(-7%)',filter:'brightness(1.23)'},{transform:'none'}],{duration:260*scale,delay:48*i*scale})
   byId('fighterHp'+i).value=row.hp[i]
   byId('fighterPct'+i).textContent=row.hp[i]+'%'
   fighter.classList.toggle('fallen',row.hp[i]===0)
  })
  raidTimer=setTimeout(replay,1000*scale)
 }
 replay()
}

box35.addEventListener('close',()=>{clearTimeout(raidTimer);Steel.stop()})
function raidFocus(i){
 const [x,y,overview,strip]=[[50,12,8,14],[52,17,14,20],[55,14,10,14],[50,15,12,17],[53,20,19,24]][i]
 return `--bx:${x}%;--by:${y}%;--overview:${overview}%;--strip:${strip}%`
}
function raidArt(i){return `<div class="raidArt" style="${raidFocus(i)};background-image:url(art/raid/${i}.webp?v=38)"></div>`}
let raidSlot=0,raidSort='power',raidDay
function raidPick(){
 GuildService.tick()
 const s=order()
 if(!guild()||s.attempts>=2)return guildUI('raid')
 raidDay=s.day
 raidSort='power'
 raidGroup=[...new Set((s.raidTeam||[]).filter(id=>state.owned[id]&&heroBy(id)))].slice(0,3)
 if(raidGroup.length<3)raidGroup=raidCandidates('best').slice(0,3).map(c=>c.id)
 raidSlot=raidGroup.length%3
 sheet('Подготовка к рейду','<section id="muster"></section>')
 renderMuster(true)
}
function raidCandidates(sort){
 const mult=c=>getElementMult(c.element,raidEls[raidDay%5])
 const power=powerLookup()
 const score=c=>power(c)*(sort==='best'?mult(c):1)
 return CARDS_DB.filter(c=>state.owned[c.id]).sort((a,b)=>
  (sort==='rank'?RANK_KEYS.indexOf(b.rank)-RANK_KEYS.indexOf(a.rank):sort==='element'?mult(b)-mult(a):0)||score(b)-score(a))
}
function changeRaid(action,value){
 if(action==='auto')raidGroup=raidCandidates('best').slice(0,3).map(c=>c.id)
 if(action==='slot')raidSlot=value
 if(action==='sort')raidSort=value
 if(action==='pick'){
  const pos=raidGroup.indexOf(value)
  if(pos>=0)raidSlot=pos
  else{
   raidGroup[raidSlot]=value
   raidSlot=(raidSlot+1)%3
  }
 }
 renderMuster(action==='sort')
}
function renderMuster(reset){
 const el=byId('muster'),offset=reset?0:byId('reserves').scrollTop
 const i=raidDay%5,boss=raidEls[i],g=guild()
 const weak=Object.values(ELEMENTS).filter(e=>e.beats===boss).map(e=>e.name).join(', ')
 const team=raidGroup.map(id=>armFighter(heroBy(id)).arm)
 const aura=(Math.max(0,...team.map(a=>a.id==='w4_astral'?a.e:0)))*.10
 const power=a=>Math.round(a.power*guildBuff('raid')*(1+aura))
 const total=team.reduce((v,a)=>v+power(a),0)
 const damage=g.members.reduce((v,m)=>v+m.today,0)
 el.innerHTML=`
 <div class="scout">${raidArt(i)}<strong>${raidNames[i]} · ${ELEMENTS[boss].name}</strong>
 ${raidGauge(damage)}<small>Уязвимость · ${weak} +25%</small></div>
 <div class="musterLine"><span>Сила <b>${formatNum(total)}</b></span><button onclick="kitPresets('raid')">Сборки</button><button onclick="changeRaid('auto')">Авто</button></div>
 <div class="raidSquad">${[0,1,2].map(j=>`<div class="${raidSlot===j?'aimed':''}">${team[j]?renderFramedCard(heroBy(raidGroup[j]),{onclick:"changeRaid('slot',"+j+")"}):'<button class="vacant" onclick="changeRaid(\'slot\','+j+')">+</button>'}</div>`).join('')}</div>
 <small>Гильдия +${g.lvl}%${aura?' · Аура +'+Math.round(aura*100)+'%':''} · Замена карты №${raidSlot+1}</small>
 <nav>${[['power','Сила'],['rank','Ранг'],['element','Стихия']].map(([key,title])=>`<button aria-pressed="${raidSort===key}" onclick="changeRaid('sort','${key}')">${title}</button>`).join('')}</nav>
 <div id="reserves">${raidCandidates(raidSort).map(c=>{
  const j=raidGroup.indexOf(c.id),mult=getElementMult(c.element,boss)
  return `<div class="${j>=0?'inTeam':''}">${renderFramedCard(c,{onclick:"changeRaid('pick','"+c.id+"')"})}${j>=0?'<i>✓ '+(j+1)+'</i>':''}<small>${formatCompact(power(armFighter(c).arm))}${mult>1?' <em>+25%</em>':''}</small></div>`
 }).join('')}</div>
 <footer>Атаки · ${2-order().attempts}/2${act('В бой','raidRun()',team.length===3,true)}</footer>`
 byId('reserves').scrollTop=offset
}
const heraldry=['crown','swords','heart','star','shield','trophy'],titlesG=['Неофит','Авангард','Хранитель','Архонт']
const orderSteps=['Основание','Возвышение','Величие','Астральный орден','Вечное наследие']
const orderSigns=['Корона','Мечи','Сердце','Звезда','Щит','Кубок']
function crest(i,l){
 const step=Math.min(4,Math.floor(l/5))
 return `<span class="orderSeal grade${step}" role="img" aria-label="${orderSigns[i]} · ${orderSteps[step]}"><img src="art/order/seal${step}.webp" alt="">${achievementMedal([7,14,46,39,15,17][i])}</span>`
}
function crestSteps(i){
 return `<div class="crestSteps">${[1,5,10,15,20].map(l=>`<div>${crest(i,l)}<small>Ур. ${l}</small></div>`).join('')}</div>`
}
function inspectCrest(){
 const g=guild()
 sheet('Герб гильдии',`<div class="regent">${crest(g.crest,g.lvl)}<h3>${orderSigns[g.crest]} · ${orderSteps[Math.floor(g.lvl/5)]}</h3>
 ${crestSteps(g.crest)}<p>${g.lvl===20?'Достигнута высшая ступень':'Следующая ступень с уровня '+(Math.floor(g.lvl/5)+1)*5}</p>
 ${g.members[0].role===3?act('Сменить герб','guildForm()',true,true):'<small>Выбор герба доступен Архонту</small>'}</div>`)
}
function boons(g){
 return `<div class="boons">${['Арена','Башня','Рейд'].map((name,j)=>{
  const factor=[.25,.5,1][j]
  return `<div>${achievementMedal([14,21,8][j])}${name}<b>+${g.lvl*factor}%</b>${g.lvl<20?`<small>Далее +${(g.lvl+1)*factor}%</small>`:''}</div>`
 }).join('')}</div>`
}
function questGo(k){
 if(k==='packs')navTo('packs')
 else if(k==='tower'||k==='arena'){state.battleTab=k;navTo('battle')}
 else guildUI('raid')
}
function growth(g,s,me){
 const limit=g.lvl===20?0:guildXP(g.lvl)
 return `<section class="growth"><div class="growthTop"><button onclick="inspectCrest()">${crest(g.crest,g.lvl)}</button>
 <div><h2>Уровень ${g.lvl}</h2><progress aria-label="Опыт гильдии" max="${limit||1}" value="${limit?g.xp:1}"></progress>
 ${limit?formatNum(g.xp)+' / '+formatNum(limit)+' XP':'Высший уровень'}</div></div>
 ${boons(g)}
 <div class="contrib"><span>Мой вклад за неделю</span><strong>${me.score} / 2 100</strong></div>
 <progress aria-label="Вклад за неделю" max="2100" value="${me.score}"></progress>
 <small>За всё время · ${formatNum(me.life)}</small></section>
 <div class="ordersTitle">Задания дня</div><small>За каждое задание +50 вклада · награды начисляются сразу</small>
 <div class="orders">${Object.entries(quests).map(([k,[label,goal,xp,coins]],idx)=>{
  const n=s.tasks[k]||0,done=n>=goal,pay=k==='donate',locked=k==='second'&&!s.tasks.first
  return `<article class="${done?'claimed':''}">${achievementMedal([1,21,14,12,8,18][idx])}
   <div><strong>${['Открыть паки','Бой в Башне','Бои на Арене','Взнос в казну','Первая атака','Вторая атака'][idx]}</strong>
   <div class="tally"><progress max="${goal}" value="${n}"></progress>${n}/${goal}</div>
   <small>+${xp} XP ${pay?'':stat('coin','+'+formatNum(coins||500))}</small></div>
   ${done?'<span class="completeOrder">✓<small>Готово</small></span>':pay?act(state.coins<1000?'Нужно 1 000':'Внести 1 000',"mission('donate');guildSave('quests')",state.coins>=1000,true):act(locked?'После первой':'Перейти ›',`questGo('${k}')`,!locked)}
   </article>`
 }).join('')}</div>`
}

// Guild navigation is transient. Earnings, attempts and roster belong to GuildService.
let guildPage='home',guildPeriod=false,memberSort='score',guildRewards=false
const guildTitles={home:'Гильдия',members:'Состав',manage:'Совет',quests:'Развитие',raid:'Рейд гильдии',top:'Топ гильдий',personal:'Личный топ и награда'}
function hallBack(){
 if(guildPage==='home')switchTab('home')
 else guildUI(['top','personal'].includes(guildPage)?'raid':'home')
}
function hallLink(page,label){return `<button onclick="guildUI('${page}')">${label}</button>`}
function guildUI(tab='home',option){
 clearTimeout(raidTimer)
 if(box35.open)box35.close()
 GuildService.tick()
 const g=guild(),s=order()
 guildPage=g&&Object.hasOwn(guildTitles,tab)?tab:'home'
 if(typeof option==='boolean')guildPeriod=option
 if(typeof option==='string')memberSort=option
 if(tab!=='top'||option!==undefined)guildRewards=false
 if(state.activeTab!=='guild'){switchTab('guild');return}
 paintGuild()
}
function guildDoor(){
 const s=order(),wait=Math.ceil((s.until-Date.now())/60000)
 if(state.level<5||wait>0)return `<div class="gateHall"><img src="art/raid/5.webp" alt=""><h2>${state.level<5?'Доступно с 5-го уровня':'Вступление через '+wait+' мин.'}</h2><p>Твой уровень · ${state.level}</p>${act('На главную',"switchTab('home')")}</div>`
 return `<p>Найди союзников для совместных рейдов</p>
 <input type="search" aria-label="Поиск гильдии" placeholder="Поиск по названию" oninput="filterHouses(this.value)">
 ${act('Создать · 50 000 монет','guildForm()',state.level>=10&&state.coins>=50000,true)}
 <small>Создание с уровня 10 · доступно ${formatNum(state.coins)} монет</small>
 <p hidden id="noHouses">По этому запросу гильдий нет</p>
 ${houses.slice(0,10).map((name,k)=>`<div class="houseEntry" data-house="${name}">${crest((k+1)%6,k+2)}<div><strong>${name}</strong><small>Ур. ${k+2} · ${11+2*k}/30 · +${k+2}%</small><small>Открытая · рейд</small></div>${act('Вступить',`GuildService.enter(${k+1})`)}</div>`).join('')}`
}
function filterHouses(q){
 let count=0
 for(const el of document.querySelectorAll('[data-house]')){
  el.hidden=!el.dataset.house.toLowerCase().includes(q.trim().toLowerCase())
  if(!el.hidden)count++
 }
 byId('noHouses').hidden=!!count
}
function raidGauge(dmg,compact=false){
 const hp=phaseHP-dmg%phaseHP
 return `<progress aria-label="Здоровье босса" max="${phaseHP}" value="${hp}"></progress><small>HP ${formatNum(hp)} / ${formatNum(phaseHP)}${compact?'':' · Фаза '+(1+Math.floor(dmg/phaseHP))}</small>`
}
function hallRow(row,k,personal=false,home=false){
 const m=row.m
 const portrait=m?(m.id?renderCharacterArt(CARDS_DB[m.art]):accountPortrait()):crest(row.mine?guild().crest:row.i%6,row.mine?guild().lvl:row.i+1)
 const note=m?titlesG[m.role]:row.mine?'Твоя гильдия':''
 return `<div class="hallRow ${home&&!row.value?"void":""} ${row.mine?'ourRow leagueMine':''}"><b class="placeNum">${home&&!row.value?'–':k+1}</b>${portrait}<div><strong>${safeText(row.name)}</strong>${note?'<small>'+note+'</small>':''}</div><b>${home?ico('swords',14):''}${formatNum(row.value)}${personal?'<small>урон</small>':''}</b>${personal?armArt(armBy('w4_astral')):''}</div>`
}
function hallMembers(g,key){
 return [...g.members].sort((a,b)=>b[key]-a[key]||a.id-b.id).map(m=>({m,name:memberName(m),mine:!m.id,value:m[key]}))
}
function guildHome(g,i,damage){
 const top=hallMembers(g,'today').slice(0,3)
 return `<div class="guildSky"><button class="winged" onclick="inspectCrest()" aria-label="Посмотреть развитие герба">${crest(g.crest,g.lvl)}</button>
 <h2>${safeText(g.name)}</h2><span>◇　Ур. ${g.lvl} · ${g.members.length}/30　◇</span></div>
 <details class="blessings"><summary class="buffBand">${achievementMedal(4)} +${g.lvl}% к урону в рейде　⌄</summary>${boons(g)}</details>
 <div class="raidInvite" style="${raidFocus(i)};--boss:url(${new URL(".",document.baseURI).href}art/raid/${i}.webp?v=38)"><strong>${raidNames[i]}</strong>
 <small>Фаза ${1+Math.floor(damage/phaseHP)} · ${2-order().attempts}/2 атак</small>
 ${raidGauge(damage,true)}<time id="guildClock"></time>
 ${act('Рейд гильдии',"guildUI('raid')",true,true)}</div>
 <div class="hallPanel guildLeaders"><header><button onclick="guildUI('personal',false)">Топ участников ›</button>${hallLink('members','Состав ›')}</header>
 <div class="dayLabel">${damage?'Урон за сегодня':'Сегодня ещё не было атак'}</div>
 ${top.map((r,k)=>hallRow(r,k,false,true)).join('')}
 ${g.members.length===1?hallLink('manage','Пригласить союзников'):''}</div>
 <div class="hallActions">${hallLink('quests','Развитие')+hallLink('manage','Совет'+(g.notice?' •':''))}</div>`
}

function raidPage(g,i,damage){
 const s=order(),canFight=s.attempts<2&&getUniqueCount()>=3
 return `<div class="raidStage" style="${raidFocus(i)};--boss:url(${new URL(".",document.baseURI).href}art/raid/${i}.webp?v=38)">
 <small>◇ Мировой босс · смена в 00:00 UTC ◇</small>
 <div><h2>${raidNames[i]}</h2>${raidGauge(damage)}<small>${ELEMENTS[raidEls[i]].name} · ${['Ослабляет защиту','Поджигает','Снижает атаку','Регенерация','Барьер'][i]}</small></div></div>
 <div class="hallPanel raidScore"><time id="guildClock"></time>
 <p>Твой урон <b>${formatNum(g.members[0].today)}</b></p>
 <p>Урон гильдии <b>${formatNum(damage)} · №${rankings(g).findIndex(x=>x.mine)+1}</b></p>
 <p>Осталось попыток <b>${2-s.attempts} / 2</b></p>
 ${act(navigationEmblem('battle')+' Собрать отряд','raidPick()',canFight,true)}</div>
 <small>${canFight?'Бонус рейда +'+g.lvl+'%':s.attempts===2?'Попытки восстановятся в 00:00 UTC':'Нужны три карты'} · ${['Обычный','Героический','Астральный'][g.category]}</small>
 <div class="hallActions">${hallLink('top','Топ гильдий')+hallLink('personal','Личный топ')}</div>`
}
const guildRanges=['1','2–3','4–10','11+']
function guildPrize(k,week){
 return {coins:(week?[10000,6000,3000,1500]:[2000,1500,1000,500])[k],shards:(week?[20,15,10,5]:[3,2,1,0])[k],pack:week?['S','A','C',null][k]:null}
}
function guildBoard(list,place,week,me){
 const tier=place===1?0:place<=3?1:place<=10?2:3
 const ready=week?me.days>=3:me.today>0
 const banner=`<section class="leagueHead"><button onclick="byId('guildScroll').querySelector('.leagueMine')?.scrollIntoView({block:'center'})"><strong>Твоя гильдия · №${place} ↓</strong>${formatNum(list[place-1].value)} урона</button><div>До итогов<time id="${week?'weekClock':'guildClock'}"></time></div></section>
 <div class="hallActions">${['Рейтинг','Награды'].map((t,j)=>`<button aria-pressed="${guildRewards===!!j}" onclick="guildRewards=${!!j};paintGuild()">${t}</button>`).join('')}</div>`
 if(guildRewards)return banner+`<section class="guildPayouts"><header><span>Место</span><span>Монеты</span><span>Осколки</span><span>Пак</span></header>
 ${guildRanges.map((range,k)=>{
  const {coins,shards,pack}=guildPrize(k,week)
  return `<div class="${k===tier?'leagueMine':''}"><b>${range}</b><span>${ico('coin',17)} ${formatNum(coins)}</span><span>${shards?achievementMedal(47)+' '+shards:'—'}</span><span>${pack?renderPackVisual({id:pack})+' '+pack:'—'}</span></div>`
 }).join('')}</section>
 <div class="qualify"><strong>${ready?'✓ Условия выполнены':week?'Участвуй в рейде в 3 разных дня':'Нанеси урон боссу сегодня'}</strong>
 ${week?`<div>Дней участия <progress max="3" value="${Math.min(me.days,3)}"></progress> ${Math.min(me.days,3)}/3</div>`:''}
 <small>Награда за итоговое место придёт в почту ${week?'в понедельник':'завтра'} в 00:00 UTC при выполнении условий.</small></div>`
 return banner+`<div class="podium">${list.slice(0,3).map((r,k)=>`<article class="${r.mine?'leagueMine':''}">${crest(r.mine?guild().crest:r.i%6,r.mine?guild().lvl:r.i+1)}<b>№${k+1}</b><strong>${safeText(r.name)}</strong>${formatNum(r.value)}</article>`).join('')}</div>
 <div class="leagueBody">${list.slice(3).map((r,k)=>hallRow(r,k+3)).join('')}</div>`
}
function personalRules(){
 sheet('Недельная награда',`<p>Наноси урон в три разных дня недели. Итоги в понедельник в 00:00 UTC. Место определяется по недельному урону внутри гильдии.</p>
 ${guildRanges.map((r,k)=>`<div class="rune">Место ${r}<br>Гильдия в тройке · ${k?[0,50,10,5][k]+' оск.':'целый Клинок'}<br>Остальные · ${[25,15,5,3][k]} оск.</div>`).join('')}`)
}
function standingsPage(g,i,personal){
 const week=guildPeriod,me=g.members[0],w=armBy('w4_astral')
 const list=personal?hallMembers(g,week?'week':'today'):rankings(g,week)
 const place=list.findIndex(r=>r.mine)+1
 const period=`<div class="hallActions">${['День','Неделя'].map((t,j)=>`<button aria-pressed="${week===!!j}" onclick="guildUI(guildPage,${!!j})">${t}</button>`).join('')}</div>`
 if(!personal)return period+guildBoard(list,place,week,me)
 const hero=`<section class="prizeBlade">${armArt(w,'armLarge')}<div><h3>${w.name}</h3><small>IV · Любой персонаж</small>Сила +${w.power} · Крит +${w.crit}%<small>Первое место недели в гильдии из топ-3</small></div></section><small>${bag(w).shards} / 100 осколков · Активность ${me.days} / 3 дн.</small>`
 return period+hero+`<button class="myPlace" onclick="byId('hallRows').querySelector('.ourRow')?.scrollIntoView({block:'nearest'})">Твоё место · №${place} ↓</button><div id="hallRows">${list.map((r,k)=>hallRow(r,k,true)).join('')}</div>`+`<small>До итогов недели <time id="weekClock"></time></small>${order().mail.length?act('Забрать награды','mailView()',true,true):act('Условия награды','personalRules()',true,true)}`
}
function paintGuild(){
 const root=byId('view-guild'),g=guild(),s=order(),i=s.day%5
 if(!g)guildPage='home'
 const title=g?guildTitles[guildPage]:'Гильдии'
 let content=''
 if(!g)content=guildDoor()
 else{
  const me=g.members[0],damage=g.members.reduce((v,m)=>v+m.today,0)
  switch(guildPage){
   case 'raid':content=raidPage(g,i,damage);break
   case 'personal':case 'top':content=standingsPage(g,i,guildPage==='personal');break
   case 'members':content=membersUI(memberSort);break
   case 'manage':content=`<div class="hallPanel"><h2>${safeText(g.name)}</h2>${safeText(g.motto)}<p>${safeText(g.desc)} · ${safeText(g.lang)}</p><p>${safeText(g.notice)||'Объявлений пока нет'}</p></div>
    ${me.role>=2?act('Настройки','guildForm()')+recruitUI():''}
    <details><summary>Хроника</summary>${s.history.map(safeText).join('<br>')}</details>
    ${me.role===3?act('Расформировать','GuildService.leave(true)'):act('Выйти из гильдии','GuildService.leave()')}`;break
   case 'quests':content=growth(g,s,me);break
   default:content=guildHome(g,i,damage)
  }
 }
 root.innerHTML=`<header class="hallHead"><button onclick="hallBack()" aria-label="Назад">‹</button><h1>${title}</h1><button aria-label="Почта гильдии" onclick="mailView()">✉${s.mail.length?'<sup>'+s.mail.length+'</sup>':''}</button></header>
 <div id="guildScroll" data-page="${guildPage}">${content}
 ${g&&guildPage==='home'?'<small>'+(s.mail.length?'В почте есть награды · ':'')+(s.attempts<2?'Осталось атак: '+(2-s.attempts)+' · ':'')+(!s.tasks.donate?'Доступен взнос':'Взнос сделан')+'</small>':''}
 <small class="simLabel">Локальная симуляция · союзники и соперники — боты</small></div>`
 guildClockTick()
}
function guildClockTick(){
 const ms=86400000-Date.now()%86400000
 const time=new Date(ms).toISOString().slice(11,19)
 if(byId('guildClock'))byId('guildClock').textContent=time
 if(byId('weekClock'))byId('weekClock').textContent=(6-(utcDay()+3)%7)+' д. '+time
}
setInterval(()=>{
 if(document.hidden)return
 if(state.activeTab==='guild')guildClockTick()
 if(order().day<utcDay()){
  GuildService.tick()
  if(!isBusy){renderTopbarAndIdle();if(state.activeTab==='guild')paintGuild()}
 }
},1000)
function mailView(){
 const mail=order().mail
 sheet('Почта гильдии',mail.length?mail.map(m=>`<div class="rune">${m.id.startsWith('day')?'За день':m.id.startsWith('personal')?'Личный топ':m.id.startsWith('week')?'За неделю':'Награда'} · ${new Date(m.day*86400000).toISOString().slice(0,10)}<br>
 ${formatNum(m.coins)} мон. ${m.pack?' · Пак '+m.pack:''}${m.whole||m.shards?' · '+armBy(m.weapon).name+(m.whole?'':' ×'+m.shards+' оск.'):''}<br>Хранение · ещё ${Math.max(0,30-order().day+m.day)} д.</div>`).join('')+act('Получить всё','collectMail()',true,true):'<p>Новых наград пока нет</p>')
}

function membersUI(key){
 const g=guild(),me=g.members[0]
 return act(key==='score'?'Сортировка · по вкладу':'Сортировка · по урону',`guildUI('members','${key==='score'?'week':'score'}')`)+[...g.members].sort((a,b)=>b[key]-a[key]).map(m=>`<div class="rune"><div class="member35">${m.id?renderCharacterArt(CARDS_DB[m.art]):accountPortrait()}<strong>${safeText(memberName(m))}</strong> · ${titlesG[m.role]}</div>Ур. ${m.id?m.lvl:state.level} · Сила ${formatNum(m.id?m.power:getSquadPower())}<br>Вклад ${m.score} / ${m.life} · Урон ${formatNum(m.week)}<small> · ${m.id?order().day-m.last:0} д. назад</small>
 ${m.id&&me.role===3?act(m.role===2?'Снять звание':'Хранитель',`role35(${m.id},2)`,m.role===2||order().day-m.age>=7&&g.members.filter(x=>x.role===2).length<3)+act('Передать лидерство',`role35(${m.id},3)`):''}
 ${m.id&&(me.role===3||me.role===2&&!m.role)?act('Исключить',`role35(${m.id},0)`):''}</div>`).join('')
}
async function role35(id,role){
 const g=guild(),me=g.members[0],m=g.members.find(m=>m.id===id)
 if(!id||!m||me.role!==3&&!(me.role===2&&!role&&!m.role))return
 if(role===3){if(!await gameQuestionBox('Передать управление?'))return;me.role=0;m.role=3}
 else if(!role){if(!await gameQuestionBox('Исключить участника?'))return;g.members.splice(g.members.indexOf(m),1)}
 else if(m.role===2)m.role=0
 else if(order().day-m.age>=7&&g.members.filter(x=>x.role===2).length<3)m.role=2
 else return
 chron(memberName(m)+' · '+(role?titlesG[m.role]:'исключён'));guildSave('members')
}
function recruitUI(){
 const g=guild()
 return g.members.length<7?act('Пригласить союзника · '+(g.members.length-1)+'/6','accept35(-1)'):g.requests.map((m,i)=>act('Принять · '+memberName(m),`accept35(${i})`)).join('')||'<p>Новых заявок нет</p>'
}
function accept35(index){
 const g=guild()
 if(g.members[0].role<2||g.members.length>=30||index===-1&&g.members.length>=7)return
 const m=index===-1?recruit(++g.next):g.requests.splice(index,1)[0]
 if(!m)return
 m.age=order().day;g.members.push(m);chron('Вступление · '+memberName(m));guildSave('manage')
}
function guildForm(){
 const g=guild(),v=g||makeHouse(0,'')
 if(g&&v.members[0].role<2)return
 const field=(k,n,max)=>`<label>${n}<input name="${k}" maxlength="${max}" value="${safeText(v[k])}"></label>`
 const sel=(k,n,opts)=>`<label>${n}<select name="${k}">${opts.map((a,i)=>`<option value="${i}" ${v[k]===i?'selected':''}>${a}</option>`).join('')}</select></label>`
 sheet('Знамя ордена',`<form onsubmit="event.preventDefault();edit35(this)">${!g||v.members[0].role===3?field('name',g?'Название · смена 10 000 раз в 7 дней':'Название · 3–20 символов',20)+`<div class="housePreview">${crest(v.crest,v.lvl)}<strong>${safeText(v.name)}</strong></div><div class="crestList">${heraldry.map((h,i)=>`<label><input type="radio" name="crest" value="${i}" aria-label="${['Корона','Мечи','Сердце','Звезда','Щит','Кубок'][i]}" ${v.crest===i?'checked':''}>${crest(i,v.lvl)}<small>${orderSigns[i]}</small></label>`).join('')}</div><div id="evolution">${crestSteps(v.crest)}</div>`+field('motto','Девиз',60)+field('desc','Описание',200)+field('lang','Язык',20)+field('min','Уровень от',3)+field('power','Сила от',10)+sel('kind','Доступ',['Открытая','Заявки','Закрытая']):''}${field('notice','Объявление',300)}<p id="guildError"></p><button class="btn btn-primary">${g?'Сохранить':'Основать · 50 000'}</button></form>`)
 const form=box35.querySelector('form')
 form.oninput=()=>{
  const preview=form.querySelector('.housePreview')
  if(preview)byId('evolution').innerHTML=crestSteps(Number(form.elements.crest.value))
  if(preview)preview.innerHTML=crest(Number(form.elements.crest.value),v.lvl)+safeText(form.elements.name.value)
 }
}
async function edit35(form){
 const v=Object.fromEntries(new FormData(form)),day=order().day
 let g=guild()
 const err=t=>byId('guildError').textContent=t
 if(g&&g.members[0].role===2){g.notice=v.notice;guildSave();return}
 if(g&&g.members[0].role!==3)return
 v.name=v.name.trim()
 if(v.name.length<3||v.name.length>20||houses.includes(v.name)&&g?.name!==v.name)return err('Проверь название')
 for(const k of ['crest','kind','min','power'])v[k]=Number(v[k])
 if(!Number.isInteger(v.min)||v.min<5||v.min>100||!Number.isInteger(v.power)||v.power<0)return err('Проверь силу и уровень (5–100)')
 if(!g){GuildService.enter(0,v.name);g=guild();if(!g)return}
 else{
  if(g.crest!==v.crest&&g.changed===day)return err('Смена герба завтра')
  if(g.name!==v.name){
   if(day-g.renamed<7||state.coins<10000)return err('Смена недоступна')
   if(!await gameQuestionBox('Списать 10 000 монет за переименование?'))return
   state.coins-=10000;g.renamed=day
  }
  if(g.crest!==v.crest)g.changed=day
 }
 Object.assign(g,v);chron('Обновлено знамя · '+g.name);guildSave()
}
function restoreOrder(raw){
 const s=raw||newOrder()
 if(!Number.isSafeInteger(s.attempts)||s.attempts<0||s.attempts>2||s.last&&(!Number.isSafeInteger(s.last.damage)||!Number.isInteger(s.last.day))||!Number.isInteger(s.day)||s.day<utcDay()-3650||s.day>utcDay()+7||!Array.isArray(s.history)||!Array.isArray(s.mail)||!Array.isArray(s.past)||!s.tasks||!s.badges)throw Error('guild')
 for(const m of s.mail)if(!armBy(m.weapon)||m.pack&&!RANK_KEYS.includes(m.pack)||![m.coins,m.shards,m.day].every(Number.isSafeInteger))throw Error('mail')
 if(s.home){
  const g=s.home
  if(!Array.isArray(g.members)||!g.members.length||g.members.length>30||!Array.isArray(g.requests)||g.members[0].id!==0||!heraldry[g.crest])throw Error('members')
  for(const m of [...g.members,...g.requests])if(![m.id,m.role,m.age,m.art,m.lvl,m.power,m.last,m.score,m.life,m.week,m.today,m.days].every(Number.isSafeInteger)||!CARDS_DB[m.art])throw Error('member')
  for(const k of ['lvl','i','next','xp','min','power','kind','category','crest'])if(!Number.isSafeInteger(g[k]))throw Error('house')
 }
 for(const k of Object.keys(s.tasks))if(!Object.hasOwn(quests,k)||!Number.isInteger(s.tasks[k]))throw Error('task')
 for(const v of Object.values(s.badges))if(!Number.isInteger(v))throw Error('badge')
 return s
}
