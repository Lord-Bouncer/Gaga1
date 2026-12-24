// Run from orvelune. Check every route at all 10 checkpoints including the gate.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
vm.runInNewContext(fs.readFileSync('js/coast.js','utf8')+`
const state={tower:{}}
for(let floor=1;floor<=10;floor++){
 assert(fs.existsSync('art/pilgrim/f'+floor+'.webp'))
 for(let seed=0;seed<4;seed++)for(let id=0;id<27;id++){
  const r={floor,seed,trail:[],hp:100,attack:0,ward:0,key:!!(seed%2)}
  state.tower={floor,coast:r}
  for(let n=0;n<=9;n++){
   const html=coastMap(floor)
   assert(!html.includes('undefined'))
   assert.equal((html.match(/class="coastNode /g)||[]).length,n===9?1:(3-n%3)*(n%3?1:3))
   assert(html.includes('Этаж '+floor+' из 10'))
   assert(!html.includes('Шаг '))
   assert.equal((html.match(/trailSeal passed/g)||[]).length,n===9?3:n%3)
   assert.equal((html.match(/trailSeal closed/g)||[]).length,n%3||n===9?6:0)
   const available=[0,1,2].filter(l=>coastValid(r,l))
   assert.equal(available.length,[0,3,6].includes(n)?3:1)
   for(const l of available)assert(html.includes('coastVisit(this,'+l+','+n+')'))
   for(const [,file] of html.matchAll(/src="([^"]+)"/g))assert(fs.existsSync(file),file)
   if(n<9)r.trail.push(Math.floor(id/3**Math.floor(n/3))%3)
  }
  r.locked=r.trail.slice();r.trail=[]
  assert.equal((coastMap(floor).match(/trailSeal closed/g)||[]).length,6)
  assert.equal((coastMap(floor).match(/coastVisit[(]this/g)||[]).length,1)
 }
}
`,{assert,fs})
console.log('1080 routes, 10800 checkpoint states and 1080 locked starts OK')
