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
const memberName=m=>m.id?CARDS_DB[m.art].name+' · '+m.id:getMyDisplayName()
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
 if(!weekly)mailReward('day'+day,[2000,1500,1000,500][group],[3,2,1,0][group])
 else{
  const mine=g.members.filter(m=>m.week>me.week||m.week===me.week&&m.id<me.id).length+1
  const p=mine===1?0:mine<=3?1:mine<=10?2:3
  mailReward('week'+weekOf(day),[10000,6000,3000,1500][group],[20,15,10,5][group],['S','A','C',null][group])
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
 leave(disband=false,kicked=false){
  this.tick()
  const g=guild(),s=order()
  if(!g||disband!==(g.members[0].role===3))return
  if(disband){
   if(!confirm('Расформировать гильдию?')||prompt('Введи название для подтверждения')!==g.name||!confirm('Удалить гильдию окончательно?'))return
  }else if(!kicked&&!confirm('Покинуть гильдию? Следующее вступление через 24 часа.'))return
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
 const s=order(),g=guild()
 if(!g||s.attempts>=2||new Set(raidGroup).size!==3||raidGroup.length!==3||raidGroup.some(id=>!state.owned[id]||!heroBy(id)))return
 const type=s.day%5,me=g.members[0],tier=g.category
 const boss={hp:1e15,maxHp:1e15,isBoss:true,element:raidEls[type],base:[180,8500,85000][tier]}
 const party=raidGroup.map(id=>({...armFighter(heroBy(id)),c:heroBy(id)}))
 const aura=1+(party.find(x=>x.arm.id==='w4_astral')?.arm.e||0)*.10
 party.forEach(t=>{t.power=Math.round(t.arm.power*guildBuff('raid')*aura);t.maxHp=t.hp=Math.round(t.power*4.4)})
 let damage=0,steps=[]
 for(let r=1;r<=10&&party.some(t=>t.hp>0);r++){
  let barrier=type===4&&r%3===0?boss.base:0
  for(const a of party.filter(t=>t.hp>0)){
   const raw=a.power*.72*getElementMult(a.c.element,boss.element)*(r%3===0&&type===2?.8:1)*(type===3?.92:1)
   const hit=armedHit(a,boss,raw,Math.random()<.17+a.arm.crit+teamCrit(party,r),party)
   damage+=Math.max(0,hit-barrier);barrier=Math.max(0,barrier-hit)
  }
  if(type===3&&r%3===0)damage=Math.max(0,damage-Math.round(.2*boss.base))
  const weak=boss.weak||0
  for(const a of party.filter(t=>t.hp>0)){
   const def=a.arm.def
   if(!type&&r%3===0)a.arm.def*=.8
   boss.weak=weak
   const raw=[73,3500,35000][tier]*[1,1.1,1.2,1.3,1.4,1.65,1.9,2.15,2.4,2.65][r-1]*(type===1&&r>1?1.12:1)
   a.hp=Math.max(0,a.hp-armedHit(boss,a,raw,false,[boss]))
   a.arm.def=def
  }
  steps.push({damage,hp:party.map(x=>Math.ceil(x.hp*100/x.maxHp))})
 }
 if(!me.today)me.days++
 const total=g.members.reduce((v,m)=>v+m.today,0)
 me.today+=damage;me.week+=damage
 if(Math.floor(total/phaseHP)!==Math.floor((total+damage)/phaseHP))chron('Рейд · фаза '+(1+Math.floor((total+damage)/phaseHP)))
 s.badges.fights=(s.badges.fights||0)+1;s.badges['b'+type]=1;s.badges.bosses=raidNames.filter((_,i)=>s.badges['b'+i]).length
 s.attempts++;s.last={day:s.day,damage,type,steps}
 state.coins+=500;grantArm(armBy('w4_astral'),1)
 mission(s.attempts===1?'first':'second')
 saveState();renderTopbarAndIdle();renderLobby()
 let frame=0
 function replay(){
  clearTimeout(raidTimer)
  const row=steps[frame++]
  if(!row){guildUI('raid');return}
  sheet(raidNames[type],`<h3>Раунд ${frame} / 10</h3>${raidArt(type)}<h3>Урон · ${formatNum(row.damage)}</h3><div class="raidSquad">${party.map((a,i)=>`<div>${renderFramedCard(a.c,{})}<progress max="100" value="${row.hp[i]}"></progress></div>`).join('')}</div>${act('×'+raidSpeed,'raidSpeed=3-raidSpeed;this.textContent="×"+raidSpeed'.replaceAll('"',"'"))}${act('Пропустить',"guildUI('raid')")}`)
  raidTimer=setTimeout(replay,1000/raidSpeed)
 }
 replay()
}
box35.addEventListener('close',()=>clearTimeout(raidTimer))
function raidArt(i){return `<div class="raidArt" style="background-image:url(art/raid/${i}.webp)"></div>`}
function raidPick(id){
 GuildService.tick()
 if(!guild()||order().attempts>=2)return guildUI('raid')
 if(!id)raidGroup=getTopSquad().map(c=>c.id)
 else if(raidGroup.includes(id))raidGroup=raidGroup.filter(v=>v!==id)
 else if(raidGroup.length<3)raidGroup.push(id)
 sheet('Отряд · '+raidGroup.length+'/3',act('В бой','raidRun()',raidGroup.length===3,true)+act('Назад',"guildUI('raid')")+'<div class="raidSquad">'+CARDS_DB.filter(c=>state.owned[c.id]).reverse().map(c=>`<div class="${raidGroup.includes(c.id)?'chosen':''}">${renderFramedCard(c,{onclick:`raidPick('${c.id}')`})}${formatCompact(Math.round(getCardPower(c)*guildBuff('raid')))}</div>`).join('')+'</div>')
}
const heraldry=['crown','swords','heart','star','shield','trophy'],titlesG=['Неофит','Авангард','Хранитель','Архонт']
function crest(i,l){
 const color=['#c5ceda','#75baff','#ffd682','#c898ff','#ffe6ab'][Math.floor(l/5)]
 return `<span class="crest35" style="--ore:${color}">${ico(heraldry[i],30,color)}</span>`
}
function guildBadge(){
 return order().mail.length||guild()&&(order().attempts<2||!order().tasks.donate)
}
function guildUI(tab='home',week=false){
 clearTimeout(raidTimer);GuildService.tick()
 const g=guild(),s=order(),mail=s.mail.length?act('Награды · '+s.mail.length,'mailView()',true,true):''
 const info='<small>Локальный режим · союзники и соперники — боты</small>'
 if(!g){
  const wait=Math.ceil((s.until-Date.now())/60000)
  return sheet('Гильдии',info+mail+(state.level<5?'<h3>Вступление с уровня 5</h3>':wait>0?'Вступление через '+wait+' мин.':act('Создать · 50 000 мон.','guildForm()',state.level>=10&&state.coins>=50000,true)+'<small>Создание с уровня 10</small><input type="search" placeholder="Поиск по названию" oninput="for(let e of box35.querySelectorAll(\'.house35\'))e.hidden=!e.textContent.toLowerCase().includes(this.value.toLowerCase())">'+houses.slice(0,10).map((name,k)=>`<div class="rune house35">${crest((k+1)%6,k+2)}<strong>${name}</strong><br>Ур. ${k+2} · ${10+2*k}/30 · Рейд +${k+2}%${act('Вступить',`GuildService.enter(${k+1})`)}</div>`).join('')))
 }
 const me=g.members[0],i=s.day%5,damage=g.members.reduce((v,m)=>v+m.today,0)
 const nav=`<div class="guildBar">${Object.entries({home:'Обзор',members:'Состав',quests:'Развитие',raid:'Рейд',manage:'Совет'}).map(([k,n])=>act(n,`guildUI('${k}')`,true,k===tab)).join('')}</div>`
 const raid=`<div class="${tab==='home'?'homeBoss':'rune'}">${raidArt(i)}<h3>${tab==='home'?'Рейд гильдии':raidNames[i]+' · '+ELEMENTS[raidEls[i]].name}</h3>
 <small>Фаза ${1+Math.floor(damage/phaseHP)} · ${formatCompact(phaseHP-damage%phaseHP)} HP</small><progress max="${phaseHP}" value="${phaseHP-damage%phaseHP}"></progress><p>${tab==='home'?'':'До обновления '}<time id="guildClock"></time></p>
 ${tab==='home'?act('Рейд гильдии',"guildUI('raid')",true,true):act('В бой · '+(2-s.attempts)+'/2','raidPick()',s.attempts<2&&getUniqueCount()>=3,true)}${getUniqueCount()<3?'Нужны три героини':''}</div>`
 const memberArt=m=>m.id?renderCharacterArt(CARDS_DB[m.art]):accountPortrait()
 const top='<h3>Топ участников</h3>'+[...g.members].sort((a,b)=>b.today-a.today).slice(0,3).map((m,k)=>`<div class="rankLine">${k+1} ${memberArt(m)} ${safeText(memberName(m))}<b>${formatNum(m.today)}</b></div>`).join('')
 let html=''
 if(tab==='home')html=`<div class="orderScene sealTier${Math.floor(g.lvl/5)}">${crest(g.crest,g.lvl)}</div><h3>Ур. ${g.lvl} · ${g.members.length}/30</h3>${safeText(g.motto)}<div class="benefit35">Арена +${g.lvl*.25}% · Башня +${g.lvl*.5}% · Рейд +${g.lvl}%</div><p>${safeText(g.notice)}</p>${mail}${raid}${top}${act('Вклад · '+me.score+' / 2100',"guildUI('quests')")}`
 if(tab==='quests')html=`<h3>Уровень ${g.lvl}</h3>${g.lvl===20?'MAX':g.xp+' / '+guildXP(g.lvl)+' XP'}<p>Вклад за неделю ${me.score} · Всего ${me.life}</p>${Object.entries(quests).map(([k,[label,goal,xp,coins]])=>`<div class="rune">${label} · ${s.tasks[k]||0}/${goal}<br>+${xp} XP · ${coins||500} мон. ${k==='donate'?act('Внести 1000',"mission('donate');guildSave('quests')",!s.tasks[k]&&state.coins>=1000):''}</div>`).join('')}`
 if(tab==='raid')html=raid+`${['Обычный','Героический','Астральный'][g.category]} · ${['Ослабляет защиту','Поджигает','Снижает атаку','Регенерация','Барьер'][i]}<p>Урон за день · ${formatNum(me.today)}<br>Гильдия · ${formatNum(damage)}</p>${s.last?.day===s.day?'Последний бой · '+formatNum(s.last.damage)+' урона<br>+500 мон. · +1 осколок':''}${act('Топ гильдий',"guildUI('top')")}${act('Личный топ и награды',"guildUI('personal')")}${mail}`
 if(['top','personal'].includes(tab)){
  const key=week?'week':'today',personal=tab==='personal'
  const list=personal?[...g.members].sort((a,b)=>b[key]-a[key]||a.id-b.id).map(m=>({name:memberName(m),value:m[key],mine:!m.id,m})):rankings(g,week)
  html=act(week?'Неделя · показать день':'День · показать неделю',`guildUI('${tab}',${!week})`)+(personal?'<div class="rankHero">'+armArt(armBy('w4_astral'),'armLarge')+'<div><h3>Астральный Клинок</h3><small>IV · +2800 силы · +20% крита</small><p>Осколки · '+bag(armBy('w4_astral')).shards+'/100<br>Участие за неделю · '+me.days+'/3 дня. За первое место в гильдии из топ-3 — целый Клинок.</p></div></div>':raidArt(i))+list.map((m,k)=>`<div class="rankLine ${m.mine?'mine':''}"> <span class="place35 ${k<3?'pod35':''}" style="--award:${['#dfb570','#bac6d6','#cc906d'][k]||'transparent'}">${k+1}</span>${personal?memberArt(m.m):crest(m.i%6,m.i+1)}${safeText(m.name)}<b>${formatNum(m.value)}</b></div>`).join('')
 }
 if(tab==='members')html=membersUI(week||'score')
 if(tab==='manage')html=`<p>${safeText(g.desc)} · ${safeText(g.lang)}</p>${me.role>=2?act('Настройки','guildForm()')+recruitUI():''}${me.role===3?act('Расформировать','GuildService.leave(true)'):act('Выйти из гильдии','GuildService.leave()')}<h3>Хроника</h3>${s.history.map(safeText).join('<br>')}`
 sheet(({raid:'Рейд гильдии',top:'Топ гильдий',personal:'Личный топ и награда'})[tab]||safeText(g.name),info+nav+html)
 guildClockTick()
}
function guildClockTick(){
 const el=byId('guildClock')
 if(el)el.textContent=new Date(86400000-Date.now()%86400000).toISOString().slice(11,19)
}
setInterval(()=>{if(!document.hidden){guildClockTick();if(order()&&order().day<utcDay()){GuildService.tick();if(!isBusy)renderActiveView();if(box35.open&&byId("guildClock"))guildUI("raid")}}},1000)
function mailView(){
 sheet('Награды',order().mail.map(m=>`<div class="rune">${m.coins} мон. ${m.pack?' · Пак '+m.pack:''}${m.whole||m.shards?' · '+armBy(m.weapon).name+(m.whole?'':' ×'+m.shards+' оск.'):''}</div>`).join('')+act('Получить всё','collectMail()',true,true))
}
function membersUI(key){
 const g=guild(),me=g.members[0]
 return act(key==='score'?'Сортировка · по вкладу':'Сортировка · по урону',`guildUI('members','${key==='score'?'week':'score'}')`)+[...g.members].sort((a,b)=>b[key]-a[key]).map(m=>`<div class="rune"><div class="member35">${m.id?renderCharacterArt(CARDS_DB[m.art]):accountPortrait()}<strong>${safeText(memberName(m))}</strong> · ${titlesG[m.role]}</div>Ур. ${m.id?m.lvl:state.level} · Сила ${formatNum(m.id?m.power:getSquadPower())}<br>Вклад ${m.score} / ${m.life} · Урон ${formatNum(m.week)}<small> · ${m.id?order().day-m.last:0} д. назад</small>
 ${m.id&&me.role===3?act(m.role===2?'Снять звание':'Хранитель',`role35(${m.id},2)`,m.role===2||order().day-m.age>=7&&g.members.filter(x=>x.role===2).length<3)+act('Передать лидерство',`role35(${m.id},3)`):''}
 ${m.id&&(me.role===3||me.role===2&&!m.role)?act('Исключить',`role35(${m.id},0)`):''}</div>`).join('')
}
function role35(id,role){
 const g=guild(),me=g.members[0],m=g.members.find(m=>m.id===id)
 if(!id||!m||me.role!==3&&!(me.role===2&&!role&&!m.role))return
 if(role===3){if(!confirm('Передать управление?'))return;me.role=0;m.role=3}
 else if(!role){if(!confirm('Исключить участника?'))return;g.members.splice(g.members.indexOf(m),1)}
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
 sheet('Знамя ордена',`<form onsubmit="event.preventDefault();edit35(this)">${!g||v.members[0].role===3?field('name',g?'Название · смена 10 000 раз в 7 дней':'Название · 3–20 символов',20)+sel('crest','Герб',['Корона','Мечи','Сердце','Звезда','Щит','Кубок'])+field('motto','Девиз',60)+field('desc','Описание',200)+field('lang','Язык',20)+field('min','Уровень от',3)+field('power','Сила от',10)+sel('kind','Доступ',['Открытая','Заявки','Закрытая']):''}${field('notice','Объявление',300)}<p id="guildError"></p><button class="btn btn-primary">${g?'Сохранить':'Основать · 50 000'}</button></form>`)
}
function edit35(form){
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
   if(!confirm('Списать 10 000 монет за переименование?'))return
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
