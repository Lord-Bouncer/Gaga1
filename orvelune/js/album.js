// ORVELUNE · Хроники Орвелюна. Loaded after the main game in both builds.
;(() => {
 const root=document.createElement('section')
 root.id='view-album'
 root.className='view'
 byId('view-home').after(root)
 const nav=byId('bottomNav')
 nav.insertAdjacentHTML('beforeend',`<button class="nav-btn" data-tab="album" onclick="navTo('album')"><svg viewBox="0 0 32 32" class="nav-gold"><path fill="none" stroke="#ffe0a2" stroke-width="2" d="M2 5Q10 3 16 8Q22 3 30 5V26Q23 24 16 28Q10 24 2 26ZM16 8V28M5 10L13 12M19 12L27 10M5 15L13 17M19 17L27 15"/></svg><span>Альбом</span></button>`)
 const sections={hero:'Герои',sp:'Герои SP',arm:'Оружие',gear:'Снаряжение',relic:'Реликвии',brew:'Зелья',skin:'Облики',ach:'Достижения'}
 const symbols=['user','star','swords','shield','spark','heart','cards','trophy']
 const secrets=[] // Future pages require their own unlock predicate and artwork.
 const backgrounds=['Небесный дворец','Северное сияние','Обсерватория','Изумрудный храм','Багровая цитадель']
 const panorama=i=>`<img class="alPanorama" alt="" src="art/album/sky-${backgrounds[i]?i:0}.webp">`
 const covers=['Луна','Аметист','Изумруд','Рубин','Лазурь','Янтарь','Сумерки','Бронза','Серебро']
 const turns=[0,48,-90,105,-35,156,22,187,0]
 const data=new Map()
 const add=(id,sec,model,group,qty)=>data.set(id,{id,sec,model,group,qty})
 for(const c of CARDS_DB.filter(c=>c.status!=='inactive').sort((a,b)=>RANK_KEYS.indexOf(b.rank)-RANK_KEYS.indexOf(a.rank))){
  add(c.id,c.rank==='SP'?'sp':'hero',c,c.rank,()=>state.owned[c.id]||0)
  if(soulForms.has(c.id))for(const male of [false,true])add(c.id+(male?'_m':'_f'),'skin',soulCard(c.id,male),male?'Мужские':'Женские',()=>+(!!state.owned[c.id]&&!!state.souls.forms[c.id]?.male===male))
 }
 for(const m of kitAll)add(m.id,m.slot?'gear':'arm',m,m.slot?kitSets.find(s=>s[0]===m.set)[1]:gradeW[m.rank],()=>kitCopies(m).length+(kitBook(m)?.duplicates||0))
 for(const m of Object.values(ITEMS_DB))add('brew_'+m.id,'brew',m,'Зелья',()=>state.items[m.id]||0)
 ACHIEVEMENTS.forEach((a,i)=>add('ach_'+a.id,'ach',{...a,name:a.title,index:i},'Достижения',()=>+(!!state.claimedAchievements[a.id]||getAchProgress(a)>=a.target)))
 const all=[...data.values()],list=k=>all.filter(c=>c.sec===k),cards=c=>['hero','sp','gear','arm'].includes(c.sec)
 const esc=s=>safeText(String(s)),unique=a=>[...new Set(a)]
 let source='',dropOrder=[],visitor=null,scene='cover',sec='hero',page=0,search='',filter='',status='',focus='',choose=null,prev='show',story='',blocked=0
 const db=()=>state.collector
 const book=()=>visitor||db()
 const has=c=>!!book().entries[c.id]
 const visible=k=>!visitor||visitor.allowed.includes(k)
 const count=k=>list(k).filter(has).length
 const level=()=>1+Math.floor(all.filter(c=>cards(c)&&has(c)).length/5)
 const baseKeys=typeof forgeItem==='function'?['f1','f2','f3']:[]
 function track(){
  const initial=!db()
  if(initial)state.collector={entries:{},stock:{},duplicates:0,started:state.stats.packsOpened>0||all.some(c=>cards(c)&&c.qty()&&!baseKeys.includes(c.id)),pins:[],medals:[],cover:0,bg:0,open:false,hidden:[],rewards:[]}
  const a=db()
  let n=Object.keys(a.entries).length
  for(const c of (dropOrder.length?unique([...dropOrder.map(id=>data.get(id)),...all]):all)){
   const q=c.qty(),old=a.stock[c.id]||0,known=a.entries[c.id]
   if(q>0&&!known){
    const from=initial?'До записи истории':c.sec==='ach'?'Достижение':source||(c.sec==='skin'?'Зеркало души':c.sec==='brew'?'Лавка зелий':'Награда')
    a.entries[c.id]={n:++n,date:initial?0:Date.now(),from}
    if(!initial&&cards(c)&&!a.started&&source!=='Тест'){a.started=true;a.intro=c.id}
   }
   if(cards(c))a.duplicates+=Math.max(0,q-old-(known?0:1))
   a.stock[c.id]=q
  }
  if(initial)a.partial=a.started
  for(const k of Object.keys(sections)){
   const rows=list(k)
   if(!rows.length)continue
   for(let i=0;i<rows.length;i+=12){
    const id=k+':'+i
    if(!a.rewards.includes(id)&&rows.slice(i,i+12).every(hasLocal))a.rewards.push(id)
   }
   if(!a.rewards.includes(k)&&rows.every(hasLocal))a.rewards.push(k)
  }
 }
 function hasLocal(c){return !!db().entries[c.id]}
 // Keep acquisition records in the same save transaction as inventory.
 // Native export already includes collector. Rebuild derived fields on import.
 let importing=null
 const loadFile=importGame
 importGame=async function(file){
  if(!file||isBusy||file.size>500000||importing)return loadFile(file)
  let raw
  try{raw=JSON.parse(await file.text())?.state?.collector}catch{return loadFile(file)}
  if(!raw?.entries)return loadFile(file)
  importing={original:state,raw}
  try{return await loadFile(file)}finally{importing=null}
 }
 function restoreAlbum(raw){
  track()
  const a=db()
  const pick=(ids,valid)=>Array.isArray(ids)?unique(ids.filter(valid)).slice(0,3):[]
  const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0
  for(const c of all){
   const rec=raw.entries[c.id]
   if(!rec||typeof rec.from!=='string'||!integer(rec.n,100000))continue
   a.entries[c.id]={n:rec.n,date:integer(rec.date,8640000000000000),from:rec.from.slice(0,70)}
  }
  a.duplicates=Math.max(a.duplicates,integer(raw.duplicates,Number.MAX_SAFE_INTEGER))
  a.started=a.started||raw.started===true
  a.partial=raw.partial===true
  a.hidden=Object.keys(sections).filter(k=>Array.isArray(raw.hidden)&&raw.hidden.includes(k))
  a.pins=pick(raw.pins,id=>data.has(id)&&cards(data.get(id))&&hasLocal(data.get(id)))
  a.medals=pick(raw.medals,id=>data.get(id)?.sec==='ach'&&hasLocal(data.get(id)))
  track()
  if(a.rewards.includes(raw.stamp))a.stamp=raw.stamp
  a.bg=integer(raw.bg,Math.min(4,2+a.rewards.filter(k=>k.includes(':')).length))
  if(a.rewards.includes(Object.keys(sections)[raw.cover-1]))a.cover=integer(raw.cover,8)
 }
 const save=saveState
 saveState=function(){
  const before=state.collector&&structuredClone(state.collector)
  try{if(importing&&state!==importing.original&&!db())restoreAlbum(importing.raw);else track()}catch(e){state.collector=before;console.error(e);return save()}
  source=''
  if(!save()){state.collector=before;return false}
  if(db().intro&&!visitor)scheduleIntro()
  return true
 }
 let waiting=false
 function scheduleIntro(){
  if(waiting)return
  waiting=true
  function ready(){
   if(!db()?.intro){waiting=false;return}
   if(isBusy||document.hidden||overlayTop()||visitor||battle&&!battle.finished)return setTimeout(ready,420)
   waiting=false
   const id=db().intro
   delete db().intro
   if(!save()){db().intro=id;return}
   switchTab('album')
   story=id
   focus=id
   sec=data.get(id).sec
   prev='show'
   scene='detail'
   paint(1)
  }
  setTimeout(ready,650)
 }
 function during(fn,label){
  return function(...args){
   const old=source
   source=label
   try{return fn.apply(this,args)}finally{source=old;dropOrder=[]}
  }
 }
 const draw=drawPackCard
 drawPackCard=function(p){const c=draw(p);dropOrder.push(c.id);return c}
 const open=openPacks
 openPacks=function(n){return during(open,PACKS.find(p=>p.id===state.selectedPackId)?.name||'Пак')(n)}
 if(typeof forgeItem==='function')forgeItem=during(forgeItem,'Кузница')
 if(typeof pageBuy03==='function')pageBuy03=during(pageBuy03,'Обмен страниц')
 if(typeof testWeaponGrant==='function')testWeaponGrant=during(testWeaponGrant,'Тест')
 if(typeof kitCheat==='function')kitCheat=during(kitCheat,'Тест')
 if(typeof craftArm==='function')craftArm=during(craftArm,'Осколки оружия')
 if(typeof applyCheat==='function')applyCheat=during(applyCheat,'Тест')
 if(typeof kgBuy==='function')kgBuy=during(kgBuy,'Лавка снаряжения')
 if(typeof buyArm==='function')buyArm=during(buyArm,'Лавка оружия')
 if(typeof deliverVoucher==='function'){
 const issue=deliverVoucher
 deliverVoucher=function(){const id=progress().target,old=state.owned[id];issue();if(!old&&state.owned[id])source='Осколки и билеты'}
 }
 const change=switchTab,back=routeBack,can=canReturn
 canReturn=()=>state.activeTab==='album'||can()
 routeBack=function(){
  if(state.activeTab==='album'&&!overlayTop()){goBack();return}
  back()
 }
 switchTab=function(tab){
  if(isBusy)return
  if(tab==='album'){
   scene='cover';story='';choose=null;visitor=null;blocked=0
   change(tab);paint()
  }else{visitor=null;change(tab)}
 }
 const btn=(action,label,cls='',disabled=false)=>`<button type="button" class="${cls}" data-do="${action}" ${disabled?'disabled':''}>${label}</button>`
 const chevron='<svg aria-hidden="true" width="24" height="28" viewBox="0 0 24 28"><path d="M17 3 6 14l11 11" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 function arrow(key,disabled=false){
  const name={left:'Предыдущая страница',right:'Следующая страница',prior:'Предыдущая карта',next:'Следующая карта',back:scene==='detail'?'К альбому':'Назад'}[key]
  return `<button type="button" class="alArrow" data-do="${key}" aria-label="${name}" ${disabled?'disabled':''}>${chevron}${key==='back'&&scene==='detail'?'<span>К альбому</span>':''}</button>`
 }
 const gold=(a,l)=>btn(a,l,'alGold')
 const entries=()=>all.filter(c=>has(c)&&visible(c.sec))
 const bright=()=>entries().filter(cards)
 const medalList=()=>entries().filter(c=>c.sec==='ach')
 function picks(medals=false){
  const pool=medals?medalList():bright()
  return unique([...(medals?book().medals:book().pins),...pool.map(c=>c.id)]).map(id=>data.get(id)).filter(c=>pool.includes(c)).slice(0,3)
 }
 function front(c){
  const m=c.model
  if(c.sec==='ach')return achievementMedal(m.index)
  if(c.sec==='brew')return renderPotionIconImg(m.id,54)
  if(m.art!=null)return renderFramedCard(m,{forceUnlocked:true,customLvl:visitor?1:undefined})
  return kitMini(m,null)
 }
 function tile(c){
  const ok=has(c)
  return `<button class="alTile ${ok?'':'alLocked'}" data-do="item:${c.id}" aria-label="${ok?'':'Закрыто · '}${esc(c.model.name)}">${front(c)}${ok?'':'<i>'+'<svg width="21" height="25" viewBox="0 0 24 28"><path d="M6 13V8a6 6 0 1 1 12 0v5" stroke="#ffe0a2" stroke-width="3" fill="none"/><rect x="2" y="12" width="20" height="15" rx="3" fill="#edc379"/><path d="M12 17v5" stroke="#392023" stroke-width="3"/></svg>'+'</i>'}</button>`
 }
 function tabs(){
  return '<aside>'+Object.keys(sections).map((k,i)=>visible(k)?`<button aria-label="${sections[k]}" class="${sec===k?'on':''}" data-do="sec:${k}">${ico(symbols[i],18)}</button>`:'').join('')+'</aside>'
 }
 function shelf(){
  const a=book(),pins=picks(),medals=picks(true)
  return `<div class="alSky"><div class="alVista">${panorama(a.bg)}
   <div class="alAvatar">${visitor?ico('star',32):!tg?.initDataUnsafe?.user&&favorite()?'<img alt="Аватар" class="alFallback" style="border-radius:50%" src="'+cardImage(favorite(),false)+'">':accountPortrait()}</div></div>
   <strong>${esc(visitor?a.name:getMyDisplayName())}</strong>
   <small>Ур. ${visitor?a.level:state.level} · Коллекционер ${level()}</small></div>
   <div class="alPins">${[0,1,2].map(i=>pins[i]?tile(pins[i]):visitor?'':btn('pin:'+i,'+')).join('')}</div>
   <div class="alBars">${Object.keys(sections).map((k,i)=>visible(k)&&list(k).length&&k!=='ach'?`<button data-do="sec:${k}">${ico(symbols[i],16)} <span>${sections[k]}</span><progress max="${list(k).length}" value="${count(k)}"></progress>${count(k)}/${list(k).length}</button>`:'').join('')}</div>
   ${visible('ach')?`<div class="alTitle">Достижения</div><div class="alMedals">${[0,1,2].map(i=>medals[i]?btn('item:'+medals[i].id,front(medals[i])):visitor?'':btn('medal:'+i,'+')).join('')}</div>`:''}
   ${visitor?gold('exit','К своему альбому'):`<div class="alActions">${btn('edit','Оформить')}${btn('stats','Статистика')}${btn('privacy','Доступ')}</div>${gold('share','Поделиться')}`}
  `
 }
 function matches(){
  return list(sec).filter(c=>(!filter||c.group===filter||c.model.factionId===filter)&&(!status||(status==='yes')===has(c))&&(!search||(c.model.name+' '+c.group+' '+(c.sec==='hero'||c.sec==='sp'?soulSearch(c.model):'')).toLowerCase().includes(search.toLowerCase())))
 }
 function pages(){
  const rows=matches(),total=Math.max(1,Math.ceil(rows.length/12))
  page=Math.min(page,total-1)
  const part=rows.slice(page*12,page*12+12)
  let html=''
  if(sec!=='gear'||status||search){
   const groups=unique(part.map(c=>c.group))
   html='<div class="alTitle">'+esc(sec==='gear'?'Результаты':groups.join(' · '))+'</div><div class="alGrid">'+part.map(tile).join('')+'</div>'
  }else for(const group of unique(part.map(c=>c.group))){
   const subset=part.filter(c=>c.group===group)
   html+='<div class="alTitle">'+esc(group)+'</div><div class="alGrid">'+subset.map(tile).join('')+'</div>'
  }
  if(!rows.length)html='<p>'+(sec==='relic'?'Реликвии появятся в следующей главе.':'Ничего не найдено')+'</p>'
  return '<div class="alRows">'+html+'</div>'+`<footer>${arrow('left',!page)} ${page+1} / ${total} ${arrow('right',page+1>=total)}</footer>`
 }
 function catalog(){
  const opts=unique(list(sec).flatMap(c=>[c.group,c.model.factionId]).filter(Boolean))
  return `<div class="alTools"><input aria-label="Поиск" placeholder="Поиск" maxlength="45"><select aria-label="Группа" id="alFilter"><option value="">Все</option>${opts.map(v=>`<option ${v===filter?'selected':''}>${esc(v)}</option>`).join('')}</select><select id="alStatus" aria-label="Статус">${kgOptions([['','Все'],['yes','Есть'],['no','Нет']],status)}</select></div><div id="alPages">${pages()}</div>`
 }
 function sources(c){
  const m=c.model
  if(c.sec==='skin')return 'Получите героя и выберите облик через Зеркало души.'
  if(c.sec==='brew')return 'Лавка зелий'
  if(c.sec==='ach')return m.desc
  if(m.art==null&&typeof forgeItem!=='function')return m.slot?'Лавка снаряжения':'Лавка оружия'
  if(m.art==null)return !m.slot&&needW[m.rank]?'Кузница · Осколки оружия':'Кузница'
  return [...PACKS.filter(p=>p.weights[m.rank]>0).map(p=>p.name),typeof albumPrice!=='undefined'&&albumPrice[m.rank]?'Обмен страниц':'',typeof shardCost!=='undefined'&&shardCost[m.rank]?'Осколки и билеты':''].filter(Boolean).join(' · ')||'Особый призыв'
 }
 function detail(){
  const c=data.get(focus),m=c.model,r=book().entries[focus]
  const set=prev==='catalog'?matches():entries().filter(cards)
  const i=set.indexOf(c)
  let art=''
  if(!r)art='<div class="alMissing">'+tile(c)+'</div><p>Как получить</p><p>'+esc(sources(c))+'</p>'
  else{
   if(m.art!=null)art=visitor?viewer(m).replace(/<div class="recto">[\s\S]*?<div class="verso">/, '<div class="recto">'+renderFramedCard(m,{forceUnlocked:true,size:'lg',customLvl:1})+'</div><div class="verso">'):viewer(m)
   else if(cards(c))art=kitTurn(m,null)
   else art='<div class="alPrize">'+front(c)+'</div><p>'+esc(m.desc)+'</p>'
   if(!visitor){
    art+=`<div class="alHistory">Запись № ${r.n} · ${esc(r.from)}${r.date?'<br>'+new Date(r.date).toLocaleDateString('ru-RU'):''}</div>`
    if(c.sec==='gear'&&completed(m.set))art+=gold('master:'+m.set,'Мастер коллекции')
   }
  }
  return (story?'<h3>История начата</h3>':'')+art+(story?gold('show','На витрину'):i<0?'':`<footer>${arrow('prior',!i)} ${i+1} / ${set.length} ${arrow('next',i===set.length-1)}</footer>`)
 }
 function completed(id){return list('gear').filter(c=>c.model.set===id).every(has)}
 const prizes=()=>db().rewards.filter(k=>k.includes(':')).length
 function edit(){
  const slots=(medal)=>[0,1,2].map(i=>btn((medal?'medal:':'pin:')+i,esc(picks(medal)[i]?.model.name||'Выбрать'))).join('')
  const unlocked=Object.keys(sections).filter(k=>db().rewards.includes(k))
  return `<h3>Карты на витрине</h3>${slots(false)}<h3>Достижения</h3>${slots(true)}
  <h3>Фон витрины</h3><div class="alThemes">${backgrounds.slice(0,Math.min(5,3+prizes())).map((b,i)=>`<button type="button" aria-pressed="${i===db().bg}" data-do="bg:${i}" class="${i===db().bg?'on':''}"><span class="alVista">${panorama(i)}</span><span>${i===db().bg?'✓ · ':''}${b}</span></button>`).join('')}</div>
  <h3>Обложка</h3>${[0,...unlocked.map(k=>Object.keys(sections).indexOf(k)+1)].map(i=>btn('cover:'+i,covers[i],db().cover===i?'on':'')).join('')}
  <p>Новые переплёты открываются за полные разделы.</p>${gold('show','Готово')}`
 }
 function rewards(){
  return '<h3>Мастер коллекции</h3>'+kitSets.map(([id,name])=>{
   const n=list('gear').filter(c=>c.model.set===id&&has(c)).length
   return btn('master:'+id,name+' · '+n+'/4',n===4?'on':'',n<4)
  }).join('')+'<h3>Оформление</h3><p>За полную страницу — печать, за первые две страницы — ещё и фон. За раздел — переплёт.</p>'+db().rewards.map(k=>{
   const [key,p]=k.split(':')
   return p?btn('stamp:'+k,sections[key]+' · '+(1+p/12),db().stamp===k?'on':''):'<p>'+sections[key]+' · '+covers[Object.keys(sections).indexOf(key)+1]+'</p>'
  }).join('')
 }
 function stats(){
  const a=state.arena
  return '<h3>'+esc(getMyDisplayName())+'</h3>'+[
   ['Уровень',state.level],['Опыт',state.xp],['Уровень коллекционера',level()],['Уникальные карты',bright().length],
   ['Получено дублей',db().duplicates+(db().partial?'*':'')],['Открыто паков',state.stats.packsOpened],['Карт из паков',state.stats.totalDrops],
   ...Object.keys(sections).map(k=>[sections[k],count(k)+' / '+list(k).length]),
   ['Завершено комплектов',kitSets.filter(([id])=>completed(id)).length],['Сила отряда',getSquadPower()],['Победы на арене',a.wins],['Поражения',a.losses],['Кубки',a.trophies],['Рекорд кубков',a.peakTrophies],['Этаж Башни',state.tower.maxFloor],['Монеты',state.coins]
  ].map(([label,v])=>'<div class="alStat">'+label+'<b>'+v+'</b></div>').join('')+
  (db().partial?'<p>* Расходы дублей до появления альбома неизвестны.</p>':'')+'<p>Пять новых карт дают уровень коллекционера.</p>'+gold('hof','Зал славы')+gold('rewards','Мастер коллекции')
 }
 function privacy(){
  const a=db()
  return '<p>По ссылке видны ник, уровень и выбранные разделы. Статистика и история получения остаются у вас.</p>'+btn('public',a.open?'Доступ по ссылке включён':'Альбом закрыт',a.open?'on':'')+
   (a.open?'<h3>Разделы в копии</h3>'+Object.keys(sections).map(k=>btn('hide:'+k,(a.hidden.includes(k)?'Скрыто · ':'✓ ')+sections[k],a.hidden.includes(k)?'':'on')).join('')+'<p>Уже отправленные копии нельзя изменить или отозвать.</p>'+gold('share','Поделиться'):'')
 }
 // An explicitly shared snapshot is completely separate from the local inventory.
 function share(){
  if(!db().open){scene='privacy';paint();return}
  const a=db(),allowed=Object.keys(sections).filter(k=>!a.hidden.includes(k))
  if(!allowed.length)return showToast('Все разделы скрыты')
  const ids=all.filter(c=>allowed.includes(c.sec)&&has(c)).map(c=>c.id)
  const payload=[getMyDisplayName().slice(0,40),state.level,a.bg,allowed,ids,a.pins.filter(id=>ids.includes(id)),a.medals.filter(id=>ids.includes(id))]
  const encoded=btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
  const url=location.origin+location.pathname+'#album1='+encoded
  if(url.length>4000)return showToast('Слишком много разделов для ссылки')
  if(navigator.share)navigator.share({title:'ORVELUNE · Альбом',url}).catch(e=>{if(e.name!=='AbortError')copyLink(url)})
  else copyLink(url)
 }
 async function copyLink(url){
  try{await navigator.clipboard.writeText(url);showToast('Ссылка на копию скопирована')}
  catch{const input=document.createElement('textarea');input.value=url;root.querySelector('article').prepend(input);input.select()}
 }
 function readGuest(){
  if(!location.hash.startsWith('#album1='))return
  const hash=location.hash
  history.replaceState(history.state,'',location.pathname+location.search)
  try{
   if(hash.length>4100)throw Error()
   const [name,l,b,keys,ids,pins,medals]=JSON.parse(decodeURIComponent(escape(atob(hash.slice(8)))))
   if(typeof name!=='string'||![keys,ids,pins,medals].every(Array.isArray))throw Error()
   const allowed=Object.keys(sections).filter(k=>keys.includes(k))
   const entries=Object.fromEntries(all.filter(c=>allowed.includes(c.sec)&&ids.includes(c.id)).map(c=>[c.id,true]))
   const guest={name:name.slice(0,40),level:Math.max(1,Math.min(100,l|0)),bg:Math.max(0,Math.min(4,b|0)),allowed,entries,pins,medals}
   if(overlayTop()||isBusy)return showToast('Сначала завершите текущее действие')
   switchTab('album');visitor=guest;scene='show';paint()
  }catch{showToast('Не удалось открыть копию альбома')}
 }
 let setId=''
 function paint(direction=0){
  const a=book()
  const labels={cover:'Альбом',show:visitor?'Витрина · копия':'Витрина',stats:'Статистика',catalog:sections[sec]+' · '+count(sec)+'/'+list(sec).length,detail:data.get(focus)?.model.name,edit:'Оформление',pick:choose?.medal?'Выберите достижение':'Выберите карту',privacy:'Доступ',rewards:'Награды',master:kitSets.find(s=>s[0]===setId)?.[1]}
  const cover=scene==='cover',catalogue=scene==='catalog',short=lowMotion()||state.settings.calm
  let body=''
  if(cover)body=`<button data-do="show" aria-label="Открыть книгу" class="alCover" style="filter:${a.cover?'hue-rotate('+turns[a.cover]+'deg)':'none'} ${a.cover===8?'grayscale(.9)':''}"></button><div class="alBase">${gold('show','Открыть')}${btn('share','<svg aria-label="Поделиться" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M19 4L5 12L19 20" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="19" cy="4" r="3"/><circle cx="5" cy="12" r="3"/><circle cx="19" cy="20" r="3"/></svg>')}</div>`
  else if(scene==='show')body=shelf()
  else if(catalogue)body=catalog()
  else if(scene==='detail')body=detail()
  else if(scene==='stats')body=stats()
  else if(scene==='edit')body=edit()
  else if(scene==='privacy')body=privacy()
  else if(scene==='rewards')body=rewards()
  else if(scene==='master'){
   const i=kitSets.findIndex(s=>s[0]===setId)
   body=`<h3>Мастер коллекции</h3><div class="alMaster" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></div>`
  }else if(scene==='pick'){
   const choices=choose.medal?medalList():bright()
   body=choices.length?'<div class="alGrid">'+choices.map(tile).join('')+'</div>':'<p>Пока нет доступных записей</p>'
  }
  if(scene==='detail'){
   const at=body.indexOf('<footer>')
   body='<div class="alRows">'+(at<0?body:body.slice(0,at))+'</div>'+(at<0?'':body.slice(at))
  }
  const pos=root.querySelector('article')?.scrollTop||0
  root.classList.toggle('alStill',short)
  root.innerHTML=`<header class="${scene==='detail'?'alReturn':''}">${arrow('back')}<strong>${esc(labels[scene])}</strong>${scene==='show'?btn('sec:hero','☰'): '<span></span>'}</header>
  <div class="alStage ${cover?'alClosed':''} ${catalogue?'alShelf':''}"><article class="al-${scene}">${body}</article>${catalogue?tabs():''}</div>`
  if(scene==='show'&&a.stamp)root.querySelector('.alAvatar').insertAdjacentHTML('beforeend',achievementMedal(20+a.rewards.indexOf(a.stamp)))
  if(catalogue)root.querySelector('input').value=search
  if(scene==='detail'){
   const node=root.querySelector('.spinspace')
   root.querySelector('.soulEntry')?.remove()
   if(node)mountViewer(node)
  }
  const article=root.querySelector('article')
  if(!direction&&['privacy','edit','rewards'].includes(scene))article.scrollTop=pos
  if(direction){
   if(Steel.ui)Steel.ui('card');else SoundFX.click()
   const sheet=previousSheet
   const opening=scene==='show'&&sheet?.classList.contains('alClosed')
   blocked=performance.now()+(!short&&opening?500:160)
   if(!short&&opening&&typeof sheet.animate==='function'){
     sheet.inert=true
     sheet.classList.add('alTurning')
     root.append(sheet)
     const anim=sheet.animate([{transform:'rotateY(0)'},{transform:'rotateY(-86deg)',filter:'brightness(.5)',offset:.72},{transform:'rotateY(-110deg)',opacity:0}],{duration:500,easing:'ease-in-out'})
     anim.onfinish=()=>sheet.remove()
   }
  }
  previousSheet=root.querySelector('.alStage')
 }
 let previousSheet
 function goBack(){
  if(scene==='cover'||visitor&&scene==='show')return switchTab('home')
  if(scene==='detail'){scene=prev;story=''}
  else if(scene==='master')scene='rewards'
  else if(scene==='pick')scene='edit'
  else if(scene==='rewards')scene='stats'
  else if(scene==='show')scene='cover'
  else scene='show'
  paint(-1)
 }
 function update(fn){
  const before=structuredClone(db())
  fn(db())
  if(!saveState())state.collector=before
 }
 function act(action){
  const [cmd,id]=action.split(':'),a=db()
  let dir=0
  if(cmd==='back')return goBack()
  if(cmd==='exit')return switchTab('album')
  if(cmd==='share'){
   if(!a.open){scene='privacy';paint();return}
   if(scene!=='privacy'){scene='privacy';paint();return}
   return share()
  }
  if(cmd==='sec'){
   sec=visible(id)?id:visitor.allowed[0];page=0;search=filter=status=''
   scene='catalog';dir=1
  }else if(cmd==='left'||cmd==='right'){
   dir=cmd==='left'?-1:1
   const dest=page+dir
   if(dest<0||dest*12>=matches().length)return
   page=dest
  }else if(cmd==='prior'||cmd==='next'){
   const rows=prev==='catalog'?matches():entries().filter(cards)
   dir=cmd==='prior'?-1:1
   const dest=rows[rows.indexOf(data.get(focus))+dir]
   if(!dest)return
   focus=dest.id
   if(prev==='catalog')page=Math.floor(rows.indexOf(dest)/12)
  }else if(cmd==='item'){
   if(scene==='detail')return
   if(scene==='pick'){
    const arr=picks(choose.medal).map(c=>c.id),idx=arr.indexOf(id),pos=Math.min(arr.length,choose.pos)
    if(idx>=0)arr[idx]=arr[pos]
    arr[pos]=id
    update(a=>a[choose.medal?'medals':'pins']=arr.filter(Boolean))
    scene='edit'
   }else{focus=id;prev=scene;scene='detail';dir=1}
  }else if(cmd==='hof'){
   state.hofCategory='unique';openHallOfFameQuick();return
  }else if(cmd==='pin'||cmd==='medal'){
   choose={medal:cmd==='medal',pos:+id};scene='pick'
  }else if(cmd==='public')update(a=>a.open=!a.open)
  else if(cmd==='hide')update(a=>a.hidden=a.hidden.includes(id)?a.hidden.filter(k=>k!==id):[...a.hidden,id])
  else if(cmd==='bg'||cmd==='cover')update(a=>a[cmd]=+id)
  else if(cmd==='stamp')update(a=>a.stamp=action.slice(6))
  else if(cmd==='master'){setId=id;scene='master';dir=1}
  else{scene=cmd;story='';dir=1}
  paint(dir)
 }
 let touch=null,ignore=0
 root.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('.spinspace,select,input,textarea')){touch=null;return}
  touch=[e.clientX,e.clientY,e.pointerId]
 }
 root.onpointercancel=()=>{touch=null;ignore=performance.now()+240}
 root.onpointerup=e=>{
  if(!touch||touch[2]!==e.pointerId)return
  const dx=e.clientX-touch[0],dy=e.clientY-touch[1]
  touch=null
  if(Math.hypot(dx,dy)<12)return
  ignore=performance.now()+330
 }
 root.onclick=e=>{
  const button=e.target.closest('[data-do]')
  if(!button||button.disabled||performance.now()<Math.max(ignore,blocked))return
  act(button.dataset.do)
 }
 root.oninput=e=>{
  if(scene!=='catalog')return
  if(e.target.tagName==='INPUT')search=e.target.value
  else if(e.target.id==='alFilter')filter=e.target.value
  else status=e.target.value
  page=0
  byId('alPages').innerHTML=pages()
 }
 saveState()
 readGuest()
 window.addEventListener('hashchange',readGuest)
})()
