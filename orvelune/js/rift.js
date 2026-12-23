// Counters are per player, independent of guild membership and the regular pack pool.
const riftLimit=20
const riftTasks={
 arena:['Арена',3,10],tower:['Башня',1,20],
 first:['Рейд I',1,25],second:['Рейд II',1,25]
}
function restoreRift(src){
 const count=(n,max)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0
 const tasks={}
 for(const [key,[,limit]] of Object.entries(riftTasks))tasks[key]=count(src?.tasks?.[key],limit)
 return {day:count(src?.day,Math.floor(Date.now()/86400000)+7),tasks,
  shards:count(src?.shards,99),misses:count(src?.misses,riftLimit-1)}
}
function currentRift(){
 const r=state.rift
 if(utcDay()>r.day){
  r.day=utcDay()
  r.tasks=restoreRift().tasks
 }
 return r
}
function earnRift(key){
 const r=currentRift(),task=riftTasks[key]
 if(!task||r.tasks[key]>=task[1])return ''
 r.tasks[key]++
 r.shards+=task[2]
 const cost=PACKS.find(p=>p.id==='SP').shards
 if(r.shards>=cost){
  r.shards-=cost
  state.packInventory.SP++
  return 'Разлом миров · +1 пак SP'
 }
 return 'Осколки разлома +'+task[2]+' · '+r.shards+'/'+cost
}
function drawPackCard(pack){
 const special=pack.id==='SP'
 const rank=special&&state.rift.misses===riftLimit-1?'SP':rollRank(pack.weights)
 if(special)state.rift.misses=rank==='SP'?0:state.rift.misses+1
 let pool=CARDS_DB.filter(c=>c.rank===rank)
 if(rank==='SP'){
  const missing=pool.filter(c=>!state.owned[c.id])
  if(missing.length)pool=missing
 }
 return pool[Math.floor(Math.random()*pool.length)]
}
function riftDetails(){
 const r=currentRift(),box=byId('riftBox')
 box.innerHTML=`<h2 id="riftTitle">Разлом миров</h2>
 <p>Осколки разлома · ${r.shards} / 100</p><progress value="${r.shards}" max="100"></progress>
 <p>За каждые 100 осколков ты автоматически получаешь один пак SP.</p>
 ${Object.entries(riftTasks).map(([key,[name,limit,amount]])=>`<div><b>${name}</b><span>${r.tasks[key]} / ${limit}</span><strong>+${amount}</strong></div>`).join('')}
 <p>Осколки начисляются за каждый завершённый бой в пределах лимита. Победа не обязательна. Сдача не засчитывается. Лимиты обновляются в 00:00 UTC.</p>
 <h3>${r.misses===riftLimit-1?'Следующий пак даст SP':'До гарантии SP · '+(riftLimit-r.misses)}</h3>
 <p>Базовый шанс SP — 5%. Каждое выпадение SP обнуляет счётчик. Сначала выпадают недостающие карты SP, затем дубли. Оба облика входят в одну карту.</p>
 <button class="btn btn-primary" onclick="this.closest('dialog').close()">Понятно</button>`
 box.showModal()
}
