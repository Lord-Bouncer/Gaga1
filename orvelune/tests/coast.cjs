// Run from orvelune: node tests/coast.cjs
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const ctx={assert}
vm.runInNewContext(fs.readFileSync('js/coast.js','utf8')+`
const state={tower:{floor:1}}
const creatures=[[{}, {}, {},{name:'Элита'}]]
function getTowerFloorData(floor){
 return {floor,isBoss:floor===10,squad:floor===10?[{power:100}]:[1,2,3].map(()=>({power:30})),rewardCoins:100,rewardXp:100,rewardPack:'F'}
}
for(let floor=1;floor<=10;floor++)for(let seed=0;seed<4;seed++)for(let path=0;path<27;path++){
 const r={floor,seed,trail:[]}
 state.tower={floor,coast:r}
 for(let k=0;k<9;k++){
  const l=Math.floor(path/3**Math.floor(k/3))%3
  assert.ok(coastValid(r,l))
  assert.equal(coastValid(r,(l+1)%3),k%3===0)
  const kind=coastKind(r,l,k)
  assert.ok(kind>=0&&kind<=11)
  const td=coastEncounter(r,l,k,kind)
  assert.ok(coastReady(td))
  assert.equal(td.isBoss,false)
  assert.equal(td.rewardPack,null)
  if(kind===7&&k<7)r.key=true
  if(k===7&&r.key)assert.equal(kind,8)
  r.trail.push(l)
  assert.ok(!coastReady(td))
 }
 const l=coastLast(r),gate=coastKind(r,l,9)
 assert.equal(gate,floor===10?9:floor===5?1:10)
 const end=coastEncounter(r,l,9,gate)
 assert.equal(end.rewardCoins,Math.round(r.trail.reduce((s,j)=>s+[100,150,220][j],0)/9))
 assert.equal(end.isBoss,floor===10)
}
`,ctx)
for(const [prefix,start,count] of [['i',0,12],['e',0,12],['f',1,10]]){
 const pictures=new Set()
 for(let n=start;n<start+count;n++){
  const file=fs.readFileSync('art/coast/'+prefix+n+'.webp')
  assert.equal(file.toString('ascii',8,12),'WEBP')
  pictures.add(require('node:crypto').createHash('sha256').update(file).digest('hex'))
 }
 assert.equal(pictures.size,count)
}
console.log('OK: 1080 routes, 34 distinct assets')
