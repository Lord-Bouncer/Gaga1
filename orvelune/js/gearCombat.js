// Combat-only snapshots. Never write temporary effects into the player's inventory.
const kitFx=f=>f.arm?.fx||{}
function kitWard(f,amount){
 f.ward=Math.min(Math.round(f.maxHp*.45),(f.ward||0)+Math.round(amount))
}
function kitHeal(f,amount,round){
 if(f.hp<=0||!amount)return
 if(f.healRound!==round){f.healRound=round;f.healed=0}
 const x=kitFx(f)
 const allowed=Math.min(Math.round(amount*(1+(x.feather||0)+[0,.08,.12][x.phoenix||0])),Math.round(.15*f.maxHp)-f.healed)
 const gain=Math.min(allowed,f.maxHp-f.hp)
 f.healed+=gain;f.hp+=gain
 return allowed-gain
}
function kitStart(team){
 const crown=team.some(x=>kitFx(x).crown===2)
 for(const f of team){
  const x=kitFx(f)
  kitWard(f,f.maxHp*((x.stone||0)+(x.barrier||0)*.06+(crown?.04:0)))
 }
}
function kitBegin(f,r){
 const x=kitFx(f)
 f.kitRound=r;f.actions=(f.actions||0)+1
 if(x.dew&&!f.dewUsed&&f.hp<.7*f.maxHp){f.dewUsed=true;kitHeal(f,f.maxHp*x.dew,r)}
 if(x.barrier===2&&f.actions===4)kitWard(f,.05*f.maxHp)
 if(x.grove){
  const extra=kitHeal(f,f.maxHp*.02*x.grove,r)
  if(extra&&x.grove===2)kitWard(f,Math.min(extra,.04*f.maxHp))
 }
 if(x.moon)kitHeal(f,x.moon*f.maxHp,r)
}
function kitCrit(f,team,r){
 const live=team.filter(t=>t.hp>0)
 const chrono=r<=3?Math.max(0,...live.map(t=>t.arm?.id==='w4_chronos'?.1*t.arm.e:0)):0
 const dawn=Math.max(0,...live.filter(t=>t!==f).map(t=>[0,.03,.05][kitFx(t).dawn||0]))
 const rage=kitFx(f).rage===2&&f.streak>=2?.15:0
 return Math.min(.95,.17+Math.min(.45,(f.arm?.crit||0)+chrono+dawn+rage)+(f.furyHits>0?.4:0))
}
function armedHit(a,d,n,crit,team,ult=false,raid=false){
 const w=a.arm||{},t=d.arm||{},i=w.id,k=w.e,h=t.id,l=t.e
 const x=kitFx(a),y=kitFx(d),r=a.kitRound||d.kitRound||1
 const count=a.strikes=(a.strikes||0)+1
 a.streak=crit||a.streak>=2?0:(a.streak||0)+1
 if(crit)n*=Math.min(2.5,i==='w4_eclipse'&&count%3===0?2.5:1.45+.08*(x.rage||0)+(x.comet||0))
 let add=Math.max(0,...team.filter(z=>z.hp>0).map(z=>[0,.03,.05][kitFx(z).crown||0]))
 if(count===1)add+=(x.ember||0)+(i==='w1_fire'?.06*k:0)
 if(i==='w3_fire'&&crit)add+=.2*k
 if(a.hp<a.maxHp/2){
  if(['w1_dark','w2_dark'].includes(i))add+=(i==='w1_dark'?.07:.12)*k
  if(x.abyss)add+=x.abyss===1?.06:a.hp<a.maxHp/4?.18:.12
 }
 if(d.isBoss){
  if(i==='w4_astral')add+=.25*k
  add+=(x.wyrm||0)+(x.dragon===2?(count%3===0?.24:.16):x.dragon?.08:0)
 }
 if(x.time&&raid&&count%3===0)add+=.12*x.time+(x.time===2&&count===3?.08:0)
 if(x.time===2&&ult&&!a.firstUlt){add+=.08;a.firstUlt=true}
 if(i==='w4_eternity')add+=.15*k
 if(x.eternity&&count%4===0)add+=x.eternity
 n*=1+Math.min(.4,add)
 const armor=(t.def||0)*(i==='w3_dark'?1-.15*k:1)
 const block=armor?Math.min(.6,armor/(armor+.15*d.base)):0
 const scale=Math.max(.25,(1-Math.min(.40,a.weak||0))*(1-block)*(1-(h==='w1_water'?.04*l:h==='w3_light'?.12*l:0))*(d.tideUsed?1:1-(y.tide||0)))
 d.tideUsed=true;a.weak=0
 const burn=d.burn||0
 d.burn=i==='w2_fire'?Math.round(n*.1*k):0
 const absorb=Math.min(Math.round((n+burn)*scale),d.ward||0)
 d.ward=(d.ward||0)-absorb
 let hit=Math.round((n+burn)*scale)-absorb
 if(hit>=d.hp&&h==='w4_valkyrie'&&!d.saved){d.saved=true;kitWard(d,.25*l*d.maxHp);hit=d.hp-1}
 const life=Math.min(d.hp,hit,Math.max(0,Math.round(n*scale)-absorb))
 const left=d.hp-hit
 d.rose=false
 if(left<=0&&y.phoenix===2&&!d.reborn){
  d.rose=d.reborn=true;d.burn=d.ward=d.weak=d.ult=d.furyHits=0
 }else if(left>0){
  if(y.guard===2&&!d.guardUsed&&left<=.35*d.maxHp){d.guardUsed=true;kitWard(d,.08*d.maxHp)}
  if(y.ash&&!d.ashUsed&&left<.3*d.maxHp){d.ashUsed=true;kitWard(d,y.ash*d.maxHp)}
 }
 if(life){
  a.landed=(a.landed||0)+1
  if(!d.rose)d.weak=Math.max(d.weak||0,i==='w2_water'?.08*k:i==='w3_water'&&Math.random()<.2*k?.35:0,x.frost===2?(crit?.15:.1):x.frost?.05:0)
  const vamp=(x.fang||0)+[0,.05,.12][x.blood||0]+(i==='w1_nature'?.04*k:i==='w2_nature'?.08*k:0)
  kitHeal(a,Math.min(.2,vamp)*life,r)
  if(i==='w3_nature')team.forEach(f=>kitHeal(f,.05*k*life,r))
  if(x.blood===2&&!a.bloodUsed&&(raid?a.landed===5:left<=0&&!d.rose)){
   a.bloodUsed=true;kitHeal(a,.06*a.maxHp,r)
  }
  if(crit&&x.dawn===2&&!a.dawnUsed){
   a.dawnUsed=true;team.filter(f=>f!==a).forEach(f=>kitHeal(f,.03*f.maxHp,r))
  }
 }
 if(i==='w4_eternity'&&count%2===0)kitHeal(a,.1*k*a.maxHp,r)
 return hit
}
function kitTake(f,damage){
 f.hp=f.rose?Math.max(1,Math.round(.15*f.maxHp)):Math.max(0,f.hp-damage)
}
