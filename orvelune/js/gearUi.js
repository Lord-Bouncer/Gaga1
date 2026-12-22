const kitOwn=()=>CARDS_DB.filter(c=>state.owned[c.id]>0)
function kitHero(){const owned=kitOwn();return owned.find(c=>c.id===state.kit.preferred)||owned.find(c=>c.id===state.favorite)||owned[0]}
const kitAvatar=c=>`<img class="kgFace" loading="lazy" decoding="async" alt="${c.name}" src="${cardImage(c,false)}">`
const kgBtn=(title,fn,primary=false,enabled=true)=>`<button class="kgBtn ${primary?'kgGold':''}" onclick="${fn}" ${enabled?'':'disabled'}>${title}</button>`
const kgOptions=(rows,current)=>rows.map(([k,title])=>`<option value="${k}" ${current==k?'selected':''}>${title}</option>`).join('')
let kgBack=null
function kgSheet(title,html,back){
 sheet(title,`<div class="kg">${html}</div>`)
 box35.classList.add('inGear')
 kgBack=back
 if(back)box35.querySelector('header').insertAdjacentHTML('afterbegin','<button aria-label="Назад" onclick="kgBack()">‹</button>')
}
box35.addEventListener('cancel',e=>{
 if(box35.classList.contains('inGear')&&kgBack){e.preventDefault();kgBack()}
})
function kitSummary(slots){
 const n=kitCounts(slots)
 const list=Object.keys(n).sort((a,b)=>n[b]-n[a])
 return list.filter((s,i)=>!i||n[s]>=2).map(s=>kitSets.find(a=>a[0]===s)[1]+' · '+n[s]+'/4').join(' / ')||'Нет комплекта'
}
function kitIcon(m,on=false){
 if(m?.set)return kitMini(m,null,on)
 if(!m)return '<span class="kgOrb kgEmpty">+</span>'
 return `<span class="kgOrb ${on?'resonate':''} metal${m.rank}">${m.slot?
 `<i style="background-image:url(art/kits/${m.atlas}.webp);background-position:${m.tile%3*50}% ${Math.floor(m.tile/3)*100/3}%"></i>`:armArt(m,'kgSword')}</span>`
}
function kitCost(m,x){
 const k=x.stars-1
 return {d:[1,2,3,5][k],price:(m.slot?200:1000)*[1,3,8,20][m.rank-1]*[1,2.5,5,10][k]}
}
function kitCanRaise(m,x){
 const {d,price}=kitCost(m,x)
 return x.stars<5&&kitBook(m).duplicates>=d&&state.coins>=price
}
const newShelf=()=>({slot:'',rank:'',set:'',element:'',search:'',status:'',order:'rank'})
const shelves=[newShelf(),newShelf()]
function resetShelf(weapon){shelves[+weapon]=newShelf()}
function shelfFilter(weapon){
 const f=shelves[+weapon]
 const select=(name,label,opts)=>`<label>${label}<select name="${name}">${kgOptions(opts,f[name])}</select></label>`
 const rank=select('rank','Ранг',gradeW.map((n,i)=>[i||'',n||'Все ранги']))
 const type=weapon?select('element','Стихия',[['','Любая'],...Object.entries(ELEMENTS).map(([k,e])=>[k,e.name]),['all','Универсальное']]):
 select('slot','Тип',[['','Все типы'],...kitSlots.slice(1).map((n,i)=>[i+1,n])])+select('set','Комплект',[['','Все комплекты'],['none','Без комплекта'],...kitSets])
 kgSheet('Поиск и фильтры',`<form class="shelfFilters" onsubmit="event.preventDefault();applyShelf(this,${weapon})">
 <input name="search" aria-label="Поиск" placeholder="Название предмета" maxlength="60">
 ${type}${rank}${select('status','Наличие',['Все','Получено','Свободно','Надето','Можно улучшить','Не получено','На выбранном герое'].map((n,i)=>[i||'',n]))}
 <button class="kgBtn kgGold">Показать</button></form>`+kgBtn('Сбросить',`resetShelf(${weapon});box35.close();renderShelf(${weapon},true)`))
 box35.querySelector('input').value=f.search
}
function applyShelf(form,weapon){
 Object.assign(shelves[+weapon],Object.fromEntries(new FormData(form)))
 box35.close();renderShelf(weapon,true)
}
function kitGrid(c,only=null,weapon=only===0){
 const f=shelves[+weapon]
 const items=(weapon?arsenal:kitItems).map(m=>{
  const copies=kitCopies(m),owned=copies.length>0,free=copies.filter(a=>!a.equippedBy).length
  const i=copies.findIndex(a=>c&&a.equippedBy===c.id)
  const priority=i>=0?0:free?1:owned?2:3
  const idx=i>=0?i:free?copies.findIndex(a=>!a.equippedBy):0
  return {m,copies,free,idx,priority,x:copies[idx]}
 }).filter(({m,priority,free,copies})=>{
  if(only!==null)return (m.slot||0)===only&&copies.length
  return (!f.slot||m.slot==f.slot)&&(!f.rank||m.rank==f.rank)&&(!f.element||m.element===f.element)&&(!f.set||(m.set||'none')===f.set)&&m.name.toLowerCase().includes(f.search.trim().toLowerCase())&&
   [true,priority<3,free,copies.length>free,copies.some(a=>kitCanRaise(m,a)),priority===3,priority===0][+f.status]
 }).sort((a,b)=>Number(!a.x)-Number(!b.x)||(f.order==='stars'?(b.x?.stars||0)-(a.x?.stars||0):f.order==='free'?Number(!a.free)-Number(!b.free):0)||b.m.rank-a.m.rank)
 if(!items.length)return only===null?kgBtn('Ничего не найдено · Сбросить',`resetShelf(${weapon});renderShelf(${weapon},true)`):'<p>Пока нет подходящих предметов</p>'
 return '<div class="kgGrid vaultGrid">'+items.map(({m,x,idx,copies,priority})=>{
  const wearer=heroBy(x?.equippedBy)
  return `<button class="kgTile kgCardTile ${x?'':'kgLocked'}" onclick="kitDetail('${kitKey(m,idx)}','${c?.id||''}',${only!==null})" aria-label="${m.name} · ${wearer?.name||(x?'Свободно':'Не получено')}">
  ${kitMini(m,x)}${priority===0?'<i class="vaultCheck">✓</i>':wearer?kitAvatar(wearer):''}
  ${copies.length>1?'<i class="vaultCopies">×'+copies.length+'</i>':''}</button>`
 }).join('')+'</div>'
}
function renderKit(reset=false){renderShelf(false,reset)}
function renderShelf(weapon,reset=false){
 const panel=byId(weapon?'armory':'gearPane'),c=kitHero(),f=shelves[+weapon]
 const scroll=reset?0:panel.querySelector('.kgScroll')?.scrollTop||0
 const book=byId(weapon?'view-weapons':'view-kits').querySelector('.book')
 if(!book.children.length)book.innerHTML=byId('view-inventory').querySelector('.book').innerHTML
 const all=weapon?arsenal:kitItems, worn=c?kitLoad(c.id).filter(Boolean):[]
 const active=Object.entries(f).some(([k,v])=>k!=='order'&&v)
 const owner=c?`<div class="vaultOwner"><button onclick="kitPickHero()">${kitAvatar(c)}<span>${c.name}<small>Сменить персонажа ▾</small></span></button>
 <button onclick="fittingRoom('${c.id}')">Экипировка ›</button></div>
 ${worn.length?`<div class="wornList"><span>Надето</span>${worn.map(k=>`<button aria-label="Надето · ${kitModel(k).name}" onclick="kitDetail('${k}','${c.id}')">${kitMini(kitModel(k),kitCopy(k))}</button>`).join('')}</div>`:'<div class="vaultEmpty">Снаряжение отсутствует</div>'}`:kgBtn('Получить персонажа',"switchTab('packs')")
 panel.innerHTML=`<section class="kg vault">${owner}
 <div class="vaultTools"><span>Получено　${all.filter(m=>kitBook(m).owned).length} / ${all.length}</span>
 <select aria-label="Сортировка" onchange="shelves[+${weapon}].order=this.value;renderShelf(${weapon},true)">${kgOptions([['rank','По рангу'],['stars','По звёздам'],['free','Свободные']],f.order)}</select>
 <button onclick="shelfFilter(${weapon})" aria-label="Поиск и фильтры">${active?'◆ ':''}Фильтры</button></div>
 <div class="kgScroll" id="${weapon?'weaponList':'kitList'}">${kitGrid(c,null,weapon)}</div>
 <button class="vaultShop" onclick="${weapon?'armShop':'kitShop'}()">${weapon?'Лавка оружия':'Лавка снаряжения　·　'+state.kit.marks+' ✧'}　›</button></section>`
 panel.querySelector('.kgScroll').scrollTop=scroll
}
function kitPickHero(room=false,key=''){
 kgSheet('Выбрать персонажа',`<input placeholder="Имя, ранг или стихия" oninput="kgFind(this.value,${room},'${key}')"><div id="kgPeople"></div>`,room?()=>fittingRoom(kitHero().id):key?()=>kitDetail(key,kitHero()?.id):null)
 kgFind('',room,key)
}
function kgFind(q,room,key){
 byId('kgPeople').innerHTML=kitOwn().filter(c=>(c.name+' '+c.rank+' '+ELEMENTS[c.element].name).toLowerCase().includes(q.trim().toLowerCase())).map(c=>
 kgBtn(kitAvatar(c)+c.name+' · '+c.rank+(c===kitHero()?' ✓':''),`chooseKitHero('${c.id}',${room},'${key}')`)).join('')||'Ничего не найдено'
}
function chooseKitHero(id,room,key){
 if(!state.owned[id])return
 state.kit.preferred=id
 saveState()
 if(['weapons','kits'].includes(state.activeTab))renderShelf(state.activeTab==='weapons',true)
 if(room)fittingRoom(id)
 else if(key)kitDetail(key,id)
 else box35.close()
}
function kgStats(t){
 return `<div class="kgStats"><span>Сила<b>${formatNum(t.power)}</b></span><span>Крит<b>+${+(t.crit*100).toFixed(1)}%</b></span><span>Защита<b>${t.def}</b></span></div>`
}
function kitMini(m,x,on=false){
 const art=m.set?`<img loading="lazy" decoding="async" alt="" src="art/gear-fronts/${m.id}.webp">`:kitIcon(m)
 return `<span class="miniPlate metal${m.rank}${on?' attuned':''}"><span class="miniGrade">${gradeW[m.rank]}</span>${art}<span class="miniFoot">${kitSlots[m.slot||0]}${x?'<span>'+'★'.repeat(x.stars)+'</span>':''}</span></span>`
}
// Eye centres measured on the full lobby art, independently of collection crops.
const fittingEyes=[
 [40,30],[54,36],[47,21],[46,26],[52,24],[58,27],[41,28],
 [50,35],[68,25],[51,26],[53,25],[61,35],[48,15],[46,28],
 [57,40],[50,34],[56,25],[64,27],[48,22],[45,32],[50,25],
 [54,20],[52,24],[48,36],[53,23],[41,30],[52,28],null,
 [44,39],[54,43],[52,25],[48,33],[46,25],[54,33],null,[64,30],[54,31]
]
const maleEyes={a2:[47,28],d4:[45,32],f1:[43,28],f4:[52,29],ur1:[45,27],ur2:[50,31]}
function fittingPosition(c){
 const [x,y]=(c.male?maleEyes[c.id]:fittingEyes[c.art])||[50,26]
 // All source images are at least 16:9 portrait. Keep the sky above the eyes in frame.
 const w=Math.max(102,5050/Math.min(x,100-x),Math.min(146,2280/y))
 return `--side:${x}%;--eye:${y}%;--sceneSize:${w}%;--eyeLine:${Math.min(42,w*1.77*y/100)}cqw`
}
function fittingRoom(id){
 const c=heroBy(id)
 if(!c||!state.owned[id])return
 if(state.kit.preferred!==id){
  state.kit.preferred=id;saveState()
  if(['weapons','kits'].includes(state.activeTab))renderShelf(state.activeTab==='weapons',true)
 }
 const slots=kitLoad(id),t=kitStats(c),n=kitCounts(slots)
 const active=kitSets.filter(([k])=>n[k]).sort((a,b)=>n[b[0]]-n[a[0]])
 const bonuses=active.map(([k,name,,two,four])=>`<div class="vaultSet"><b>${name}</b>　${n[k]}/4<small>${n[k]===4?four:n[k]>=2?two:'За 2 предмета · '+two}</small></div>`).join('')
 kgSheet('Экипировка',`<div class="kgRoom vaultRoom">
 <button class="switchWearer" onclick="kitPickHero(true)">${kitAvatar(c)}<span>${c.name} · ${c.rank}<small>Ур. ${getCardLevel(c.id)}</small></span><b>Сменить персонажа ▾</b></button>
 <section class="kgScene" style="${fittingPosition(c)}">${heroScene(c)}
 ${[0,1,2,5,3,4].map((i,j)=>{
 const k=slots[i],piece=kitModel(k),action=k?`kitDetail('${k}','${id}',true)`:`kitPicker('${id}',${i})`
 return `<button aria-label="${kitSlots[i]} · ${piece?.name||'Свободно'}" class="kgSlot" style="top:${17+j%3*33}%;left:${j<3?11:89}%" onclick="${action}">${piece?kitMini(piece,kitCopy(k)):'<span class="miniPlate emptyPlate">＋</span>'}<span class="slotCaption">${kitSlots[i]}</span></button>`
 }).join('')}</section>
 <button class="roomPower" onclick="kitInfo('${id}')">Сила　${formatNum(t.power)}<span>Характеристики ›</span></button>
 ${bonuses||'<p>'+(slots.some(Boolean)?'Нет комплекта':'Снаряжение отсутствует')+'</p>'}
 <div class="kgActions">${kgBtn('Сборки',`kitPresets('${id}')`)}${kgBtn('Снаряжение',`box35.close();hideModal('cardModal');switchTab('kits')`,true)}</div></div>`)
}
function kitInfo(id){
 const c=heroBy(id),t=kitStats(c),n=kitCounts(kitLoad(id))
 kgSheet('Бонусы',kgStats(t)+`<p>Сила от вещей +${formatNum(t.power-baseCardPower(c))} · ${(100*(t.power-baseCardPower(c))/t.power).toFixed(1)}% из 40%<br>Крит с базой ${+((.17+t.crit)*100).toFixed(1)}%</p>`+kitSets.filter(([k])=>n[k]).map(([k,name,,two,four])=>`<article>${name} · ${n[k]}/4<p>2/4 · ${two}</p><p>4/4 · ${four}</p></article>`).join(''),()=>fittingRoom(id))
}
function kitPicker(id,slot){
 kgSheet(kitSlots[slot],kitGrid(heroBy(id),slot)+kgBtn('Перейти в лавку',slot?'kitShop()':'armShop()'),()=>fittingRoom(id,slot))
}
async function kitWear(key,id,room){
 const slots=kitLoad(id),slot=kitModel(key).slot||0
 slots[slot]=slots[slot]===key?null:key
 const ok=await kitApply([{hero:id,slots}])
 if(ok){if(room)fittingRoom(id,slot);else box35.close()}
 else if(ok===false)showToast('Проверьте доступность предмета')
}
// Populate by weapon ID when approved backs are available, e.g. {src,ratio}.
const weaponBacks=new Map()
function kitTurn(m,x){
 const back=m.set?{src:'art/gear-backs/'+m.set+'.webp',ratio:[504/862,494/864,496/806,558/844][m.rank-1]}:
 m.slot===5?{src:'art/backs/'+['','F','A','SS','UR'][m.rank]+'.webp',ratio:2/3}:weaponBacks.get(m.id)
 if(!back)return '<div class="vaultStill">'+kitMini(m,x)+'</div>'
 return `<div class="vaultViewer"><div class="spinspace" style="aspect-ratio:${back.ratio||2/3}" aria-label="Проведите пальцем, чтобы повернуть карту">
 <div class="slab" style="--metal:#e4bb70;--jewel:#575087"><div class="recto">${kitMini(m,x)}</div>
 <div class="verso"><img draggable="false" alt="Рубашка · ${m.name}" src="${back.src}"></div><i class="core"></i></div></div>
 <button data-flip aria-pressed="false">↻ Перевернуть</button></div>`
}
function kitDetail(key,id='',room=false){
 const m=kitModel(key),slot=m.slot||0,a=kitBook(m),x=kitCopy(key),copies=kitCopies(m)
 const c=heroBy(id),owner=heroBy(x?.equippedBy),on=c&&owner===c
 const back=room?()=>fittingRoom(id,slot):null
 const set=kitSets.find(s=>s[0]===m.set)
 const stars=x?.stars||1
 const args=`'${key}','${id}',${room}`
 const source=({w4_astral:'Рейды гильдии',w4_valkyrie:'Топ Арены',w4_eclipse:'Топ Башни',w3_fire:'Колесо и Башня',w1_fire:'Первый этаж Башни'})[m.id]||'Лавка оружия'
 let body=`${kitTurn(m,x)}<div class="vaultMeta"><div>${gradeW[m.rank]} · ${x?'★'.repeat(stars):'Не получено'}<p>${slot?'Сила +'+Number((m.rank*kitFactor(stars)).toFixed(2))+'%':source+' · '+(ELEMENTS[m.element]?.name||'Все стихии')}</p>
 ${x?(owner?'Носит · '+owner.name:'Свободно')+'<br>Дубли · '+a.duplicates:''}</div></div>`
 if(copies.length>1)body+='<div class="kgLinks">'+copies.map((v,i)=>kgBtn((heroBy(v.equippedBy)?.name||'№'+(i+1))+' '+v.stars+'★',`kitDetail('${kitKey(m,i)}','${id}',${room})`,x===v)).join('')+'</div>'
 body+=set?`<article>2/4 · ${set[3]}<p>4/4 · ${set[4]}</p></article>`:`<article>${slot?m.effect+' +'+ +(100*charmRate(m,stars)).toFixed(2)+'%':m.effect+' · ×'+armStats(c||{},m,1,stars).e+(c&&armStats(c,m,1,stars).r>1?' · Резонанс +20%':'')}</article>`
 if(c&&x){
  const before=kitLoad(id),after=before.slice()
  after[slot]=on?null:key
  const compare=kitStats(c,baseCardPower(c),after)
  body+=`<p>${on?'После снятия · ':''}${c.name} · ${formatNum(kitStats(c).power)} → ${formatNum(compare.power)}<br>${kitSummary(after)}</p>`+kgStats(compare)
  if(owner&&!on){
   const lost=kitLoad(owner.id)
   lost[slot]=null
   body+='<p>'+owner.name+' · '+formatNum(kitStats(owner).power)+' → '+formatNum(kitStats(owner,baseCardPower(owner),lost).power)+'<br>'+kitSummary(kitLoad(owner.id))+' → '+kitSummary(lost)+'</p>'
  }
  body+=kgBtn(on?'Снять':(before[slot]?'Заменить · ':'Надеть · ')+c.name,`kitWear(${args})`,!on)
  if(!room)body+=kgBtn('Сменить персонажа',`kitPickHero(false,'${key}')`)
 }
 if(x)body+='<details class="vaultExtras"><summary>Улучшение и копии</summary>'
 if(x&&stars<5){
  const {price,d}=kitCost(m,x)
  if(c){const next=kitLoad(id);next[slot]=key;body+='<p>После улучшения · '+(stars+1)+'★</p>'+kgStats(kitStats(c,baseCardPower(c),next,key))}
  body+=kgBtn('Улучшить · '+a.duplicates+'/'+d+' дубл. · '+formatNum(price)+' мон.',`kgSpend('raise',${args})`,!!on,kitCanRaise(m,x))
  if(state.coins<price)body+='<p>Не хватает '+formatNum(price-state.coins)+' мон.</p>'
 }
 if(copies.length===3)body+='<p>Достигнут предел · 3 копии</p>'
 if(x&&copies.length<3)body+=kgBtn('Создать копию 1★ · 1 дубль',`kgSpend('copy',${args})`,false,a.duplicates>0)
 if(copies.length===3&&copies.every(z=>z.stars===5))body+=kgBtn('Обменять дубль · +'+kgTrade(m)+' ✧',`kgSpend('trade',${args})`,false,a.duplicates>0&&kgTrade(m)>0)
 if(x)body+='</details>'
 if(!slot&&needW[m.rank])body+=kgBtn('Собрать · '+a.shards+'/'+needW[m.rank],`craftArm('${m.id}')`,false,a.shards>=needW[m.rank])
 if(!room)body+=kgBtn('Лавка',slot?`kitShop('${m.id}')`:'armShop()')
 if(room)body+=kgBtn('Сменить',`kitPicker('${id}',${slot})`)
 kgSheet(m.name,body,back)
 const scene=box35.querySelector('.vaultViewer .spinspace')
 if(scene)mountViewer(scene)
}
function kgTrade(m){return m.slot?Math.floor(kitPrices[m.rank]/4):Math.min(m.rank,10-kitDay().exchange)}
async function kgSpend(mode,key,id,room){
 const m=kitModel(key),x=kitCopy(key),a=kitBook(m),copies=kitCopies(m)
 if(!x)return
 const {d,price}=kitCost(m,x),need=mode==='raise'?d:1
 if(a.duplicates<need||mode==='raise'&&!kitCanRaise(m,x)||mode==='copy'&&copies.length>=3||
  mode==='trade'&&(copies.length!==3||!copies.every(z=>z.stars===5)||!kgTrade(m)))return
 const title=mode==='raise'?'Улучшить до '+(x.stars+1)+'★ за '+formatNum(price)+' мон.':mode==='copy'?'Создать отдельную копию 1★':'Обменять на знаки'
 if(!await gameQuestionBox(title+'? '+m.name+' · №'+(copies.indexOf(x)+1)+' · '+(heroBy(x.equippedBy)?.name||'Свободно')+'\nОстанется дублей: '+(a.duplicates-need)+'. Действие необратимо.'))return
 if(kitTransaction(()=>{
  a.duplicates-=need
  if(mode==='raise'){state.coins-=price;x.stars++}
  else if(mode==='copy'){a.extra.push({stars:1,equippedBy:null});key=kitKey(m,copies.length)}
  else{const n=kgTrade(m);state.kit.marks+=n;if(!m.slot)kitDay().exchange+=n}
 }))kitDetail(key,id,room)
}
function kitPresets(origin,team=['raid','prep'].includes(origin)){
 const id=kitHero()?.id
 const ids=origin==='raid'?raidGroup:team?state.squadOrder:[origin]
 const base=(team?'team':origin)+'/'
 const back=origin==='raid'?()=>{sheet('Подготовка к рейду','<section id="muster"></section>');renderMuster(true)}:origin==='prep'?()=>{box35.close();renderPrepModal()}:()=>fittingRoom(origin)
 let body=`<p>${ids.map(i=>heroBy(i)?.name).join(' · ')||'Сначала выберите отряд в подготовке к бою'}</p>`
 if(!['raid','prep'].includes(origin))body+=kgBtn(team?'Личные сборки':'Сборки отряда',`kitPresets('${origin}',${!team})`)
 kitNames.forEach((name,i)=>{
  const key=base+i,rows=state.kit.saved[key]
  const args=`'${origin}','${key}'`
  body+=`<article>${name}<p>${rows?rows.map(r=>(heroBy(r.hero)?.name||'Недоступно')+' · '+kitSummary(r.slots)).join('<br>'):'Свободно'}</p><div class="kgLinks">${kgBtn('Записать',`kgPresetAct('save',${args})`,false,ids.length>0&&(!team||i!==2||ids.length===3))}${rows?kgBtn('Применить',`kgPresetAct('apply',${args})`,true)+kgBtn('Очистить',`kgPresetAct('clear',${args})`):''}</div></article>`
 })
 kgSheet('Сборки · '+(team?'отряд':heroBy(origin)?.name),body,back)
}
async function kgPresetAct(action,origin,key){
 const saved=state.kit.saved,team=key.startsWith('team/'),rows=saved[key]
 if(action==='apply'){
  if(origin==='raid'&&rows.length!==3)return gameQuestionBox('Для рейда нужны три персонажа','notice')
  const used=new Set(rows.flatMap(r=>r.slots).filter(Boolean)),changes=[]
  const resolved=rows.map(({hero,slots})=>({hero,slots:slots.map(key=>{
   if(!key||kitCopy(key))return key
   const m=kitModel(key)
   const other=kitCopies(m).map((a,i)=>kitKey(m,i)).find(k=>!used.has(k)&&!kitCopy(k).equippedBy)
   if(!other)return key
   used.add(other);changes.push(m.name+' · '+kitCopy(other).stars+'★')
   return other
  })}))
  if(changes.length&&!await gameQuestionBox('Заменить недостающие экземпляры свободными копиями той же модели?\n'+changes.join('\n')))return
  const result=await kitApply(resolved,team)
  if(result===false)return gameQuestionBox('Сборка недоступна. Проверьте владельцев и копии, затем запишите её заново.','notice')
  if(result){if(origin==='raid')raidGroup=rows.map(r=>r.hero);kgBack()}
  return
 }
 if(rows&&!await gameQuestionBox(action==='save'?'Перезаписать сборку?':'Очистить только запись сборки?'))return
 const ids=origin==='raid'?raidGroup:team?state.squadOrder:[origin]
 if(kitTransaction(()=>{if(action==='save')saved[key]=kitRows(ids);else delete saved[key]}))kitPresets(origin,team)
}
function kitCheat(){
 for(const m of kitItems){kitGrant(m);kitBook(m).duplicates+=36}
 state.kit.marks+=2000
 resetShelf(false);hideModal('cheatModal');switchTab('kits')
}

// Compare with the pre-equipment formula only during the first local migration.
function kitMigrationSummary(){
 const rates=[[3,4,5,6,8],[6,8,10,12,15],[10,13,16,20,25],[15,20,25,30,40]]
 const rows=[]
 for(const m of arsenal){
  const a=kitBook(m),c=heroBy(a.equippedBy)
  if(!c)continue
  const b=baseCardPower(c),i=a.stars-1,f=[1,1.25,1.55,1.95,2.5][i]
  const before=Math.round(b+(b*rates[m.rank-1][i]/100+Math.min(m.power*f,b*.3))*armStats(c,m,b,a.stars).r)
  rows.push('<article>'+c.name+' · '+m.name+'<p>'+formatNum(before)+' → '+formatNum(getCardPower(c))+'</p></article>')
 }
 if(rows.length)kgSheet('Снаряжение','<p>Оружие, звёзды и владельцы сохранены. Теперь можно добавить четыре части брони и амулет. Вместе с оружием они дают до 40% итоговой силы.</p>'+rows.join('')+kgBtn('К снаряжению',"box35.close();switchTab('kits')",true))
}
