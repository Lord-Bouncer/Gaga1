// Run with node tests/roster.cjs from orvelune after building. DOM and pointer events are simulated.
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
const legacy=JSON.parse(JSON.stringify(state))
Object.assign(legacy,{owned:{a4:2,f1:1,ur1:3},cardLevels:{a4:18,ur1:33},coins:12567,
 favorite:'a4',squadOrder:['f1','a4','ur1'],lobbyPins:['a4','ur1']})
legacy.order.raidTeam=['a4','ur1','f1']
legacy.kit.preferred='a4'
const row=hero=>({hero,slots:Array(6).fill(null)})
legacy.kit.saved={'a4/0':[row('a4')],'team/1':[row('a4'),row('ur1')],'team/3':[row('a4')],'f1/0':[row('f1')]}
Object.assign(legacy.kit.items.guard1,{owned:true,stars:4,equippedBy:'a4',extra:[{stars:3,equippedBy:'ur1'}]})
Object.assign(legacy.weapons.w1_fire,{owned:true,stars:5,duplicates:4,equippedBy:'f1',extra:[{stars:2,equippedBy:'a4'}]})
const raw=JSON.stringify(legacy)
localStorage.setItem(STORAGE_KEY,raw)
fail(true)
assert.throws(()=>loadState())
fail(false)
assert.equal(localStorage.getItem(STORAGE_KEY),raw)
state=loadState();initArms(state)
assert.equal(localStorage.getItem(STORAGE_KEY+'_beforeRoster'),raw)
const verify=()=>{
 assert(!JSON.stringify(state).includes('"a4"'))
 assert.equal(state.coins,12567)
 assert.equal(state.cardLevels.ur1,33)
 assert.deepEqual(state.squadOrder,['f1','ur1'])
 assert.deepEqual(state.lobbyPins,['ur1'])
 assert.deepEqual(state.order.raidTeam,['ur1','f1'])
 assert.deepEqual(state.kit.saved,{'team/1':[row('ur1')],'f1/0':[row('f1')]})
 assert.equal(kitCopy('guard1:0').stars,4)
 assert.equal(kitCopy('guard1:0').equippedBy,null)
 assert.equal(kitCopy('guard1:1').equippedBy,'ur1')
 assert.equal(kitCopy('w1_fire:1').equippedBy,null)
 assert.equal(kitCopy('w1_fire:0').equippedBy,'f1')
 assert.equal(kitCopy('w1_fire:0').duplicates,4)
}
verify();assert(saveState());state=loadState();initArms(state);verify()
state.coins=111
await importGame({size:raw.length,text:async()=>JSON.stringify({game:'ORVELUNE',state:legacy})})
verify()
assert.equal(retireCards(state),false)
const saved=localStorage.getItem(STORAGE_KEY)
localStorage.setItem(STORAGE_KEY,saved+' ')
assert.equal(saveState(),false)
assert.equal(localStorage.getItem(STORAGE_KEY),saved+' ')
localStorage.setItem(STORAGE_KEY,saved)
const originalPower=getCardPower
let calls=0
getCardPower=c=>{calls++;return originalPower(c)}
const sortBy=powerLookup()
const expected=CARDS_DB.slice().sort((a,b)=>originalPower(b)-originalPower(a))
assert.deepEqual(CARDS_DB.slice().sort((a,b)=>sortBy(b)-sortBy(a)),expected)
assert.equal(calls,CARDS_DB.length)
getCardPower=originalPower
console.log('Retired slots, preserved gear, quota, saved squads, reload, import, write conflict and sort OK')
})()`,o).catch(e=>{console.error(e);process.exitCode=1})
