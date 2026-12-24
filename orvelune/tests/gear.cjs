// Run with node tests/gear.cjs from orvelune after building. DOM and pointer events are simulated.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
let db={},nodes={},broken='',fail=false
const elem=id=>nodes[id]??={id,style:{setProperty(){},getPropertyValue(){return ''},removeProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},querySelector:elem,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){},appendChild(){},insertAdjacentHTML(){},replaceChildren(){},append(){},getAttribute(){},add(){},remove(){},scrollTo(){},parentElement:{querySelector:elem},focus(){},showModal(){this.open=true},close(){this.open=false},value:'',scrollTop:0}
const o={document:{baseURI:'https://test.invalid/orvelune/',body:elem('body'),documentElement:elem('html'),getElementById:elem,querySelector:elem,querySelectorAll:()=>[],createElement:elem,addEventListener(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>{if(fail)throw Error('quota');db[k]=v}},history:{pushState(){},back(){}},innerHeight:844,innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false}),scrollTo(){},setInterval(){},clearInterval(){},requestAnimationFrame:fn=>fn(),setTimeout(fn,delay){if(delay===2450||delay===2850||delay===1020||delay===3550)fn()},clearTimeout(){},navigator:{},performance,URL,console,assert,location:{reload(){}},Image:class{set src(s){if(s===broken||!fs.existsSync(s.split('?')[0]))this.onerror();else this.onload()}},setBroken:v=>broken=v,fail:v=>fail=v}
o.window=o
Object.assign(o,{URLSearchParams,structuredClone})
vm.createContext(o)
vm.runInContext(fs.readFileSync('js/game.min.js','utf8'),o,{filename:'bundle.js'})
vm.runInContext(`(async()=>{
gameQuestionBox=async()=>true
{
assert.equal(kitBy.size,68)
for(const m of kitItems)assert.equal(kitGroup(m).length,3)
const heroes=['ur2','a2','f1']
state.level=10;state.coins=4e6;state.squadOrder=heroes.slice()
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
kgTarget='guard1';kitStore('')
let serial=kgOffer
await kgBuy('gift',serial,utcDay());await kgBuy('gift',serial,utcDay());assert.equal(state.kit.marks,1005)
const before=kitBook(kitBy.get(kgTarget)).duplicates
kitStore('');await kgBuy('chest',kgOffer,utcDay(),3)
assert.equal(state.kit.marks,861)
assert(kitBook(kitBy.get(kgTarget)).duplicates>before)
assert.equal(kitReward('arena'),5);assert.equal(kitReward('arena'),0)
for(let i=1;i<=30;i++)kitReward('tower',i)
assert.equal(kitDay().tower,30)
state.kit.preferred='ur2'
for(const m of kitAll)kitDetail(kitKey(m),'ur2')
for(const c of CARDS_DB)fittingRoom(c.id)
for(const set of kitSets){
 {
  const slots=[null,...[1,2,3,4].map(i=>set[0]+i+':0'),null]
  const a={arm:kitStats(heroBy('ur2'),1e5,slots),hp:300,maxHp:1000,base:1e5},d={hp:1e6,maxHp:1e6,isBoss:true}
  kitStart([a])
  for(let i=1;i<=10;i++){
   kitBegin(a,i);const hit=armedHit(a,d,100,i%2===0,[a],false,true)
   kitTake(a,armedHit(d,a,10,false,[d]))
   assert(Number.isFinite(hit)&&Number.isFinite(a.hp)&&a.hp<=1000)
  }
 }
}
const p={arm:{id:'w4_valkyrie',e:1,fx:{phoenix:2}},hp:100,maxHp:100,base:100}
for(const left of [1,15,0]){kitTake(p,armedHit({hp:1},p,500,false,[]));assert.equal(p.hp,left)}
GuildService.enter(2);raidPick();raidRun()
assert.equal(order().attempts,1);assert.equal(kitDay().raid,5)
assert(order().last.damage>0)
console.log('rewards, chest guarantee, 12 armor sets, revival, raid OK')
}
{
const p=state.kit.pity['4-1']
p.target='time1';p.miss=2
kitStore('');const prevD=kitBook(kitBy.get('dragon1')).duplicates;await kgBuy('direct',kgOffer,utcDay(),1,'dragon1');assert.equal(kitBook(kitBy.get('dragon1')).duplicates,prevD+1);assert.equal(p.miss,2);assert.equal(p.target,'time1')
await kgChange(kitBy.get('guard1'),false)
assert.equal(kgTarget,'time1')
kitStore('');await kgBuy('chest',kgOffer,utcDay())
assert.equal(p.miss,0)
await kgChange(kitBy.get('dragon1'),true)
kitStore('');await kgBuy('chest',kgOffer,utcDay())
assert.equal(p.target,'dragon1')
let seed=314159
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
Math.random=rng
const f={hp:1,maxHp:1000,arm:{fx:{grove:2}}}
kitWard(f,900);assert.equal(f.ward,450)
kitHeal(f,500,1);kitHeal(f,500,1);assert.equal(f.hp,151)
kitHeal(f,500,2);assert.equal(f.hp,301)
function fighter(rank,set,level,stars){
 const c=CARDS_DB.find(c=>c.rank===rank),base=baseCardPower(c,level)
 const slots=set?['w4_astral',set+1,set+2,set+3,set+4].map(id=>id+':0').concat(null):Array(6).fill(null)
 for(const key of slots)if(key)kitCopy(key).stars=stars
 const arm=kitStats(c,base,slots),hp=Math.round(arm.power*4.4)
 return {base,arm,hp,maxHp:hp,atk:Math.round(arm.power*.72),ult:0}
}
for(const [lo,hi] of [['A','S'],['A','SS'],['SSS','UR'],['S','S']])for(const [level,stars,set,entry] of [[999,5,'guard',true],[1,1,null],[999,3,'guard'],[999,5,'guard'],[999,5,'dragon'],[999,5,'time']]){
 const L=fighter(lo,set,level,stars),H=fighter(hi,set&&!entry?'guard':null,entry?1:level,stars)
 for(const [a,b] of [['fire','water'],['fire','fire'],['water','fire']]){
  let wins=0,dmg=0,rounds=0,survival=0,squares=0
  for(let n=0;n<1000;n++){
   const x={...L,element:a},y={...H,element:b}
   kitStart([x]);kitStart([y])
   for(let r=1;r<=100;r++){
    for(const z of (n%2?[x,y]:[y,x])){
     const d=z===x?y:x
     kitBegin(z,r)
     const ult=z.ult>=100,crit=rng()<kitCrit(z,[z],r)
     const raw=z.atk*(.9+rng()*.2)*getElementMult(z.element,d.element)*(ult?1.75:1)
     z.ult=ult?0:Math.min(100,z.ult+34+[0,6,16][kitFx(z).time||0])
     const hit=armedHit(z,d,raw,crit,[z],ult)
     if(z===x)dmg+=Math.min(hit,d.hp)
     kitTake(d,hit)
     if(!d.hp)break
    }
    if(!x.hp||!y.hp){wins+=+(x.hp>0);survival+=x.hp/x.maxHp;rounds+=r;squares+=r*r;break}
    assert(r<100)
   }
  }
  console.log(lo,hi+(entry?'(1)':''),level,stars,set,a,b,wins,Math.round(dmg/1000),rounds/1000,Math.sqrt(Math.max(0,squares/1000-(rounds/1000)**2)).toFixed(2),(survival/1000).toFixed(3))
 }
}
}
})()`,o).catch(e=>{console.error(e);process.exitCode=1})
