// Run with node tests/souls.cjs from orvelune after building. DOM and pointer events are simulated.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
let db={},nodes={},broken='',fail=false
const elem=id=>nodes[id]??={id,style:{setProperty(){},getPropertyValue(){return ''},removeProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},querySelector:elem,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){},appendChild(){},insertAdjacentHTML(){},replaceChildren(){},append(){},getAttribute(){},add(){},remove(){},scrollTo(){},parentElement:{querySelector:elem},focus(){},showModal(){this.open=true},close(){this.open=false},value:'',scrollTop:0}
const o={document:{baseURI:'https://test.invalid/orvelune/',body:elem('body'),documentElement:elem('html'),getElementById:elem,querySelector:elem,querySelectorAll:()=>[],createElement:elem,addEventListener(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>{if(fail)throw Error('quota');db[k]=v}},history:{pushState(){},back(){}},innerHeight:844,innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false}),scrollTo(){},setInterval(){},clearInterval(){},requestAnimationFrame:fn=>fn(),setTimeout(fn,delay){if(delay===2450||delay===2850||delay===1020||delay===3550)fn()},clearTimeout(){},navigator:{},performance,URL,console,assert,location:{reload(){}},Image:class{set src(s){if(s===broken||!fs.existsSync(s.split('?')[0]))this.onerror();else this.onload()}},setBroken:v=>broken=v,fail:v=>fail=v}
o.expectedControls=process.env.TEST_BUILD==='1'?'function':'undefined'
o.window=o
vm.createContext(o)
vm.runInContext(fs.readFileSync('js/game.min.js','utf8'),o,{filename:'bundle.js'})
vm.runInContext(`(async()=>{
gameQuestionBox=async()=>true
assert.equal(CARDS_DB.length,35)
assert.equal(heroBy('e4').art,28)
assert.equal(heroBy('ss4').art,29)
assert.equal(heroBy('f4').art,30)
assert.equal(heroBy('d4').art,32)
assert.equal(heroBy('sss4').art,35)
assert.equal(heroBy('ur4').art,36)
const ids=[...soulForms.keys()]
assert(heroScene({id:'s4',art:31,male:true}).includes('s4-home.webp'))
assert.deepEqual(ids.map(id=>heroBy(id).name),['Фрея','Мэй','Никта','Руна','Вивьен','Селена'])
assert.equal(soulButton(heroBy('f1')),'')
state.settings.uiSounds=false;state.settings.packSounds=false
for(const id of ids){state.owned[id]=3;state.cardLevels[id]=7}
state.squadOrder=ids.slice()
const stats=()=>JSON.stringify([state.owned,state.cardLevels,state.squadOrder,state.weapons,...ids.map(id=>[getCardIncomeHr(heroBy(id)),getCardPower(heroBy(id))])])
const base=stats()
const choose=async(id,male)=>{openSoul(id);pickSoul(male);soulView.mode='confirm';drawSoul();await commitSoul()}
for(const id of ids){
 state.favorite=id
 const c=heroBy(id)
 openCardModal(id)
 assert(byId('cardModalContent').innerHTML.includes('soulEntry'))
 assert(byId('cardModalContent').innerHTML.includes('mirror.webp'))
 openSoul(id);pickSoul(true);assert(!c.male);soulView.mode='preview';drawSoul();assert(byId('soulBox').innerHTML.includes(id+'-home.webp'));backSoul();leaveSoul()
 for(const sex of [true,false,true,false,true]){
  await choose(id,sex)
  assert.equal(c.male,sex)
  assert.equal(stats(),base)
  assert.equal(loadState().souls.forms[id].male,sex)
  assert.equal(renderFramedCard(c).includes('art/souls/'),sex)
  assert.equal(byId('lobby').innerHTML.includes(id+'-home.webp'),sex)
 }
}
console.log('forms, preview, lobby, repeated switching, balance OK')
assert.deepEqual(ids.map(id=>heroBy(id).name),['Фрей','Мэйдзин','Никт','Рунар','Виан','Селерион'])
state.settings.heroAvatar=true
assert(accountPortrait().includes(state.favorite+'-small'))
assert(soulSearch(heroBy('a2')).includes('Мэйдзин'))
for(const c of CARDS_DB)for(const size of ['lg','md','sm'])assert(!renderFramedCard(c,{size}).includes('undefined'))
setBroken('art/dawn/0.webp');await choose('f1',false);assert(heroBy('f1').male);setBroken('');leaveSoul()
fail(true);await choose('a2',false);assert(heroBy('a2').male);fail(false);leaveSoul()
const old=JSON.parse(JSON.stringify(state));delete old.souls;localStorage.setItem(STORAGE_KEY,JSON.stringify(old));assert.deepEqual(loadState().souls.forms,{})
await importGame({size:2000,text:async()=>JSON.stringify({game:'ORVELUNE',state})})
assert.equal(state.souls.forms.ur2.male,true)
console.log('collection, avatar, search, missing art, quota, migration, import OK')
await resetDemo()
assert.equal(heroBy('a2').name,'Мэй')
ids.forEach(id=>state.owned[id]=1)
offerSouls(['a2','a2','f1','ur2','ur2']);assert.equal(soulView.id,'a2');leaveSoul();assert.equal(soulView.id,'f1');leaveSoul();assert.equal(soulView.id,'ur2');leaveSoul();assert(!soulView)
console.log('reset and unique offers OK')
for(const [anim,count] of [[false,1],[true,1],[true,5],[false,5]]){
 await resetDemo();state.settings.packAnimation=anim;state.settings.uiSounds=false;state.settings.packSounds=false
 Math.random=()=>0
 openPacks(count)
 if(count>1)hideModal('multiModal')
 assert.equal(soulView.id,'f1')
 assert.equal(state.owned.f1,count)
 leaveSoul();assert(!soulView)
 state.packInventory.F=2
 openPacks(1);assert(!soulView)
}
await resetDemo();assert.equal(typeof applyCheat,expectedControls)
console.log('animated and instant packs, duplicates, multi, release controls OK')
let cases=0
for(const id of ids){
 const c=heroBy(id)
 const measure=()=>[c.id,c.rank,c.element,c.age,state.owned[id],getCardLevel(id),starCount(c,getCardLevel(id)),getCardPower(c),getCardIncomeHr(c),getCardUpgradeCost(c),getSquadPower(),armStats(c,gear(c),baseCardPower(c)),gear(c)?.id]
 for(let l=1;l<=RANKS[c.rank].maxLvl;l++){
  state.cardLevels[id]=l
  for(const w of arsenal)for(let stars=1;stars<=5;stars++){
   Object.assign(bag(w),{owned:true,equippedBy:id,stars})
   state.souls.forms[id]={male:false};applySouls();const female=measure()
   state.souls.forms[id]={male:true};applySouls();assert.deepEqual(measure(),female)
   bag(w).equippedBy=null;cases++
  }
 }
}
console.log(cases,'paired loadouts and levels OK')
for(const id of ids)for(const male of [true,false]){
 state.souls.forms[id]={male};applySouls()
 const c=heroBy(id);openCardModal(id)
 assert(byId('cardModalContent').innerHTML.includes('art/backs/'+c.rank+'.webp'))
 assert(byId('cardModalContent').innerHTML.includes(cardImage(c,true)))
 const scene=document.querySelector('#cardModal .spinspace'),slab=scene.querySelector('.slab')
 const flip=scene.parentElement.querySelector('[data-flip]')
 flip.onclick();assert(slab.style.transform.includes('rotateY(180deg)'));flip.onclick()
 assert(slab.style.transform.includes('rotateY(360deg)'))
 scene.clientWidth=200;scene.setPointerCapture=()=>{}
 scene.onpointerdown({isPrimary:true,clientX:0,clientY:100});scene.onpointermove({isPrimary:true,clientX:140,clientY:100});scene.onlostpointercapture()
 assert(slab.style.transform.includes('rotateY(540deg)'))
}
console.log(ids.length*2,'card fronts/backs, pointer swipes, flip buttons OK')
})()`,o).catch(e=>{console.error(e);process.exitCode=1})
