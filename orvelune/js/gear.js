// Equipment catalogue. Atlas columns are sets, rows are armour slots.
const kitSlots=['Оружие','Шлем','Доспехи','Перчатки','Сапоги','Амулет']
const kitSets=[
 ['guard','Ночная стража',4,'Защита +5%','Защита +10%, щит 8% при 35% здоровья'],
 ['grove','Сердце природы',1,'Лечение 2% перед ходом','Лечение 4%, излишек идёт в щит до 4%'],
 ['rage','Гнев небес',1,'Критический множитель +0,08','Множитель +0,16, после двух обычных ударов шанс крита +15 п.п.'],
 ['blood','Кровавая луна',2,'Вампиризм 5%','Вампиризм 12%, лечение 6% за первое убийство или пятое попадание в рейде'],
 ['frost','Вечная мерзлота',2,'Следующий удар врага слабее на 5%','Ослабление 10%, при крите 15%'],
 ['barrier','Астральный барьер',2,'Щит 6% в начале боя','Щит 12% в начале и ещё 5% перед четвёртым ходом'],
 ['phoenix','Ярость Феникса',3,'Входящее лечение +8%','Лечение +12%, одно воскрешение с 15% здоровья'],
 ['dawn','Благословение солнца',3,'Крит союзников +3 п.п.','Крит союзников +5 п.п., первый крит лечит их на 3%'],
 ['abyss','Владыка бездны',3,'Урон +6% при здоровье ниже 50%','Урон +12% ниже 50% здоровья, +18% ниже 25%'],
 ['time','Хранитель времени',4,'Заряд +6, в рейде каждый третий удар +12%','Заряд +16, первая ульта +8%. В рейде каждый третий удар +24%, первый такой +32%'],
 ['dragon','Наследие дракона',4,'По боссам +8%','По боссам +16%, каждый третий удар +24%'],
 ['crown','Королевская воля',1,'Урон отряда +3%','Урон отряда +5%, общий стартовый щит 4%']
]
const kitCharms=[
 ['dew','Лунная капля','Однократное лечение при здоровье ниже 70%',5],
 ['ember','Искра зари','Урон первого удара',8],['stone','Сердце утёса','Стартовый щит',5],
 ['fang','Алый клык','Вампиризм',3],['eye','Око ночи','Шанс крита',3],['feather','Перо рассвета','Получаемое лечение',8],
 ['tide','Печать прилива','Снижение первого удара',12],['comet','Осколок кометы','Бонус к множителю крита',8],
 ['ash','Пепел звёзд','Щит при здоровье ниже 30%',8],['eternity','Око вечности','Урон каждого четвёртого удара',20],
 ['wyrm','Зуб дракона','Урон по боссам',8],['moon','Слеза Селены','Лечение перед ходом',2]
]
const kitItems=kitSets.flatMap(([set,title,rank],i)=>[1,2,3,4].map(slot=>({
 id:set+slot,name:kitSlots[slot]+' · '+title,slot,rank,set,atlas:Math.floor(i/3),tile:(slot-1)*3+i%3
}))).concat(kitCharms.map(([id,name,effect,value],i)=>({id,name,effect,value,slot:5,rank:1+Math.floor(i/3),atlas:4,tile:i})))
const kitAll=[...arsenal,...kitItems],kitBy=new Map(kitAll.map(m=>[m.id,m]))
const kitNames=['Арена','Башня','Рейд','Своя']
const kitModel=key=>kitBy.get(key?.split(':')[0])
const kitKey=(m,i=0)=>m.id+':'+i
const kitBook=(m,s=state)=>m.slot?s.kit.items[m.id]:s.weapons[m.id]
const kitCopies=(m,s=state)=>{const a=kitBook(m,s);return a?.owned?[a,...(a.extra||[])]:[]}
function kitCopy(key,s=state){
 const m=kitModel(key)
 return m&&kitCopies(m,s)[key.split(':')[1]]
}
function restoreKit(s,p){
 const old=p.kit
 if(old&&old.version!==1)throw Error('Неизвестная версия снаряжения')
 const valid=(n,max=Number.MAX_SAFE_INTEGER)=>{
  if(n==null)return 0
  if(!Number.isSafeInteger(n)||n<0||n>max)throw Error('Ошибка данных снаряжения')
  return n
 }
 const k={version:1,items:{},marks:valid(old?.marks),preferred:heroBy(old?.preferred)?.id||null,
 starter:old?.starter===true,pity:{},saved:{},daily:{},revision:valid(old?.revision)}
 const occupied=new Set()
 for(const m of kitAll){
  const raw=(m.slot?old?.items:p.weapons)?.[m.id]||{}
  const item=m.slot?{owned:!!raw.owned,duplicates:valid(raw.duplicates)}:s.weapons[m.id]
  if(m.slot)k.items[m.id]=item
  const read=x=>{
   const id=x.equippedBy,key=id+':'+(m.slot||0),ok=id&&heroBy(id)&&s.owned[id]>0&&!occupied.has(key)
   if(ok)occupied.add(key)
   else if(id)k.repaired=true
   return {stars:Math.max(1,valid(x.stars,5)),equippedBy:ok?id:null}
  }
  if(raw.extra&&(!Array.isArray(raw.extra)||raw.extra.length>2||raw.extra.length&&!item.owned))throw Error('Ошибка копий')
  Object.assign(item,read(item.owned?raw:{}),{extra:(raw.extra||[]).map(read)})
 }
 const d=old?.daily
 if(d)k.daily={day:valid(d.day),gift:!!d.gift,shop:!!d.shop,tower:valid(d.tower,30),raid:valid(d.raid,10),arena:valid(d.arena,5),exchange:valid(d.exchange,10)}
 for(const [key,x] of Object.entries(old?.pity||{})){
  const m=kitBy.get(x.target)
  if(!m?.slot||key!==m.rank+'-'+m.slot)throw Error('Ошибка гарантии')
  k.pity[key]={target:x.target,miss:valid(x.miss,2)}
 }
 const validHero=id=>!!heroBy(id)||id==='c4'
 for(const [key,rows] of Object.entries(old?.saved||{})){
  const [id,idx]=key.split('/')
  if((id!=='team'&&!validHero(id))||!/^([0-3])$/.test(idx)||key!==id+'/'+idx||
   !Array.isArray(rows)||!rows.length||rows.length>(id==='team'?3:1))throw Error('Ошибка сборки')
  k.saved[key]=rows.map(({hero,slots})=>{
   if(!validHero(hero)||(id!=='team'&&hero!==id)||!Array.isArray(slots)||slots.length!==6||
    slots.some((v,i)=>v!==null&&(typeof v!=='string'||!/^\w+:[012]$/.test(v)||!kitModel(v)||(kitModel(v).slot||0)!==i)))throw Error('Ошибка слотов')
   return {hero,slots}
  })
 }
 s.kit=k
}
function kitLoad(id){
 const slots=Array(6).fill(null)
 for(const m of kitAll){
  const first=kitBook(m)
  if(!first?.owned)continue
  if(first.equippedBy===id)slots[m.slot||0]=kitKey(m)
  else if(first.extra?.length){
   const i=first.extra.findIndex(a=>a.equippedBy===id)
   if(i>=0)slots[m.slot||0]=kitKey(m,i+1)
  }
 }
 return slots
}
function kitCounts(slots){
 const n={}
 for(const key of slots){const set=kitModel(key)?.set;if(set)n[set]=(n[set]||0)+1}
 return n
}
const kitFactor=n=>[.6,.8,1,1.25,1.5][n-1]
const charmRate=(m,n)=>m.value*[1,1.1,1.2,1.35,1.5][n-1]/100
function kitStats(c,b=baseCardPower(c),slots=kitLoad(c.id),up=null){
 const star=key=>kitCopy(key).stars+(up===key?1:0)
 const w=kitModel(slots[0]),stats=armStats(c,w,b,w?star(slots[0]):1)
 const sets=kitCounts(slots),fx={}
 for(const [key,n] of Object.entries(sets))if(n>=2)fx[key]=n===4?2:1
 let bonus=stats.raw||0,def=stats.def
 for(const key of slots.slice(1)){
  if(!key)continue
  const m=kitModel(key),n=star(key),scale=kitFactor(n)*m.rank
  bonus+=b*scale/100
  if(m.slot===1||m.slot===2)def+=b*scale/200
  if(m.slot===5)fx[m.id]=charmRate(m,n)
 }
 return {...stats,fx,power:b+Math.min(Math.floor(2*b/3),Math.round(bonus+1e-8)),crit:Math.min(.45,stats.crit+(fx.eye||0)),def:Math.round(def*(1+.05*(fx.guard||0)))}
}
function kitDay(){
 const k=state.kit,day=utcDay()
 if(k.daily.day!==day)k.daily={day,gift:false,shop:false,tower:0,raid:0,arena:0,exchange:0}
 return k.daily
}
function kitReward(mode,floor=0){
 const d=kitDay(),n=Math.min(({tower:30,raid:10,arena:5})[mode]-d[mode],mode==='tower'?(floor%10===0?12:floor%5===0?6:3):5)
 d[mode]+=n;state.kit.marks+=n
 return n
}
function kitGrant(m){
 const a=kitBook(m)
 if(a.owned)a.duplicates++
 else a.owned=true
}
function kitTransaction(work){
 if(isBusy||battle&&!battle.finished)return false
 const before=JSON.stringify([state.kit,state.weapons,state.coins,state.squadOrder,state.order?.raidTeam])
 try{
  if(work()===false)throw Error('Условия изменились')
  if(!saveState())throw Error('Изменения не сохранены')
 }catch(e){
  let raid
  ;[state.kit,state.weapons,state.coins,state.squadOrder,raid]=JSON.parse(before)
  if(state.order)state.order.raidTeam=raid
  showToast(e.message);return false
 }
 renderActiveView()
 if(byId('cardModal').classList.contains('open')&&state.kit.preferred)openCardModal(state.kit.preferred)
 haptic('success')
 return true
}
function kitRows(ids){return ids.map(hero=>({hero,slots:kitLoad(hero)}))}
async function kitApply(rows,team=false){
 const ids=new Set(),keys=new Set(),notes=[]
 for(const {hero,slots} of rows){
  if(!heroBy(hero)||!state.owned[hero]||ids.has(hero)||slots.length!==6)return false
  ids.add(hero)
  for(const [i,key] of slots.entries()){
   if(!key)continue
   const x=kitCopy(key),m=kitModel(key)
   if(!x||keys.has(key)||(m.slot||0)!==i)return false
   keys.add(key)
  }
 }
 const plan=kitRows(Array.from(new Set([...ids,...Array.from(keys,key=>kitCopy(key).equippedBy).filter(Boolean)])))
 for(const {hero,slots} of plan){
  const next=rows.find(x=>x.hero===hero)?.slots||slots.map(k=>keys.has(k)?null:k)
  const c=heroBy(hero)
  if(slots.some((k,i)=>k!==next[i]))notes.push(c.name+' · '+formatNum(kitStats(c).power)+' → '+formatNum(kitStats(c,baseCardPower(c),next).power)+'\n'+kitSummary(slots)+' → '+kitSummary(next)+'\n'+slots.map((k,i)=>k!==next[i]?kitSlots[i]+' → '+(next[i]?kitModel(next[i]).name+' '+kitCopy(next[i]).stars+'★':'снять'):'').filter(Boolean).join('\n'))
 }
 if((notes.length||team)&&!await gameQuestionBox('Применить бесплатно?\n'+notes.join('\n')+(team?'\nСостав: '+[...ids].map(id=>heroBy(id).name).join(', '):'')))return null
 return kitTransaction(()=>{
  for(const m of kitAll)kitCopies(m).forEach(a=>{if(ids.has(a.equippedBy))a.equippedBy=null})
  for(const row of rows)for(const key of row.slots)if(key)kitCopy(key).equippedBy=row.hero
  if(team){state.squadOrder=[...ids];if(ids.size===3)state.order.raidTeam=[...ids]}
 })
}
