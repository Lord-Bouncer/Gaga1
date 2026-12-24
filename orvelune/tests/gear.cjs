// Run with node tests/gear.cjs from orvelune after building. DOM and pointer events are simulated.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
let db={},nodes={},broken='',fail=false
const elem=id=>nodes[id]??={id,style:{setProperty(){},getPropertyValue(){return ''},removeProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},querySelector:elem,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){},appendChild(){},insertAdjacentHTML(){},replaceChildren(){},append(){},getAttribute(){},add(){},remove(){},scrollTo(){},parentElement:{querySelector:elem},focus(){},showModal(){this.open=true},close(){this.open=false},value:'',scrollTop:0}
const o={document:{baseURI:'https://test.invalid/orvelune/',body:elem('body'),documentElement:elem('html'),getElementById:elem,querySelector:elem,querySelectorAll:()=>[],createElement:elem,addEventListener(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>{if(fail)throw Error('quota');db[k]=v}},history:{pushState(){},back(){}},innerHeight:844,innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false}),scrollTo(){},setInterval(){},clearInterval(){},requestAnimationFrame:fn=>fn(),setTimeout(fn,delay){if(delay===2450||delay===2850||delay===1020||delay===3550)fn()},clearTimeout(){},navigator:{},performance,URL,console,assert,location:{reload(){}},Image:class{set src(s){if(s===broken||!fs.existsSync(s.split('?')[0]))this.onerror();else this.onload()}},setBroken:v=>broken=v,fail:v=>fail=v}
o.URLSearchParams=URLSearchParams;o.structuredClone=structuredClone
o.window=o
vm.createContext(o)
vm.runInContext(fs.readFileSync('js/game.min.js','utf8'),o,{filename:'bundle.js'})
vm.runInContext(`(async()=>{
gameQuestionBox=async()=>true
{
assert.equal(kitBy.size,68)
for(const m of kitItems)assert.equal(kitItems.filter(x=>x.rank===m.rank&&x.slot===m.slot).length,3)
const heroes=['ur2','a2','f1']
state.kit.marks=1000;state.level=10;state.coins=4e6;state.squadOrder=heroes.slice()
for(const c of CARDS_DB)state.owned[c.id]=1
const old=JSON.parse(JSON.stringify(state))
delete old.kit
old.weapons.w4_astral={owned:true,stars:5,duplicates:9,shards:33,equippedBy:'ur2',bought:7}
initArms(old)
assert.equal(kitCopy('w4_astral:0',old).stars,5)
assert.equal(old.weapons.w4_astral.shards,33)
for(const m of kitAll){kitGrant(m);kitBook(m).duplicates=40}
for(const key of ['w4_astral:0','guard1:0']){
 await kgSpend('copy',key,'ur2',false)
 await kgSpend('raise',key,'ur2',false)
 assert.equal(kitCopy(key).stars,2)
 assert.equal(kitCopy(key.slice(0,-1)+'1').stars,1)
}
const plan=kitRows(heroes)
plan[0].slots=['w4_astral:0','guard1:0','guard2:0','guard3:0','guard4:0',null]
plan[1].slots=['w4_astral:1','guard1:1','blood2:0','blood3:0','rage4:0',null]
assert(await kitApply(plan,true))
assert.equal(kitStats(heroBy('ur2')).fx.guard,2)
assert.equal(kitStats(heroBy('a2')).fx.blood,1)
const invalid=JSON.parse(JSON.stringify(plan));invalid[1].slots[0]='w4_astral:0'
assert.equal(await kitApply(invalid,true),false)
const swap=plan.map((x,i)=>({hero:heroes[(i+1)%3],slots:x.slots}))
assert(await kitApply(swap,true))
assert.equal(kitCopy('guard1:0').equippedBy,'a2')
const snapshot=JSON.stringify(state.kit)
fail(true);assert.equal(await kitApply(plan,true),false);fail(false)
assert.equal(snapshot,JSON.stringify(state.kit))
state.kit.saved['team/0']=swap
let reload=JSON.parse(JSON.stringify(state));initArms(reload)
assert.equal(kitCopy('w4_astral:1',reload).equippedBy,'f1')
assert.equal(reload.kit.saved['team/0'][0].slots[1],'guard1:0')
const prior=JSON.parse(JSON.stringify(reload))
prior.kit.items.moon={owned:true,stars:5,duplicates:3,equippedBy:'ur2'}
prior.kit.saved['team/0'][0].slots[5]='moon:0'
prior.kit.pity['4-5']={target:'moon',miss:2}
for(let n=0;n<2;n++){
 initArms(prior)
 assert.equal(prior.kit.saved['team/0'][0].slots[5],null)
 assert.equal(prior.kit.saved['team/0'][0].slots[1],'guard1:0')
 assert.equal(prior.kit.pity['4-5'],undefined)
 assert.equal(prior.kit.items.moon,undefined)
 assert.equal(prior.kit.retiredSlot.items.moon.stars,5)
 assert.equal(prior.kit.retiredSlot.pity['4-5'].miss,2)
 assert.equal(prior.kit.retiredSlot.saved['team/0/'+prior.kit.saved['team/0'][0].hero],'moon:0')
}
for(const m of kitAll)kitBook(m).stars=5
for(const c of CARDS_DB)for(let l=1;l<=RANKS[c.rank].maxLvl;l++){
 const b=baseCardPower(c,l)
 for(const w of arsenal){
 const slots=plan[0].slots.slice();slots[0]=kitKey(w)
 const p=kitStats(c,b,slots).power
 assert(5*(p-b)<=2*p)
 }
}
for(let n=0;n<13**4;n++){
 const slots=[null],counts={}
 for(let j=0;j<4;j++){
  const i=Math.floor(n/(13**j))%13
  if(i)counts[kitSets[i-1][0]]=(counts[kitSets[i-1][0]]||0)+1
  slots.push(i?kitSets[i-1][0]+(j+1)+':0':null)
 }
 assert.deepEqual(kitCounts(slots),counts)
}
console.log('catalogue, migration, independent copies, transfer, 28561 combinations, cap OK')
state.kit.marks=1000
const limit=kitBy.get('guard1')
forgeItem(limit.id);forgeItem(limit.id)
assert.equal(state.kit.marks,928)
assert.equal(kitCopies(limit).length,3)
assert.equal(kitCopies(limit).at(-1).paid,72)
const f={hp:1,maxHp:1000,ward:0,fx:{}}
kitWard(f,900);assert.equal(f.ward,250)
heal03(f,500,1);heal03(f,500,1);assert.equal(f.hp,151)
heal03(f,500,2);assert.equal(f.hp,301)
const hero=heroBy('ur2')
let cases=0
for(const w of arsenal)for(const [set] of kitSets)for(const stars of [1,5]){
 const items=[w,...kitItems.filter(m=>m.set===set)].map(m=>[m,stars])
 const a=fighter03(hero,50,items)
 assert.equal(a.fx[set],2)
 const boss=enemy03({isBoss:true,maxHp:1e9,atk:90,element:'fire'})
 const b={mySquad:[a],enemySquad:[boss],cfg:{},raid:{type:cases%5,P:160}}
 setupTeam03([a])
 for(b.round=1;b.round<=10&&a.hp;b.round++){
  const hits=runRound03(b,()=>b.round%2)
  assert(hits.every(x=>Number.isFinite(x.amount)&&x.amount>=0))
  assert(a.hp>=0&&a.hp<=a.maxHp)
  assert(a.ward>=0&&a.ward<=Math.round(.25*a.maxHp))
 }
 assert(boss.hp<1e9);cases++
}
assert.equal(cases,480)
const vals=fighter03(hero,1,[[armBy('w4_valkyrie'),1],...[1,2,3,4].map(i=>[kitBy.get('phoenix'+i),1])])
setupTeam03([vals])
const b={mySquad:[vals],enemySquad:[enemy03({isBoss:true,maxHp:1e9,atk:1e6,element:'fire'})],cfg:{},raid:{type:0,P:115},potion:'revive'}
for(b.round=1;b.round<=2;b.round++){runRound03(b);assert.equal(vals.hp,2-b.round)}
assert(!b.used)
console.log('forge cap, 480 combat builds, shared rescue limit OK')
}
})()`,o).catch(e=>{console.error(e);process.exitCode=1})
