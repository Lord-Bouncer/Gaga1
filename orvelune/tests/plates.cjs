const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
let db={},nodes={},broken='',fail=false
const elem=id=>nodes[id]??={id,style:{setProperty(){},getPropertyValue(){return ''},removeProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},querySelector:elem,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},removeAttribute(){},appendChild(){},insertAdjacentHTML(){},replaceChildren(){},append(){},getAttribute(){},add(){},remove(){},scrollTo(){},parentElement:{querySelector:elem},focus(){},showModal(){this.open=true},close(){this.open=false},value:'',scrollTop:0}
const o={document:{baseURI:'https://test.invalid/orvelune/',body:elem('body'),documentElement:elem('html'),getElementById:elem,querySelector:elem,querySelectorAll:()=>[],createElement:elem,addEventListener(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>{if(fail)throw Error('quota');db[k]=v}},history:{pushState(){},back(){}},innerHeight:844,innerWidth:390,addEventListener(){},matchMedia:()=>({matches:false}),scrollTo(){},setInterval(){},clearInterval(){},requestAnimationFrame:fn=>fn(),setTimeout(fn,delay){if(delay===2450||delay===2850||delay===1020||delay===3550)fn()},clearTimeout(){},navigator:{},performance,URL,console,assert,location:{reload(){}},Image:class{set src(s){if(s===broken||!fs.existsSync(s.split('?')[0]))this.onerror();else this.onload()}},setBroken:v=>broken=v,fail:v=>fail=v}
o.window=o
vm.createContext(o)
const run=s=>vm.runInContext(s,o)
if(process.argv[2]==='source'){
 for(const [,p] of fs.readFileSync('template.html','utf8').matchAll(/<script src="(js\/[^"]+)">/g))run(fs.readFileSync(p,'utf8'))
}else run(fs.readFileSync(process.argv[2]||'js/game.min.js','utf8'))
run(`
for(const c of CARDS_DB)state.owned[c.id]=1
state.level=10;state.coins=4e6;state.favorite='ur4';state.kit.preferred='ur4';state.squadOrder=['ur4','a2','f1']
for(const m of kitAll)kitGrant(m)
const armor=kitItems.filter(m=>m.set)
if(armor.length!==48||new Set(armor.map(m=>m.set)).size!==12)throw Error('catalogue')
for(const m of armor){
 const a=kitBook(m)
 a.extra=[{stars:4,equippedBy:null}]
 for(const i of [0,1]){
  const face=kitTurn(m,kitCopy(kitKey(m,i)))
  if(!face.includes('gear-fronts/'+m.id+'.webp')||!face.includes('gear-backs/'+m.set+'.webp')||!face.includes('★'.repeat(i?4:1)+'</span>')||!face.includes(kitSlots[m.slot]))throw Error(m.id)
 }
}
for(const m of [...kitItems.slice(0,4),kitItems.at(-1),arsenal[0]])kitBook(m).equippedBy='ur4'
for(let slot=0;slot<6;slot++)fittingRoom('ur4',slot)
console.log('48 armor cards, 12 backs, copy stars and 6 equipped slots OK')
`)
for(const url of run("kitItems.filter(m=>m.set).flatMap(m=>['art/gear-fronts/'+m.id+'.webp','art/gear-backs/'+m.set+'.webp'])"))assert(fs.existsSync(url),url)
