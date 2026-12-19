// Modal synthesis: two blades, short contact transient and a low body resonance.
// Render each sample once. The noise stream never affects game random rolls.
const Steel=(()=>{
 const bank=new Map(),voices=new Set()
 let seed=2177
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
 function sample(ctx,kind){
  if(bank.has(kind))return bank.get(kind)
  const rate=32000,air=kind==='swing',guard=kind==='block',heavy=kind==='boss',strong=kind==='ult'||kind==='crit'
  const buf=ctx.createBuffer(1,Math.floor(rate*(air?.22:heavy?.63:strong?.74:.48)),rate)
  const a=buf.getChannelData(0)
  let low=0,mid=0
  for(let n=0;n<a.length;n++){
   const t=n/rate,x=noise()
   low+=.032*(x-low)
   mid+=(air?.08+.3*Math.sin(13*t)**2:.42)*(x-mid)
   if(air){a[n]=(mid-low)*Math.sin(Math.PI*n/a.length)**3*.22;continue}
   const body=heavy?83:strong?141:192
   const thud=Math.sin(6.283185*(body*t+4.7*(1-Math.exp(-45*t))))
   a[n]=(guard?.06:.32)*thud*Math.exp(-(heavy?13:32)*t)+
    (x-mid)*.47*Math.exp(-119*t)+(mid-low)*.27*Math.exp(-35*t)+low*(heavy?1.8:.6)*Math.exp(-13*t)
  }
  if(!air){
   const ratios=guard?[416,725,1143,1627,2421,3650]:heavy?[176,237,505,812,1638,2411]:[774,1183,2037,2887,3964,5871]
   for(let blade=0;blade<2;blade++){
    ratios.forEach((f,j)=>{
     const freq=f*(blade?1.127:1)*(kind==='ult'?.78:1)
     const step=2*Math.PI*freq/rate
     const decay=Math.exp(-(guard||strong?7+j*2:12+j*4)/rate)
     let gain=[.085,.134,.123,.074,.052,.04][j]*(blade?.65:1)
     const offset=blade*(strong?1650:385)
     for(let k=0;k+offset<a.length;k++){
      a[k+offset]+=Math.sin(step*k)*gain
      gain*=decay
     }
    })
   }
   for(let i=0;i<a.length;i++)a[i]=.49*Math.tanh(a[i]*1.6)*Math.min(1,i/12,(a.length-i)/500)
  }
  bank.set(kind,buf)
  return buf
 }
 function play(kind,delay=0,pitch=1){
  if(!state.settings.battleSounds||document.hidden)return
  try{
   SoundFX.init()
   const ctx=SoundFX.ctx
   if(!ctx)return
   const src=ctx.createBufferSource()
   src.buffer=sample(ctx,kind)
   src.playbackRate.value=pitch*(1+.055*noise())
   src.connect(ctx.destination)
   voices.add(src)
   src.onended=()=>{voices.delete(src);src.disconnect()}
   src.start(ctx.currentTime+delay)
  }catch{} // Gameplay continues when the webview disallows audio.
 }
 function stop(){
  for(const src of voices){try{src.stop()}catch{}}
  voices.clear()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {play,stop}
})()
