const arsenal=[{"id": "w1_fire", "name": "Клинок Угля", "power": 140, "crit": 3, "defense": 0, "effect": "Первая атака +6%", "rank": 1, "element": "fire"},
{"id": "w1_water", "name": "Копьё Ручья", "power": 115, "crit": 0, "defense": 60, "effect": "Входящий урон −4%", "rank": 1, "element": "water"},
{"id": "w1_nature", "name": "Нож Лозы", "power": 125, "crit": 4, "defense": 0, "effect": "Лечение 4% нанесённого урона", "rank": 1, "element": "nature"},
{"id": "w1_light", "name": "Молот Зари", "power": 110, "crit": 0, "defense": 75, "effect": "Щит 6% HP", "rank": 1, "element": "light"},
{"id": "w1_dark", "name": "Кинжал Тени", "power": 145, "crit": 2, "defense": 0, "effect": "+7% урона при HP ниже половины", "rank": 1, "element": "dark"},
{"id": "w2_fire", "name": "Посох Искры", "power": 380, "crit": 6, "defense": 0, "effect": "Горение +10%", "rank": 2, "element": "fire"},
{"id": "w2_water", "name": "Лук Прилива", "power": 340, "crit": 0, "defense": 140, "effect": "Атака врага −8% на ход", "rank": 2, "element": "water"},
{"id": "w2_nature", "name": "Кинжалы Шипа", "power": 360, "crit": 8, "defense": 0, "effect": "Лечение 8% урона", "rank": 2, "element": "nature"},
{"id": "w2_light", "name": "Алебарда Рассвета", "power": 320, "crit": 0, "defense": 180, "effect": "Щит 10% HP", "rank": 2, "element": "light"},
{"id": "w2_dark", "name": "Копьё Сумерек", "power": 400, "crit": 5, "defense": 0, "effect": "+12% урона при HP ниже половины", "rank": 2, "element": "dark"},
{"id": "w3_fire", "name": "Жезл Феникса", "power": 950, "crit": 12, "defense": 0, "effect": "При крите +20% огненного урона", "rank": 3, "element": "fire"},
{"id": "w3_water", "name": "Кристальный Лук", "power": 880, "crit": 0, "defense": 320, "effect": "20% шанс заморозки: урон врага −35% на ход, без пропуска хода", "rank": 3, "element": "water"},
{"id": "w3_nature", "name": "Клинки Изумрудного Ветра", "power": 920, "crit": 14, "defense": 0, "effect": "Лечение команды 5% урона", "rank": 3, "element": "nature"},
{"id": "w3_light", "name": "Секира Соляриса", "power": 850, "crit": 0, "defense": 420, "effect": "Входящий урон −12%", "rank": 3, "element": "light"},
{"id": "w3_dark", "name": "Гримуар Бездны", "power": 1020, "crit": 10, "defense": 0, "effect": "Игнор 15% защиты", "rank": 3, "element": "dark"},
{"id": "w4_astral", "name": "Астральный Клинок", "power": 2800, "crit": 20, "defense": 0, "effect": "+25% урона по боссам, +10% силы команды только в гильдейском рейде", "rank": 4, "element": "all"},
{"id": "w4_valkyrie", "name": "Копьё Валькирии", "power": 2500, "crit": 0, "defense": 950, "effect": "Первый смертельный удар оставляет 1 HP и щит 25%", "rank": 4, "element": "all"},
{"id": "w4_eclipse", "name": "Корона Затмения", "power": 2650, "crit": 18, "defense": 0, "effect": "Каждая третья собственная атака удваивает критический множитель (предел 2,5)", "rank": 4, "element": "all"},
{"id": "w4_eternity", "name": "Меч Вечной Луны", "power": 2400, "crit": 15, "defense": 640, "effect": "+15% урона, лечение 10% HP каждый второй собственный ход", "rank": 4, "element": "all"},
{"id": "w4_chronos", "name": "Песочница Хроноса", "power": 2550, "crit": 16, "defense": 500, "effect": "+10 п.п. крита команды первые три раунда", "rank": 4, "element": "all"}]
const gradeW=['','I','II','III','IV'],needW=[0,0,50,80,100],wpct=[[3,4,5,6,8],[6,8,10,12,15],[10,13,16,19,21],[15,18,21,23,25]]
const utcDay=()=>Math.floor(Date.now()/86400000)
const weaponsById=new Map(arsenal.map(w=>[w.id,w]))
const armBy=id=>weaponsById.get(id)
const bag=w=>{if(!state.weapons)initArms(state);return state.weapons[w.id]},gear=c=>arsenal.find(w=>kitCopies(w).some(x=>x.equippedBy===c.id))
function initArms(s,p=s){
 p={...p};const owners=new Set(),book={}
 for(const w of arsenal){
  const a=p.weapons?.[w.id]||{},valid=a.owned&&s.owned[a.equippedBy]&&heroBy(a.equippedBy)&&!owners.has(a.equippedBy)
  if(valid)owners.add(a.equippedBy)
  book[w.id]={owned:!!a.owned,stars:Math.min(5,Math.max(1,a.stars|0)),duplicates:Math.max(0,a.duplicates|0),shards:Math.max(0,a.shards|0),equippedBy:valid?a.equippedBy:null,bought:a.bought|0}
 }
 s.weapons=book
 if(s.tower.maxFloor>=1||s.tower.floor>1)book.w1_fire.owned=true
 restoreKit(s,p)
}
function grantArm(w,n=0){
 const a=bag(w)
 if(n)a.shards+=n
 else if(a.owned)a.duplicates++
 else a.owned=true
 return w.name+(n?' · осколки +'+n:'')
}
function armStats(c,w,b,s){
 if(!w)return {power:b,crit:0,def:0,e:0}
 const k=(s||bag(w).stars)-1,m=[1,1.25,1.55,1.95,2.5][k],r=w.rank===4||w.element===c.element?1.2:1
 const raw=(b*wpct[w.rank-1][k]/100+Math.min(w.power*m,b*.05))*r
 return {id:w.id,r,raw,power:Math.round(b+raw),crit:w.crit*m*r/100,def:Math.round(w.defense*m*r),e:[1,1.15,1.3,1.5,1.8][k]}
}
function getCardPower(c,l=null){return kitStats(c,baseCardPower(c,l)).power}
function armDrop(f){
 if(f===1)return grantArm(armBy('w1_fire'))
 const j=(Math.random()<.3?10:5)+Math.floor(Math.random()*5)
 return grantArm(arsenal[j],f%10===0?15:f%5===0?10:3+Math.floor(Math.random()*5))
}
function armFighter(c){
 const b=baseCardPower(c),a=kitStats(c,b)
 return {arm:a,base:b,ward:Math.round(a.power*4.4*a.e*({w1_light:.06,w2_light:.1}[a.id]||0))}
}
const box35=byId('ledgerBox')
function sheet(title,html){
 box35.classList.remove('inGear');box35.innerHTML=`<header><strong>${title}</strong><button onclick="box35.close()" aria-label="Закрыть">×</button></header>${html}`
 if(!box35.open)box35.showModal()
 box35.scrollTop=0
}
function act(label,fn,enabled=true,primary=false){
 return `<button class="btn ${primary?'btn-primary':''}" ${enabled?'':'disabled'} onclick="${fn}">${label}</button>`
}
// Source WebPs are 543×724. Each tuple is the visible item's bounds and
// the last safe scanline before the next tile. Keep a single viewport in all menus.
const weaponBounds={
 w1_fire:[54,68,494,612,673],w1_water:[44,31,517,644,655],
 w1_nature:[70,34,491,652,715],w1_light:[63,73,470,596,621],w1_dark:[79,86,501,578,712],
 w2_fire:[49,28,512,633,665],w2_water:[54,19,518,645,655],
 w2_nature:[88,15,474,650,713],w2_light:[49,24,520,616,622],w2_dark:[27,32,520,597,630],
 w3_fire:[50,0,526,647,714],w3_water:[45,0,493,589,714],
 w3_nature:[37,23,494,666,714],w3_light:[32,0,515,641,714],w3_dark:[17,15,525,543,714],
 w4_astral:[37,0,531,656,714],w4_valkyrie:[6,0,532,591,714],
 w4_eclipse:[6,69,537,568,714],w4_eternity:[20,0,520,653,714],w4_chronos:[13,0,525,590,714]
}
function armArt(w,cls='armIcon'){
 const [l,t,r,b,cut]=weaponBounds[w.id]
 const scale=Math.min(490/(r-l),656/(b-t))
 const x=(543-(r+l)*scale)/2,y=(724-(b+t)*scale)/2
 return `<svg class="weaponView ${cls}" viewBox="0 0 543 724" role="img" aria-label="${w.name}">
 <rect width="543" height="724" fill="#05081b"/>
 <svg x="${x}" y="${y}" width="${543*scale}" height="${cut*scale}" viewBox="0 0 543 ${cut}" overflow="hidden">
 <image href="weapons/${w.id}.webp" width="543" height="724" style="--fade:${t?8:44}px;--end:${cut}px"/>
 </svg></svg>`
}
function armSlot(c){
 const w=gear(c)
 return `<button class="armSlot" onclick="fittingRoom('${c.id}')">${w?armArt(w):navigationEmblem('battle')}<span>Экипировка${w?'<small>'+w.name+' · '+kitCopy(kitLoad(c.id)[0]).stars+'★</small>':''}</span> ›</button>`
}
function canRaise(w){return kitCopies(w).some(x=>kitCanRaise(w,x))}
function afterArm(id){
 saveState();renderActiveView()
 if(id&&byId('cardModal').classList.contains('open'))openCardModal(id)
}
function craftArm(id){
 const w=armBy(id),a=bag(w),n=needW[w.rank]
 if(!n||a.shards<n)return
 a.shards-=n;grantArm(w);afterArm();armDetail(id);haptic('success')
}
function armDetail(id,cid=''){
 const m=armBy(id)
 const current=cid&&kitLoad(cid)[0]
 kitDetail(current&&kitModel(current)===m?current:kitKey(m),cid||kitHero()?.id)
}
function offers(){
 const day=utcDay()
 return [0,5,10,15].map((k,i)=>({w:arsenal[k+(day+i)%5],price:[1000,1500,4000,7500][i],count:[0,10,10,5][i]}))
}
function buyArm(id){
 const o=offers().find(o=>o.w.id===id)
 if(!o||state.coins<o.price||bag(o.w).bought===utcDay())return
 state.coins-=o.price;bag(o.w).bought=utcDay();grantArm(o.w,o.count);afterArm()
}
function armShop(){
 if(box35.open)box35.close()
 if(byId('cardModal').classList.contains('open'))hideModal('cardModal')
 shopSection='weapons'
 state.battleTab='shop'
 battlePositions.set('shop',0)
 switchTab('battle')
}
function armOffers(){
 return '<p class="stockTime">Обновление в 00:00 UTC</p>'+offers().map(({w,price,count})=>{
 const sold=bag(w).bought===utcDay()
 return `<article class="stockRow">${armArt(w,'stockArt')}<div>${w.name}<small>${gradeW[w.rank]} · ${count?count+' осколков':'Оружие'}</small></div>
 <button class="bt-buy" onclick="buyArm('${w.id}')" ${sold||price>state.coins?'disabled':''}>${sold?'Куплено':'<small>Купить</small><span>'+ico('coin',15)+formatNum(price)+'</span>'}</button></article>`
 }).join('')
}
function jewel(id){
 const el=ELEMENTS[id]
 return `<span class="facetGem" title="${el?.name||'Все стихии'}" style="--shineGem:${el?.color||'#ffd982'}">${el?cardGem(el):'<svg viewBox="0 0 32 32" role="img" aria-label="Все стихии"><path fill="#fff5c3" d="M16 0L20 12 32 16 20 20 16 32 12 20 0 16 12 12Z"/><path fill="#e1a553" d="M16 0V16L12 12M32 16H16L20 12M16 32V16L20 20M0 16H16L12 20"/></svg>'}</span>`
}
function relicInfo(w){
 return `<span class="relicInfo"><b>${gradeW[w.rank]}</b>${jewel(w.element)}<span>${'★'.repeat(bag(w).stars)}</span></span>`
}
function showRelic(w){
 const a=bag(w),c=heroBy(kitCopies(w).find(x=>x.equippedBy)?.equippedBy)
 return `<button class="ownedRelic" data-weapon="${w.id}" onclick="armDetail('${w.id}')">${armArt(w,'showArt')}
 <span class="showCopy"><strong>${w.name}</strong>${relicInfo(w)}
 <span class="wearer">${c?renderCharacterArt(c)+c.name:'Не надето'}<span>${canRaise(w)?'↑ ':''}›</span></span></span></button>`
}
let armRank='',armEl='',armState='all',selectedArm=''
const armTabs={all:'Все',worn:'Надето',free:'Свободно',raise:'К улучшению'}
function weaponEntry(w){
 const a=bag(w),n=needW[w.rank]
 const status=a.owned?'★'.repeat(a.stars):n?(a.shards>=n?'Собрать':a.shards+'/'+n):'Детали'
 const selection=a.owned?`data-arm="${w.id}" aria-pressed="${selectedArm===w.id}"`:''
 return `<button class="relicCard ore${w.rank}" ${selection} aria-label="${w.name}, ${gradeW[w.rank]}, ${status}" onclick="${a.owned?'selectArm':'armDetail'}('${w.id}')">
 <b>${gradeW[w.rank]}</b>${jewel(w.element)}${armArt(w,'relicArt')}
 <small>${status}</small></button>`
}
function selectArm(id){
 const w=armBy(id)
 if(!w||!bag(w).owned)return
 selectedArm=id
 byId('showcase').innerHTML=showRelic(w)
 for(const tile of byId('armory').querySelectorAll('[data-arm]')){
  tile.setAttribute('aria-pressed',String(tile.dataset.arm===id))
 }
}
function renderArsenal(reset=false){
 const panel=byId('armory'),scroll=reset?0:panel.scrollTop
 byId('view-weapons').querySelector('.book').innerHTML=document.querySelector('#view-inventory .book').innerHTML
 const opts=(rows,v)=>rows.map(([k,n])=>`<option value="${k}" ${v==k?'selected':''}>${n}</option>`).join('')
 const list=arsenal.filter(w=>(!armRank||w.rank==armRank)&&(!armEl||w.element===armEl)).reverse()
 const owned=list.filter(w=>{
  const a=bag(w)
  return a.owned&&(armState==='all'||(armState==='worn'&&kitCopies(w).some(x=>x.equippedBy))||(armState==='free'&&kitCopies(w).some(x=>!x.equippedBy))||(armState==='raise'&&canRaise(w)))
 })
 const locked=armState==='all'?list.filter(w=>!bag(w).owned):[]
 const current=owned.find(w=>w.id===selectedArm)||owned[0]
 selectedArm=current?.id||''
 byId('armory').innerHTML=`<button class="gearEntry" onclick="openEquipment()">${navigationEmblem('battle')} Экипировка <span>›</span></button>
 <div class="relicTools"><strong>${arsenal.filter(w=>bag(w).owned).length}/${arsenal.length}</strong>
 <select aria-label="Ранг" onchange="armRank=this.value;renderArsenal(true)">${opts(gradeW.map((n,i)=>[i||'',n||'Ранг']),armRank)}</select>
 <select aria-label="Стихия" onchange="armEl=this.value;renderArsenal(true)">${opts([['','Стихия'],...Object.entries(ELEMENTS).map(([k,e])=>[k,e.name]),['all','Все стихии']],armEl)}</select>
 </div>
 <div class="armFocus">
 <div id="showcase" aria-live="polite">${current?showRelic(current):''}</div>
 <div class="armTabs">${Object.entries(armTabs).map(([key,title])=>`<button aria-pressed="${armState===key}" onclick="armState='${key}';renderArsenal(true)">${title}</button>`).join('')}</div>
 </div>
 ${owned.length?`<div class="relicGrid">${owned.map(weaponEntry).join('')}</div>`:'<p class="stockTime">Нет подходящего оружия</p>'}
 ${locked.length?`<h3 class="goldRule">Не получено</h3><div class="relicGrid">${locked.map(weaponEntry).join('')}</div>`:''}`
 panel.scrollTop=scroll
}
journeys.arms=['Оружие']
for(const [k,n] of [1,3,5,10,15,20,1,3,5,1,3,5].entries()){
 const desc=k<6?'Собери оружие':k<9?'Надень оружие':'Улучши до 5★'
 ACHIEVEMENTS.push({id:'arm_'+k,type:'arms',title:['Первый клинок','Три реликвии','Кузница','Арсенал','Знаток стали','Оружейник','К бою','Снаряжение','Гвардия','Искра','Позолота','Мастер ковки'][k],desc,target:n,coins:n*200,read:()=>arsenal.filter(w=>k<6?bag(w).owned:k<9?kitCopies(w).some(x=>x.equippedBy):kitCopies(w).some(x=>x.stars===5)).length})
}
function arenaRating(){
 return Math.round(guildBuff('arena')*getTopSquad().reduce((sum,c)=>{
  const b=baseCardPower(c),t=kitStats(c,b)
  return sum+Math.round(t.power*(1+t.crit*.45+Math.min(.6,t.def/(t.def+.15*b))*.5+t.e*.04))
 },0))
}
function awardStandings(week){
 for(const [key,value,id] of [['tower',state.tower.maxFloor,'w4_eclipse'],['season',state.arena.trophies,'w4_valkyrie']]){
  const place=HOF_RIVALS.filter(x=>x[key]>=value).length+1
  if(place<=3)mailReward('ladder-'+key+week,0,place===1?0:35,null,id,place===1)
 }
}
// Full lobby art. Each entry is [width in % of the stage, eye line in % of the original].
// Anchor eyes at (69%,36%) regardless of the phone's aspect ratio.
const fittingFocus=[
 [104,29],[88,36],[108,21],[96,26],[102,23],[110,27],
 [100,28],[88,35],[110,24],[106,25],[100,24],[99,34],
 [95,15],[138,28],[90,40],[94,34],[95,25],[100,25],
 [100,21],[100,32],[99,25],[105,20],[102,24],[92,35],
 [97,25],[102,28],[97,26]
]
function openEquipment(){
 const current=armBy(selectedArm)
 const wearer=current&&heroBy(kitCopies(current).find(x=>x.equippedBy)?.equippedBy)
 const c=wearer||favorite()||CARDS_DB.find(card=>state.owned[card.id])
 if(c)fittingRoom(c.id)
 else showToast('Сначала получи карту из пака')
}
