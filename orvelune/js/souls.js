// Alternate art belongs to the original collection ID. Preview copies never mutate it.
const soulForms = new Map([
 ['sp1',{name:'Леонард',role:'Королевский охотник',race:'Странник иных миров',eye:22,focus:.5,lift:7}],
 ['sp2',{name:'Торин',role:'Хранитель страниц',race:'Странник иных миров',eye:27,focus:.5,lift:10}],
 ['sp3',{name:'Дракейр',role:'Нефритовый дракон',race:'Владыка драконов',eye:24,focus:.5,lift:12}],
 ['sp4',{name:'Квинн',role:'Страж Севера',race:'Человек',eye:23,focus:.5,lift:7.8}],
 ['sp5',{name:'Таор',role:'Хозяин ночи',race:'Человек',eye:23,focus:.5,lift:14}],
 ['f1', {name:'Фрей',role:'Капитан прилива',race:'Человек',eye:27,focus:.43,lift:5}],
 ['a2', {name:'Мэйдзин',role:'Настоятель храма',race:'Человек',eye:27,focus:.47,lift:1}],
 ['ur2',{name:'Никт',role:'Император бездны',race:'Дракон',eye:30,focus:.5,lift:8}],
 ['f4',{name:'Рунар',role:'Выдувающий рассвет',race:'Человек',eye:27,focus:.49,lift:7}],
 ['d4',{name:'Виан',role:'Парфюмер снов',race:'Полуэльф',eye:30,focus:.46,lift:4}],
 ['ur1',{name:'Селерион',role:'Лунный император',race:'Лунный бог',eye:22,focus:.49,lift:7}]
])
const soulOriginals=new Map([...soulForms.keys()].map(id=>[id,{...heroBy(id)}]))
function soulCard(id,male){
 const c={...soulOriginals.get(id),male}
 if(male){
  const {name,role,race}=soulForms.get(id)
  Object.assign(c,{name,role,race,title:role+' · '+race+(c.age?' · '+c.age+' г.':'')})
 }
 return c
}
function soulSearch(c){
 const tags=' '+[roleNames[c.combatRole],talentNames[c.talentId],ELEMENTS[c.element].name,c.id,c.factionId].filter(Boolean).join(' ')
 return tags+(soulForms.has(c.id)?[soulCard(c.id,false),soulCard(c.id,true)].map(v=>v.name+' '+v.title).join(' '):c.name+' '+c.title)
}
function restoreSouls(src){
 const data={forms:{}}
 for(const id of soulForms.keys()){
  const v=src?.forms?.[id]
  if(typeof v?.male==='boolean')data.forms[id]={male:v.male}
 }
 return data
}
function applySouls(){
 for(const id of soulForms.keys())Object.assign(heroBy(id),soulCard(id,!!state.souls.forms[id]?.male))
}
function lobbyImage(c){
 const path=c.male?'souls/'+c.id+'-home':c.art===24?'queen':'portraits/'+c.art
 const version=c.male&&c.id==='sp4'?'?v=spHome3-q3':c.rank==='SP'?'?v=spHome3':c.male||c.art>=27?'':heroArtVersion(c.art)
 return 'art/'+path+'.webp'+version
}
function cardImage(c,hq){
 if(c.male)return 'art/souls/'+c.id+(hq?'':'-small')+'.webp'+(c.rank==='SP'?'?v=sp3':c.id==='a2'?'?v=faces1':'')
 return 'art/dawn/'+(hq?'':'s')+c.art+'.webp'+(c.rank==='SP'?'?v=sp3':[5,8,12,15,21,22,24,32,33].includes(c.art)?'?v=faces1':!hq&&[0,13,25].includes(c.art)?'?v=37':heroArtVersion(c.art))
}
const soulMirror='<img class="soulMirror" src="art/souls/mirror.webp" alt="">'
function soulButton(c){
 if(!state.owned[c.id]||!soulForms.has(c.id))return ''
 const pending=!state.souls.forms[c.id]
 return '<button class="soulEntry" onclick="openSoul(\''+c.id+'\')">'+soulMirror+'Облик'+(pending?' <i aria-label="Бесплатный выбор">◆</i>':'')+'</button>'
}
let soulQueue=[],soulView=null
function offerSouls(ids){
 soulQueue=[...new Set(ids)].filter(id=>soulForms.has(id)&&state.owned[id]&&!state.souls.forms[id])
 nextSoul()
}
function nextSoul(){
 if(soulQueue.length)openSoul(soulQueue.shift(),true)
}
function openSoul(id,fromDrop=false){
 if(!soulForms.has(id)||!state.owned[id]||isBusy)return
 const prev=state.souls.forms[id]
 soulView={id,fromDrop,male:!!prev?.male,prev,mode:'choose'}
 drawSoul()
 const box=byId('soulBox')
 if(!box.open)box.showModal()
}
function leaveSoul(){
 const v=soulView
 soulView=null
 byId('soulBox').close()
 if(v?.fromDrop)nextSoul()
}
function backSoul(){
 if(soulView?.mode==='choose')leaveSoul()
 else if(soulView){soulView.mode='choose';drawSoul()}
}
function pickSoul(male){
 if(!soulView)return
 soulView.male=male
 drawSoul()
}
function drawSoul(){
 const {id,prev,male,mode}=soulView, c=soulCard(id,male)
 const box=byId('soulBox')
 const disabled=prev?.male===male
 const title=mode==='confirm'?'Выбор облика':mode==='preview'?c.name:'Двойственность души'
 const header=`<header><strong id="soulTitle">${title}</strong><small>${c.rank} · ${ELEMENTS[c.element].name}</small><button aria-label="Закрыть" onclick="leaveSoul()">×</button></header>`
 const action=(label,fn,primary=false,off=false)=>`<button class="btn ${primary?'btn-primary':''}" ${off?'disabled':''} onclick="${fn}">${label}</button>`
 const portrait=m=>{
  const v=soulCard(id,m)
  return `<button class="soulOption" aria-pressed="${male===m}" onclick="pickSoul(${m})">${renderFramedCard(v,{size:'lg',forceUnlocked:true})}<span>${v.role}</span><small>${m?'Мужской':'Женский'}${prev?.male===m?' · Сейчас':''}</small></button>`
 }
 let body,footer
 if(mode==='preview'){
  body=`<div class="soulScene">${heroScene(c)}</div>`
  footer=action('К выбору','backSoul()')
 }else if(mode==='confirm'){
  body=`<div class="soulResult">${renderFramedCard(c,{size:'lg',forceUnlocked:true})}</div><b>${prev?heroBy(id).name+' → ':''}${c.name}</b>
  <p>Зеркало души изменит облик бесплатно. Его можно использовать снова.</p><small role="status" id="soulStatus"></small>`
  footer=action('Назад','backSoul()')+action('Применить','commitSoul()',true,disabled)
 }else{
  const note=prev?'Сменить облик':'Выберите облик'
  body=`<b>${note}</b><div class="soulPair">${portrait(false)}${portrait(true)}</div>
  ${action('Просмотр в лобби ›',"soulView.mode='preview';drawSoul()")}
  <p>Уровень, сила и оружие сохранятся.</p>
  <button class="mirrorItem" onclick="pickSoul(${!male})" aria-label="Зеркало души. Показать другой облик">${soulMirror}<span>Зеркало души<small>Многоразовое · Смена бесплатна</small></span></button>`
  footer=action(prev?'Закрыть':'Позже','leaveSoul()')+action(prev?'Сменить':'Выбрать',"soulView.mode='confirm';drawSoul()",true,disabled)
 }
 box.innerHTML=header+'<section>'+body+'</section><footer>'+footer+'</footer>'
}
function storeSouls(next){
 const old=state.souls
 state.souls=next
 if(saveState())return true
 state.souls=old
 return false
}
async function commitSoul(){
 const v=soulView
 if(!v||v.mode!=='confirm'||v.busy)return
 const {id,prev,male}=v
 const valid=()=>soulView===v&&v.mode==='confirm'&&v.male===male&&state.owned[id]>0&&state.souls.forms[id]===prev&&
  prev?.male!==male
 if(!valid())return
 v.busy=true
 const status=byId('soulStatus')
 status.textContent='Проверяем изображения…'
 try{
  const c=soulCard(id,male)
  const paths=[cardImage(c,true),cardImage(c,false),lobbyImage(c),...(male?['art/souls/'+id+'.svg?v=nikt','art/souls/'+id+'-title.svg?v=nikt']:['art/nameplates/'+c.art+'.svg?v=2'])]
  await Promise.all(paths.map(src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=src})))
 }catch{status.textContent='Не удалось загрузить облик. Попробуйте ещё раз.';return}
 finally{v.busy=false}
 if(!valid())return
 const next=restoreSouls(state.souls)
 next.forms[id]={male}
 if(!storeSouls(next)){status.textContent='Ошибка сохранения. Выбор не изменён.';return}
 applySouls()
 renderActiveView()
 if(!v.fromDrop)openCardModal(id)
 leaveSoul()
}
