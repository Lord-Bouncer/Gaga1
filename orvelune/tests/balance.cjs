// Run node tests/balance.cjs after building. Set FULL=1 for the mirrored match sample.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
let db={},nodes={},broken='',fail=false
const elem=id=>nodes[id]??={id,style:{setProperty(){},getPropertyValue(){return ''},removeProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},querySelector:elem,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){},appendChild(){},insertAdjacentHTML(){},replaceChildren(){},append(){},getAttribute(){},add(){},remove(){},scrollTo(){},parentElement:{querySelector:elem},focus(){},showModal(){this.open=true},close(){this.open=false},value:'',scrollTop:0}
const o={document:{baseURI:'https://test.invalid/orvelune/',body:elem('body'),documentElement:elem('html'),getElementById:elem,querySelector:elem,querySelectorAll:()=>[],createElement:elem,addEventListener(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>{if(fail)throw Error('quota');db[k]=v}},history:{pushState(){},back(){}},innerHeight:844,innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false}),scrollTo(){},setInterval(){},clearInterval(){},requestAnimationFrame:fn=>fn(),setTimeout(fn,delay){if(delay===2450||delay===2850||delay===1020||delay===3550)fn()},clearTimeout(){},navigator:{},performance,URL,console,assert,location:{reload(){}},Image:class{set src(s){if(s===broken||!fs.existsSync(s.split('?')[0]))this.onerror();else this.onload()}},setBroken:v=>broken=v,fail:v=>fail=v}
o.URLSearchParams=URLSearchParams;o.structuredClone=structuredClone
o.full=process.env.FULL==="1";o.window=o
vm.createContext(o)
vm.runInContext(fs.readFileSync('js/game.min.js','utf8'),o,{filename:'bundle.js'})
vm.runInContext(`(async()=>{
gameQuestionBox=async()=>true
assert.equal(state.coins,3600)
assert.equal(state.packInventory.F,1)
assert.equal(progress().points,3)
const costs=Array.from({length:99},(_,i)=>getCardUpgradeCost(heroBy('f1'),i+1))
assert.equal(costs.reduce((n,x)=>n+x.training,0),1900)
assert.equal(costs.reduce((n,x)=>n+x.coinsNeeded,0),111600)
const reserve=structuredClone(state)
const clock=Date.now
const monday=utcDay()+7-(utcDay()+3)%7
let day=monday
Date.now=()=>86400000*day
for(;day<monday+7;day++){
 cycle()
 for(let n=0;n<9;n++)activity(n<4?'tower':'arena')
 for(let n=0;n<3;n++)activity('raid')
}
assert.equal(progress().train,490);assert.equal(progress().week.earned,490);assert.equal(progress().journal.length,24)
assert.equal(state.coins,3600+7*3600+4900)
assert.equal(state.kit.marks,140)
assert.equal(state.rift.shards,68)
assert.equal(state.packInventory.SP,1)
assert.equal(state.packInventory.D,1)
assert.equal(progress().vouchers.length,1)
progress().target='f4';deliverVoucher()
assert.equal(state.owned.f4,1)
assert.equal(progress().vouchers.length,0)
payTrail([12000,35,135]);assert.deepEqual(progress().queue,[560,9,15])
cycle();cycle()
assert.deepEqual(progress().queue,[0,0,0])
assert.deepEqual(progress().week.paid,[560,9,15])
if(typeof weekendAvailable03==='function'){
 state=structuredClone(reserve)
 day=monday+7;cycle();progress().week.reserveEnabled=true
 day+=5;cycle()
 assert.equal(progress().week.missed,3)
 for(const mode of ['tower','tower','tower','arena','arena','arena','raid','raid'])activity(mode)
 assert(weekendAvailable03());claimWeekend03();claimWeekend03();claimWeekend03()
 assert.equal(progress().week.recovered,2)
 assert.equal(progress().week.earned,108)
 day++;cycle()
 for(const mode of ['arena','arena','arena','arena','arena','arena','raid','raid'])activity(mode)
 assert(weekendAvailable03());claimWeekend03()
 assert.equal(progress().week.recovered,3)
 assert(!weekendAvailable03())
 assert.equal(progress().week.earned,192)
 console.log('Weekend experiment OK')
}
Date.now=clock
state=structuredClone(reserve)
const jumped=structuredClone(state)
jumped.tower={floor:10,maxFloor:9,coast:{floor:1,seed:42,trail:[1],attack:6,hp:72,ward:0}}
installBalance(jumped)
assert(!jumped.tower.coast)
assert.equal(jumped.tower.skippedCoast.hp,72)
installBalance(jumped)
if(typeof applyCheat==='function'){
 state.tower.coast={floor:1,seed:42,trail:[1],attack:6,hp:72,ward:0}
 applyCheat('towerBoss')
 assert.equal(state.tower.floor,10)
 assert.equal(state.tower.coast.trail.length,9)
 installBalance(loadState())
 applyCheat('towerBoss')
 assert.equal(state.tower.floor,20)
 assert(!state.tower.coast)
 installBalance(loadState())
 applyCheat('train5k')
 assert.equal(progress().train,5000)
 applyCheat('unlockAll')
 assert.equal(progress().points,CARDS_DB.length)
 state=structuredClone(reserve)
 assert(saveState())
 console.log('Boss jumps, reloading, training and codex controls OK')
}
const original=Math.random
Math.random=()=>0
const S=PACKS.find(x=>x.id==='S')
progress().focus.UR='ur4'
for(let n=0;n<11;n++)assert.notEqual(drawPackCard(S).rank,'UR')
assert.equal(drawPackCard(S).id,'ur4')
assert.equal(progress().ur,0)
progress().wish.D=['d1']
const p=pullGroup(S,'D')
assert.equal(p[0].chance,.5+.5/p.length)
assert(Math.abs(p.reduce((a,x)=>a+x.chance,0)-1)<1e-8)
for(const n of [200,300,500]){
 const len=CARDS_DB.length
 for(let k=len;k<n;k++)CARDS_DB.push({...heroBy('d1'),id:'hero_'+k})
 const pool=pullGroup(S,'D')
 assert.equal(pool.length,n-len+p.length)
 assert(Math.abs(pool.reduce((a,x)=>a+x.chance,0)-1)<1e-10)
 CARDS_DB.length=len
}
const legacy=defaultState()
legacy.owned={f1:2,ur1:1}
legacy.cardLevels={f1:10,ur1:100}
legacy.weapons={w3_water:{owned:true,shards:40,stars:5,equippedBy:'ur1'}}
legacy.packInventory.S=3
legacy.tower.coast={floor:1,seed:1,trail:[1,1],hp:60,ward:0,attack:6}
initArms(legacy);installBalance(legacy);installBalance(legacy)
assert.equal(legacy.cardLevels.f1,40)
assert.equal(legacy.cardLevels.ur1,100)
assert.equal(legacy.kit.marks,22)
assert.equal(legacy.weapons.w3_water.shards,0)
assert.equal(legacy.progress.oldPacks.S,3)
assert.equal(legacy.progress.version,3)
assert.throws(()=>installBalance({progress:{version:99}}))
state=structuredClone(reserve)
const run={floor:10,trail:Array(9).fill(1),hp:100,attack:0,ward:0,seed:1}
state.tower={floor:10,maxFloor:9,coast:run}
const end=coastEncounter(run,1,9,9)
assert.equal(end.squad[0].element,'water')
assert.equal(end.squad[0].maxHp,7986)
assert.equal(end.squad[0].atk,250)
assert.equal(completeTowerFloor(end).marks,6)
assert.equal(state.tower.floor,11)
assert.equal(state.tower.maxFloor,10)
assert(!coastReady(end))
const old=state.coins
fail(true);assert(!atomic03(()=>activity('arena')));fail(false)
assert.equal(state.coins,old)
assert.equal(progress().day.fights,0)
for(const lg of ARENA_LEAGUES)for(let k=0;k<4;k++){
 const opponents=PvPAdapter.getOpponents(k,lg)
 assert.equal(opponents.length,3)
 assert(opponents.some(x=>x.squad.every(y=>!['SP','UR'].includes(y.card.rank))))
 for(const x of opponents)for(const y of x.squad)assert(enemy03(y).hp>0)
}
console.log('Economy, migration, 200–500 IDs, pity, UTC, rollback, 10 → 11, 16 leagues OK')
let seed=173
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function build(c,l,r){
 const w=arsenal.find(x=>x.rank===r&&(x.element===c.element||r===4))
 const items=r?[w,...kitItems.filter(x=>x.rank===r&&x.set===kitSets.find(s=>s[2]===r)[0])]:[]
 return fighter03(c,l,items.map(x=>[x,r]))
}
for(let type=0;type<5;type++)for(const [i,P] of raidBase.entries())for(const r of [0,2,4]){
 const boss=enemy03({isBoss:true,maxHp:1e9,atk:.56*P,element:raidEls[type]})
 const team=['f1','f2','f3'].map(id=>build(heroBy(id),[10,25,40,60,80,100][i],r))
 setupTeam03(team)
 const b={mySquad:team,enemySquad:[boss],cfg:{},raid:{type,P}}
 for(b.round=1;b.round<=10&&alive03(team).length;b.round++)runRound03(b,rng)
 assert(boss.hp>0&&boss.hp<1e9)
}
console.log('90 raid scenarios OK')
Math.random=original
if(!full)return
const pick=()=>CARDS_DB[Math.floor(rng()*CARDS_DB.length)]
function sample(){const pool=new Set();while(pool.size<3)pool.add(pick());return [...pool]}
for(const [level,rank] of [[10,0],[50,2],[100,4]]){
 let draw=0,advantage=0
 const stats={}
 for(let n=0;n<10000;n++){
  const groups=[sample(),sample()]
  const rolls=Array.from({length:12},()=>groups.map(g=>g.map(()=>rng())))
  const result=rev=>{
   const [A,B]=(rev?[groups[1],groups[0]]:groups).map(g=>g.map(c=>build(c,level,rank)))
   setupTeam03(A);setupTeam03(B)
   const b={mySquad:A,enemySquad:B,cfg:{}}
   for(b.round=1;b.round<=12&&alive03(A).length&&alive03(B).length;b.round++){
    const [x,y]=rolls[b.round-1]
    let seq=rev?y.slice(0,alive03(A).length).concat(x):x.slice(0,alive03(A).length).concat(y)
    runRound03(b,()=>seq.shift())
   }
   const score=g=>g.reduce((n,x)=>n+frac03(x),0)
   const delta=score(A)-score(B)
   return Math.abs(delta)<1e-8?0:Math.sign(delta)
  }
  const a=result(false),b=result(true)
  advantage+=a+b
  if(!a)draw++
  for(const [i,group] of groups.entries())for(const c of group)for(const tag of [roleNames[c.combatRole],c.element]){
   const row=stats[tag]??=[0,0]
   row[0]+=(1+(i?-a:a))/2;row[1]++
  }
 }
 assert(Math.abs(advantage)<=200)
 console.log('Level',level,'side difference pp',advantage/200,'draws',draw,'of 10000',Object.fromEntries(Object.entries(stats).map(([k,[v,n]])=>[k,Math.round(v*1000/n)/10])))
}
})()`,o).catch(e=>{console.error(e);process.exitCode=1})
