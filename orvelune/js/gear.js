// Equipment catalogue. Atlas columns are sets, rows are armour slots.
const kitSlots=['Оружие','Шлем','Доспехи','Перчатки','Сапоги']
const kitSets=[["guard", "Ночная стража", 4, "−4% входящего", "−7% входящего, при первом падении ниже 35% HP щит 6% после обмена"], ["grove", "Сердце природы", 1, "Перед ходом лечение 1,5% HP", "Перед ходом 3% HP, избыток в щит до 3% HP за ход"], ["rage", "Гнев небес", 1, "+0,08 к крит. множителю", "+0,14 и +12 п.п. шанса после двух некритов до следующего крита"], ["blood", "Кровавая луна", 2, "Вампиризм 5%", "Вампиризм 10%, после пятого удара лечение себе 5% HP один раз"], ["frost", "Вечная мерзлота", 2, "Цели −5% урона на следующий раунд", "−9%, после критического попадания −13% вместо −9%"], ["barrier", "Астральный барьер", 2, "Стартовый щит 6% HP", "Стартовый щит 11%, ещё 5% перед 4-м раундом"], ["phoenix", "Ярость Феникса", 3, "Получаемое лечение +8%", "Получаемое лечение +12%, одно воскрешение с 12% HP"], ["dawn", "Благословение солнца", 3, "Другим союзникам +3 п.п. крита", "Другим +5 п.п., первый крит владельца лечит их на 3% HP"], ["abyss", "Владыка бездны", 3, "При HP <50% урон +7%", "При HP <50% урон +13%, при HP <25% вместо этого +21%"], ["time", "Хранитель времени", 4, "Первая ульта +20% урона", "Ульты в раундах 3, 7 и 11 вместо 4, 8 и 12, каждая +10%"], ["dragon", "Наследие дракона", 4, "По рейдовому боссу +6%", "По рейдовому боссу +10%, каждый третий удар по нему дополнительно +12%"], ["crown", "Королевская воля", 1, "Отряду +2% урона", "Отряду +4% урона и щит 3% HP в начале"]]
const kitItems=kitSets.flatMap(([set,title,rank],i)=>[1,2,3,4].map(slot=>({
 id:set+slot,name:kitSlots[slot]+' · '+title,slot,rank,set,atlas:Math.floor(i/3),tile:(slot-1)*3+i%3
})))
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
 // The sixth slot is reserved. Keep legacy inventory outside playable data.
 const retired=new Set('dew ember stone fang eye feather tide comet ash eternity wyrm moon'.split(' '))
 const archive=old?.retiredSlot||{items:{},pity:{},saved:{}}
 for(const [id,item] of Object.entries(old?.items||{}))if(retired.has(id))archive.items[id]=item
 if(Object.keys(archive.items).length)k.retiredSlot=archive
 const occupied=new Set()
 for(const m of kitAll){
  const raw=(m.slot?old?.items:p.weapons)?.[m.id]||{}
  const item=m.slot?{owned:!!raw.owned,duplicates:valid(raw.duplicates)}:s.weapons[m.id]
  if(m.slot)k.items[m.id]=item
  const read=x=>{
   const id=x.equippedBy,key=id+':'+(m.slot||0),ok=id&&heroBy(id)&&s.owned[id]>0&&!occupied.has(key)
   if(ok)occupied.add(key)
   else if(id)k.repaired=true
   return {paid:valid(x.paid),stars:Math.max(1,valid(x.stars,5)),equippedBy:ok?id:null}
  }
  if(raw.extra&&(!Array.isArray(raw.extra)||raw.extra.length>2||raw.extra.length&&!item.owned))throw Error('Ошибка копий')
  Object.assign(item,read(item.owned?raw:{}),{extra:(raw.extra||[]).map(read)})
 }
 const d=old?.daily
 if(d)k.daily={day:valid(d.day),gift:!!d.gift,shop:!!d.shop,tower:valid(d.tower,30),raid:valid(d.raid,10),arena:valid(d.arena,5),exchange:valid(d.exchange,10)}
 for(const [key,x] of Object.entries(old?.pity||{})){
  if(/^[1-4]-5$/.test(key)&&retired.has(x.target)){archive.pity[key]=x;k.retiredSlot=archive;continue}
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
   if(Array.isArray(slots)&&slots.length===6&&typeof slots[5]==='string'&&retired.has(slots[5].split(':')[0])){
    archive.saved[key+'/'+hero]=slots[5];k.retiredSlot=archive
    slots=[...slots.slice(0,5),null]
   }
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
function armorPct(m,stars){return 2+(m.rank+stars-2)*.5}
function gearStats(c,b,parts){
 let fx={},counts={},hp=0,attack=0,crit=0,id=''
 for(let [m,s] of parts){
  if(!m.slot){
   id=m.id;attack+=m.rank+2+s+(m.element===c.element?2:0)
   if(id==='w3_fire')crit+=8
   if(id==='w4_eclipse')crit+=10
  }else{
   const v=armorPct(m,s)
   if(m.slot<=2)hp+=v
   if(m.slot===3)attack+=v
   if(m.slot===4)crit+=v
   counts[m.set]=(counts[m.set]||0)+1
  }
 }
 for(const [k,n] of Object.entries(counts))if(n>=2)fx[k]=n===4?2:1
 const hpScale=(1+hp/100)*(RANKS[c.rank].hpFactor||1),critMult=1.5+[0,.08,.14][fx.rage||0]
 const power=Math.round(b*Math.sqrt((1+attack/100)*hpScale*(1+(.1+crit/100)*(critMult-1))/1.05))
 return {id,power,fx,hpScale,atkScale:1+attack/100,crit:crit/100,critMult,def:hp}
}
function kitStats(c,b=baseCardPower(c),slots=kitLoad(c.id),up=null){
 return gearStats(c,b,slots.filter(Boolean).map(k=>[kitModel(k),kitCopy(k).stars+(up===k?1:0)]))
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
