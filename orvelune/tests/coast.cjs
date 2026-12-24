// Run from orvelune: node tests/coast.cjs
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const ctx={assert}
vm.runInNewContext(fs.readFileSync('js/abyss.js','utf8')+'\n;\n'+fs.readFileSync('js/coast.js','utf8')+`
const state={tower:{floor:1}}
const creatures=[[{}, {}, {},{name:'Элита'}]]
function getTowerFloorData(floor){
 return {floor,isBoss:floor===10,squad:floor===10?[{power:100,isBoss:true}]:[1,2,3].map(()=>({power:30})),rewardCoins:100,rewardXp:100,rewardPack:'F'}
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
  assert.ok(td.squad.every(u=>u.mob.abyss>=0&&u.mob.abyss<6))
  assert.equal(new Set(td.squad.map(s=>s.name)).size,3)
  assert.equal(td.rewardPack,null)
  if(kind===7&&k<7)r.key=true
  if(k===7&&r.key)assert.equal(kind,8)
  r.trail.push(l)
  assert.ok(!coastReady(td))
 }
 const l=coastLast(r),gate=coastKind(r,l,9)
 assert.equal(gate,floor===10?9:floor===5?1:10)
 const end=coastEncounter(r,l,9,gate)
 const cap=Math.round(floor03(floor).B*r.trail.reduce((s,j)=>s+[1,1.5,2.2][j],0)/9)
 const paid=routeBudget(r).parts.reduce((s,x)=>s+x,0)
 assert.equal(end.rewardCoins+paid,Math.round(.8*cap))
 assert.equal(routeBudget({...r,bonus:1e6}).gate+paid,cap)
 assert(end.squad.every(x=>x.maxHp>0&&x.atk>0))
 assert.equal(end.isBoss,floor===10)
 if(floor===10)assert.equal(end.squad[0].name,"Регент Бездны")
 if(floor===5)assert.equal(end.squad[1].name,"Безмолвная")
}
`,ctx)
const pictures=new Set()
for(const [folder,prefix,start,count] of [['coast','i',0,12],['abyss','e',0,12],['abyss','m',0,7],['abyss','f',1,10]]){
 for(let n=start;n<start+count;n++){
  if(prefix==='e'&&n===1)continue // Elite and Regent use their own portraits.
  const path='art/'+folder+'/'+prefix+n+'.webp'
  const file=fs.readFileSync(path)
  assert.equal(file.toString('ascii',8,12),'WEBP')
  if(prefix==='f'){
   const width=file.readUInt16LE(26)&16383,height=file.readUInt16LE(28)&16383
   assert.ok(width>=720&&height>=2160&&Math.abs(height/width-3)<.03,path)
  }
  pictures.add(require('node:crypto').createHash('sha256').update(file).digest('hex'))
 }
}
assert.equal(pictures.size,40)
console.log('OK: 1080 routes, 40 distinct assets')
