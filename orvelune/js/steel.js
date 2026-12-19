// Original stereo recordings rendered for ORVELUNE. Offsets in seconds.
const Steel=(()=>{
 const cues={swing:0,hit:3,crit:6,block:9,boss:12,ult:15,heal:18,win:19,lose:20}
 const tracks={},voices=new Set(),last={}
 let unlocked=false,epoch=0,music=null,bus=null,offset=0,started=0,duckTimer
 function load(name){
  const ctx=SoundFX.ctx
  if(!tracks[name])tracks[name]=fetch('audio/'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error('Missing audio')
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).catch(()=>{delete tracks[name];return null})
  return tracks[name]
 }
 function volume(duck=false){
  if(bus)bus.gain.setTargetAtTime((duck?.16:.34)*Math.min(1.5,Math.max(0,state.settings.musicVolume/60)),SoundFX.ctx.currentTime,.12)
 }
 function pause(){
  if(!music)return
  offset=(offset+SoundFX.ctx.currentTime-started)%72
  music.stop();music.disconnect();music=null
 }
 async function sync(){
  if(!unlocked||document.hidden||!state.settings.music){pause();return}
  if(music){volume();return}
  const ctx=SoundFX.ctx,buffer=await load('moon')
  if(!buffer||document.hidden||!state.settings.music||music)return
  if(!bus){bus=ctx.createGain();bus.connect(ctx.destination)}
  bus.gain.setValueAtTime(0,ctx.currentTime)
  music=ctx.createBufferSource()
  music.buffer=buffer;music.loop=true;music.loopEnd=Math.min(buffer.duration,72)
  music.connect(bus);started=ctx.currentTime;music.start(started,offset)
  volume()
 }
 function activate(){
  if(document.hidden||!(state.settings.music||state.settings.battleSounds))return
  try{
   SoundFX.init()
   if(!SoundFX.ctx)return
   unlocked=true
   if(state.settings.battleSounds&&!tracks.steel)load('steel')
   if(!music)sync().catch(()=>{})
  }catch{}
 }
 async function play(kind,delay=0,pitch=1){
  if(!state.settings.battleSounds||document.hidden)return
  try{
   activate()
   if(!unlocked)return
   const ctx=SoundFX.ctx,id=epoch,time=ctx.currentTime+delay,buffer=await load('steel')
   if(!buffer||id!==epoch||document.hidden||!state.settings.battleSounds||ctx.currentTime-time>.18)return
   const src=ctx.createBufferSource()
   src.buffer=buffer
   const variant=cues[kind]>=18?0:((last[kind]??0)+1+Math.floor(Math.random()*2))%3
   last[kind]=variant
   src.playbackRate.value=pitch*(.975+.05*Math.random())
   const gain=ctx.createGain()
   gain.gain.value=.64
   src.connect(gain);gain.connect(ctx.destination)
   voices.add(src)
   src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect()}
   src.start(Math.max(time,ctx.currentTime),cues[kind]+variant,.997)
   volume(true);clearTimeout(duckTimer);duckTimer=setTimeout(()=>volume(),1050)
  }catch{}
 }
 function stop(){
  epoch++
  for(const src of voices){try{src.stop()}catch{}}
  voices.clear();clearTimeout(duckTimer);volume()
 }
 for(const evt of ['pointerup','click','keydown'])document.addEventListener(evt,activate,{capture:true,passive:true})
 function hide(){stop();pause()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else if(unlocked)activate()})
 window.addEventListener('pagehide',hide)
 window.addEventListener('pageshow',()=>{if(unlocked)activate()})
 return {play,stop,sync,activate,volume}
})()
