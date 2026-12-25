// Run with node tests/album.cjs from orvelune after building. DOM and pointer events are simulated.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
let db={},nodes={},broken='',fail=false
const elem=id=>nodes[id]??={id,style:{setProperty(){},getPropertyValue(){return ''},removeProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},querySelector:elem,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){},appendChild(){},insertAdjacentHTML(){},replaceChildren(){},append(){},getAttribute(){},add(){},remove(){},scrollTo(){},parentElement:{querySelector:elem},focus(){},showModal(){this.open=true},close(){this.open=false},value:'',scrollTop:0}
const o={document:{baseURI:'https://test.invalid/orvelune/',body:elem('body'),documentElement:elem('html'),getElementById:elem,querySelector:elem,querySelectorAll:()=>[],createElement:elem,addEventListener(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>{if(fail)throw Error('quota');db[k]=v}},history:{pushState(){},back(){}},innerHeight:844,innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false}),scrollTo(){},setInterval(){},clearInterval(){},requestAnimationFrame:fn=>fn(),setTimeout(fn,delay){if(delay===2450||delay===2850||delay===1020||delay===3550)fn()},clearTimeout(){},navigator:{},performance,URL,console,assert,location:{reload(){}},Image:class{set src(s){if(s===broken||!fs.existsSync(s.split('?')[0]))this.onerror();else this.onload()}},setBroken:v=>broken=v,fail:v=>fail=v}
o.window=o
o.structuredClone=structuredClone;o.URLSearchParams=URLSearchParams
vm.createContext(o)
vm.runInContext(fs.readFileSync(process.env.ALBUM_BUILD||'js/game.min.js','utf8'),o,{filename:'bundle.js'})
Object.assign(o,{structuredClone,btoa,atob,URLSearchParams})
o.location.hash='';o.addEventListener=(name,cb)=>{if(name==='hashchange')o.onSnapshot=cb}
elem('view-home').after=e=>nodes['view-album']=e
o.performance={now(){return Date.now()}}
vm.runInContext(fs.readFileSync('js/album.js','utf8'),o,{filename:'album.js'})
vm.runInContext(`
state.settings.calm=true
if(!state.owned.f1){Object.assign(state.owned,{f1:1,f2:1,f3:1});delete state.collector;saveState();state.collector.started=false}
switchTab('album')
const screen=byId('view-album'),tap=cmd=>screen.onclick({target:{closest:()=>({dataset:{do:cmd}})}})
assert.match(screen.innerHTML,/Открыть книгу/)
tap('show')
assert.match(screen.innerHTML,/Витрина/)
`,o)
let clock=Date.now()
o.performance.now=()=>clock+=1000
let scheduled
o.setTimeout=(cb,ms)=>{if(ms===650)scheduled=cb}
o.document.querySelector=k=>k.includes('[open]')?null:elem(k)
o.navigator.clipboard={writeText:url=>o.lastLink=url}
o.location.origin='https://example.org'
o.location.pathname='/orvelune/'
o.history.replaceState=()=>{}
vm.runInContext(`
tap('stats')
assert.match(screen.innerHTML,/дублей/)
tap('rewards')
tap('back')
tap('back')
tap('sec:gear')
assert.match(screen.innerHTML,/Ночная стража/)
tap('item:guard1')
assert.match(screen.innerHTML,/Кузница|Лавка снаряжения/)
tap('back')
tap('right')
assert.ok(screen.innerHTML.includes("2 / 4"))
tap('back')
tap('edit')
assert.match(screen.innerHTML,/sky-2.webp/)
tap('bg:2')
assert.match(screen.innerHTML,/aria-pressed="true" data-do="bg:2"/)
tap('show')
assert.match(screen.innerHTML,/sky-2.webp/)
tap('edit')
tap('bg:0')
tap('pin:0')
tap('item:f3')
assert.equal(state.collector.pins[0],'f3')
tap('show')
tap('item:f1')
assert.match(screen.innerHTML,/spinspace/)
tap('next')
tap('back')
state.owned.f1+=2
saveState()
assert.equal(state.collector.duplicates,2)
state.owned.f1=0
saveState()
assert.ok(state.collector.entries.f1)
state.owned.f1=1
saveState()
assert.equal(state.collector.duplicates,3)
for(const m of kitItems.slice(0,4))kitGrant(m)
saveState()
assert.equal(state.collector.intro,'guard1')
tap('sec:gear')
tap('item:guard1')
assert.match(screen.innerHTML,/Мастер коллекции/)
tap('master:guard')
assert.match(screen.innerHTML,/alMaster/)
switchTab('album')
tap('show')
tap('privacy')
tap('public')
tap('hide:gear')
tap('share')
assert.ok(lastLink.includes('#album1='))
assert.ok(!atob(lastLink.split('#album1=')[1]).includes('guard1'))
switchTab('home')
console.log('album ok')
`,o)
vm.runInContext(`
const priorSave=JSON.stringify(state.owned)
location.hash='#album1='+lastLink.split('#album1=')[1]
onSnapshot()
assert.ok(screen.innerHTML.includes('Витрина · копия'))
assert.ok(!screen.innerHTML.includes('sec:gear'))
assert.equal(JSON.stringify(state.owned),priorSave)
tap('exit')
tap('show')
tap('sec:hero')
const swipe=(x,y)=>{screen.onpointerdown({target:{closest:()=>false},button:0,isPrimary:true,clientX:240,clientY:100,pointerId:1});screen.onpointerup({pointerId:1,clientX:x,clientY:y})}
swipe(220,280)
assert.ok(screen.innerHTML.includes('1 / 3'))
swipe(80,105)
assert.ok(screen.innerHTML.includes('1 / 3'))
tap('right')
assert.ok(screen.innerHTML.includes('2 / 3'))
tap('item:f1')
assert.ok(screen.innerHTML.includes('data-flip'))
assert.ok(screen.innerHTML.includes('К альбому'))
const still=screen.innerHTML
swipe(80,110)
assert.equal(screen.innerHTML,still)
tap('back')
switchTab('home')
state.souls.forms.f1={male:true}
saveState()
assert.ok(state.collector.entries.f1_m)
assert.ok(state.collector.entries.f1_f)
const before=state.collector.duplicates
fail(true);state.owned.f1++
assert.equal(saveState(),false)
assert.equal(state.collector.duplicates,before)
fail(false);state.owned.f1--
console.log('sharing, swipe, skins, quota ok')
`,o)
vm.runInContext(`
state=defaultState()
initArms(state)
state.order=newOrder()
if(typeof installBalance==='function'){state.fresh03=true;installBalance(state);cycle()}
state.packInventory.F=2
state.settings.packAnimation=false
state.settings.calm=true
saveState()
assert.equal(state.collector.started,false)
openPacks(1)
assert.ok(state.collector.intro)
assert.equal(state.collector.entries[state.collector.intro].from,'Пак F')
`,o)
scheduled()
vm.runInContext(`
assert.ok(screen.innerHTML.includes('История начата'))
assert.ok(!state.collector.intro)
switchTab('home')
openPacks(1)
assert.ok(!state.collector.intro)
console.log('first card once ok')
`,o)
vm.runInContext(`
gameQuestionBox=async()=>true
const copy=JSON.stringify({game:'ORVELUNE',state})
const recordCount=Object.keys(state.collector.entries).length
importGame({size:copy.length,text:async()=>copy}).then(()=>{
 assert.equal(Object.keys(state.collector.entries).length,recordCount)
 assert.equal(state.collector.started,true)
 assert.equal(state.collector.open,false)
 console.log('import ok')
})
`,o)
