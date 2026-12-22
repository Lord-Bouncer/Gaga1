// Keep transient navigation out of saved game data.
let passportSource=null,leagueReturn=false,returning=false,tipPending=false
const tipKey=STORAGE_KEY+'_passport'
function rememberPage(){
 const tab=state.activeTab,root=byId('view-'+tab)
 const scroll=[root,...root.querySelectorAll('[id]')].filter(el=>el.scrollTop||el.scrollLeft)
 return {tab,focus:document.activeElement,y:window.scrollY,x:window.scrollX,
  offsets:scroll.map(el=>[el.id,el.scrollLeft,el.scrollTop])}
}
function restorePage(page){
 returning=true
 try{switchTab(page?.tab||'home')}finally{returning=false}
 if(!page)return
 requestAnimationFrame(()=>{
  if(state.activeTab!==page.tab)return
  for(const [id,x,y] of page.offsets)byId(id)?.scrollTo(x,y)
  window.scrollTo(page.x,page.y)
  if(page.focus?.isConnected)page.focus.focus({preventScroll:true})
 })
}
function trackRoute(tab){
 document.querySelector('#passportHint')?.remove?.()
 if(returning)return
 if(tab==='profile'&&state.activeTab!=='profile')passportSource=rememberPage()
 if(tab!=='profile'&&!leagueReturn)passportSource=null
}
function navTo(tab){
 if(isBusy)return
 leagueReturn=false
 passportSource=null
 if(tab==='guild')guildUI()
 else switchTab(tab)
}
function openPassport(){
 if(isBusy)return
 if(leagueReturn){leagueReturn=false;restorePage({tab:'profile',offsets:[],x:0,y:0});return}
 state.profileTab='main'
 switchTab('profile')
 byId('profileSubContent').scrollTop=0
}
function passportLeague(){
 if(isBusy)return
 leagueReturn=true
 state.battleTab='ranks'
 switchTab('battle')
}
function overlayTop(){
 return document.querySelector('#gameQuestion[open]')||document.querySelector('dialog[open]')||Array.from(document.querySelectorAll('.modal-backdrop.open')).pop()
}
function canReturn(){
 if(inAscent())return true
 return state.activeTab==='guild'||state.activeTab==='profile'||leagueReturn||!!overlayTop()
}
function gameQuestionBox(message,kind='confirm'){
 const box=byId('gameQuestion')
 if(box.open)return Promise.resolve(null)
 const input=box.querySelector('input'),cancel=box.querySelector('[type=button]'),ok=box.querySelector('[type=submit]')
 const ask=kind==='input',notice=kind==='notice'
 byId('questionTitle').textContent=notice?'Уведомление':ask?'Название гильдии':'Подтверждение'
 byId('questionMessage').textContent=message
 input.hidden=!ask
 input.value=''
 cancel.hidden=notice
 ok.textContent=notice?'Понятно':'Подтвердить'
 box.returnValue=''
 return new Promise(resolve=>{
  box.onclose=()=>{
   box.onclose=null
   resolve(box.returnValue==='accept'?(ask?input.value:true):null)
  }
  box.showModal()
  const target=ask?input:notice?ok:cancel
  target.focus()
 })
}
function routeBack(){
 if(byId('gameQuestion').open){byId('gameQuestion').close();return}
 if(isBusy)return
 const layer=overlayTop()
 if(layer){
  if(layer.id==='battleModal')return
  if(layer.id==='soulBox'){backSoul();return}
  if(layer===box35&&box35.classList.contains("inGear")&&kgBack)kgBack();else if(layer.tagName==="DIALOG")layer.close()
  else hideModal(layer.id)
 }else if(inAscent()){ascentBack()}else if(leagueReturn){
  leagueReturn=false
  returning=true
  try{switchTab('profile')}finally{returning=false}
 }else if(state.activeTab==='profile'){
  if(state.profileTab!=='main')switchProfileTab('main')
  else{const page=passportSource;passportSource=null;restorePage(page)}
 }else if(state.activeTab==='guild')hallBack()
 syncRoutes()
}
// A single browser entry represents all layers. At the root, let Back exit.
let poppingRoute=false,telegramVisible=false
function syncRoutes(){
 const active=canReturn(),button=tg?.BackButton
 if(button&&telegramVisible!==active){
  try{
   if(active){button.onClick(routeBack);button.show()}
   else{button.offClick(routeBack);button.hide()}
   telegramVisible=active
  }catch{}
 }
 if(poppingRoute)return
 try{
  if(active&&!history.state?.orveluneDetail)history.pushState({orveluneDetail:true},'')
  else if(!active&&history.state?.orveluneDetail){poppingRoute=true;history.back()}
 }catch{poppingRoute=false}
}
function initRoutes(){
 try{
  tipPending=!!localStorage.getItem(STORAGE_KEY)&&!localStorage.getItem(tipKey)
  if(!tipPending)localStorage.setItem(tipKey,'1')
 }catch{}
 window.addEventListener('popstate',()=>{
  if(poppingRoute)poppingRoute=false
  else if(canReturn()&&!history.state?.orveluneDetail)routeBack()
  syncRoutes()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&canReturn()){e.preventDefault();routeBack()}
 })
 if(typeof MutationObserver!=='undefined'){
  const observer=new MutationObserver(syncRoutes)
  document.querySelectorAll('.modal-backdrop,dialog').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['open','class']}))
 }
}
function passportTip(){
 if(!tipPending||state.activeTab!=='home'||isBusy||overlayTop())return
 tipPending=false
 const hint=document.createElement('button')
 hint.id='passportHint'
 hint.textContent='Профиль и награды теперь здесь'
 hint.onclick=()=>hint.remove()
 byId('view-home').appendChild(hint)
 setTimeout(()=>hint.remove(),5000)
 try{localStorage.setItem(tipKey,'1')}catch{}
}
