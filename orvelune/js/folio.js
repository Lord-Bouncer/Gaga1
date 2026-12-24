// Distinct materials and silhouettes, from steel to celestial foil.
const editions=[
 ['F','Сталь','#bfd5ef','#485777','M2 9L9 2H91L98 9V141L91 148H9L2 141Z'],
 ['E','Лоза','#7ff7bc','#107455','M2 15Q15 15 15 2H85Q85 15 98 15V135Q85 135 85 148H15Q15 135 2 135Z'],
 ['D','Лазурь','#ffe2a6','#247cb5','M2 12L12 2H88L98 12V138L88 148H12L2 138Z'],
 ['C','Аметист','#e7acff','#7731bf','M2 20Q2 2 20 2H80Q98 2 98 20V130Q98 148 80 148H20Q2 148 2 130Z'],
 ['A','Сапфир','#ffdfa0','#2444ad','M2 8H8V2H92V8H98V142H92V148H8V142H2Z'],
 ['S','Солнце','#fff29a','#c16a12','M2 18L6 15V7L18 2H82L94 7V15L98 18V132L94 135V143L82 148H18L6 143V135L2 132Z'],
 ['SS','Рубин','#ff98aa','#961339','M2 16L16 2H84L98 16V134L84 148H16L2 134Z'],
 ['SSS','Созвездие','#99ffff','#977aff','M2 18Q12 12 18 2H82Q88 12 98 18V132Q88 138 82 148H18Q12 138 2 132Z'],
 ['UR','Небесные врата','#ffe599','#bd69de','M2 22Q14 20 14 8L22 2H78L86 8Q86 20 98 22V128Q86 130 86 142L78 148H22L14 142Q14 130 2 128Z'],
 ['SP','Разлом миров','#ffe3aa','#5361d9','M2 14L14 2H86L98 14V136L86 148H14L2 136Z']
]
function levelSeal(lvl,stars,large){
 const progress=large?[0,1,2,3,4].map(i=>{
   const angle=(i-2)*29*Math.PI/180
   return `<i class="${i<stars?'lit':''}" style="left:${50+35*Math.sin(angle)}%;top:${50-31*Math.cos(angle)}%">${i<stars?'★':'☆'}</i>`
 }).join(''):'★'+stars
 return `<span class="lvSeal ${lvl>=100?'triple ':''}${large?'expanded':''}" aria-label="${stars} из 5 звёзд, уровень ${lvl}"><span class="arcStars">${progress}</span><span class="lvText">${lvl}</span></span>`
}
function renderFramedCard(card,opts={}){
 const largeArt=opts.size==="lg" || (card.rank==="SP" && (globalThis.devicePixelRatio||1)*Math.min(innerWidth,520)*.34>512)
 const rank=card.rank,el=ELEMENTS[card.element],count=state.owned[card.id]||0
 const [,title,tint,shade]=editions[RANK_KEYS.indexOf(rank)]
 const lvl=opts.customLvl??getCardLevel(card.id)
 const stars=starCount(card,lvl)
 const tag=opts.onclick?'button':'div'
 return `<${tag} class="fcard collectible ${stars===5?'perfect':''} r-${rank} size-${opts.size||'md'} ${opts.forceUnlocked||count?'':'locked'}" style="--metal:${tint};--jewel:${shade};--element:${el.color}" aria-label="${card.name}, ${rank}, ${el.name}, уровень ${lvl}, звёзд ${stars} из 5" ${opts.onclick?`onclick="${opts.onclick}"`:''}>
 <span class="print" style="--lift:${card.male?soulForms.get(card.id).lift:[4,3,5,5,4,4,3,4,4,5,5,4,6,5,6,7,5,7,7,8,11,11,10,7,10,8,6][card.art]??card.lift??(card.art===33?9:5)}%;--bleed:url(${new URL(".",document.baseURI).href}${cardImage(card,largeArt)})">${renderCharacterArt(card,largeArt)}</span>
 <img class="rankFrame" alt="" src="art/frames/${rank}.${rank==='SP'?'svg':'webp'}">
 <span class="cardPlinth">
  <span class="elementSeal" role="img" aria-label="${el.name}" title="${el.name}"><svg aria-hidden="true" viewBox="0 0 104 104"><use href="art/card-emblems.svg?v=sp5#gem-${card.element}"/></svg></span>
  ${card.male?`<img class="cardTitle" alt="" src="art/souls/${card.id}-title.svg?v=nikt">`:`<svg class="cardTitle" viewBox="0 0 376 86" aria-hidden="true"><use href="art/card-emblems.svg?v=sp5#name${card.art}" fill="url(#cardLetterGold)"/></svg>`}
  ${levelSeal(lvl,stars,opts.size==='lg')}
 </span>
 ${opts.showDup&&count>1?`<span class="stockFlag" aria-label="Дубли: ${count-1}">${ico('cards',11)}${count-1}</span>`:''}</${tag}>`
}
function viewer(c){
 const i=RANK_KEYS.indexOf(c.rank)
 return `<div class="exhibit"><div class="spinspace" aria-label="Проведи пальцем, чтобы повернуть карту">
 <div class="slab" style="--metal:${editions[i][2]};--jewel:${editions[i][3]}"><div class="recto">${renderFramedCard(c,{forceUnlocked:true,size:'lg'})}</div>
 <div class="verso"><img decoding="async" alt="Рубашка ${c.rank} · ORVELUNE" src="art/backs/${c.rank==='SP'?c.id:c.rank}.webp"></div>
 <i class="core"></i></div></div>
 <div class="inspect"><button data-flip>↻ Перевернуть</button>${soulButton(c)}</div></div>`
}
function lowMotion(){
 return state.settings.light || matchMedia('(prefers-reduced-motion: reduce)').matches
}
function mountViewer(scene=document.querySelector('#cardModal .spinspace')){
 const slab=scene.querySelector('.slab'),wrap=scene.parentElement
 let angle=0,drag=null
 function draw(tilt=0,glint=50){
   const back=Math.cos(angle*Math.PI/180)<0
   wrap.querySelector('[data-flip]').setAttribute('aria-pressed',String(back))
   slab.style.transform=`rotateX(${tilt}deg) rotateY(${angle}deg)`
   slab.style.setProperty('--beam',glint+'%')
 }
 scene.onpointerdown=e=>{
  if(drag||!e.isPrimary||e.button>0)return
  scene.setPointerCapture(e.pointerId)
  slab.classList.add('held')
  drag={x:e.clientX,y:e.clientY,a:angle}
 }
 scene.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=(e.clientX-drag.x)/scene.clientWidth
  angle=drag.a+(lowMotion()?(Math.abs(dx)>.22?Math.sign(dx)*180:0):dx*245)
  draw(lowMotion()?0:Math.max(-14,Math.min(14,(drag.y-e.clientY)*.38)),Math.max(0,Math.min(100,50+dx*100)))
 }
 scene.onlostpointercapture=()=>{
   drag=null;slab.classList.remove('held')
   angle=Math.round(angle/180)*180;draw()
 }
 wrap.querySelector('[data-flip]').onclick=()=>{angle+=180;draw()}
}
function openCardModal(id){
 const c=heroBy(id)
 if(!c)return
 const qty=state.owned[id]||0, lvl=getCardLevel(id),r=RANKS[c.rank],el=ELEMENTS[c.element]
 const cost=trainingCost(c),{copiesNeeded,maxed}=getCardUpgradeCost(c)
 const panel=byId('cardModalContent')
 panel.innerHTML=`<header class="folio-head"><div><strong>${c.name}</strong><small>${c.role}&nbsp;·&nbsp;${c.rank}</small></div><button class="dismiss" aria-label="Закрыть" onclick="hideModal('cardModal')">×</button></header>
 <section class="folio-scroll">${viewer(c)}
 ${qty?armSlot(c):""}<div class="ancestry">${c.race}${c.age?' · '+c.age+' г.':''}<span>${ico(el.icon,16,el.color)} ${el.name} · +${Math.round((getElementMult(c.element,el.beats)-1)*100)}% против стихии «${ELEMENTS[el.beats].name}»</span></div>
 <button class="path03" onclick="journey('card','${id}')">${roleNames[c.combatRole]} · ${talentNames[c.talentId]} ›</button><div class="numbers">${metric('swords','Сила',formatNum(getCardPower(c)))}${metric('star','Тренировка',state.progress.train)}${metric('cards','Дубли',Math.max(0,qty-1))}</div>
 <div class="levelLine"><i style="width:${100*lvl/r.maxLvl}%"></i></div><div class="training">${stat('star',`Ур. ${lvl} / ${r.maxLvl}`)} <span>Предел силы ${formatNum(getCardPower(c,r.maxLvl))}</span></div>
 ${qty&&!maxed?`<div class="price"><strong>${formatNum(getCardPower(c))} → ${formatNum(getCardPower(c,lvl+1))} <em>+${formatNum(getCardPower(c,lvl+1)-getCardPower(c))}</em></strong>
 <div>${stat('cards',cost.training+' опыта')}　${stat('coin',formatNum(cost.total))}</div>
 ${state.progress.train<cost.training?`<small class="shortfall">Нужно ещё ${cost.training-state.progress.train} опыта тренировки</small>`:''}
 ${state.coins<cost.total?`<small class="shortfall">Не хватает ${formatNum(cost.total-state.coins)} монет</small>`:''}</div>`:qty?'MAX · Высший уровень':'Пока нет в коллекции'}</section>
 <div class="actions">${qty?`<button class="btn" onclick="chooseHero('${id}')">${ico('heart',17)} В лобби</button>
 <button class="btn btn-primary" ${maxed||state.progress.train<cost.training||state.coins<cost.total?'disabled':''} onclick="upgradeCardLevel('${id}')">${maxed?'Максимум':'Улучшить'}</button>`:`<button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs');selectPack('${c.rank}')">К пакам ${c.rank}</button>`}</div>`
 byId('cardModal').classList.add('open')
 mountViewer()
}
function metric(icon,label,value){
 return `<div><small>${label}</small><strong>${stat(icon,value)}</strong></div>`
}
function stat(icon,value){
 return `<span class="stat">${ico(icon,17)}${value}</span>`
}

document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${editions.map(([rank,,metal,jewel])=>`<linearGradient id="forge-${rank}" x1="0" x2="1" y1=".1" y2=".75">${[metal,'#fff9ce',jewel,metal,'#fffce2',jewel,metal].map((c,i)=>`<stop offset="${i/6}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs></svg>`)

// Facets and highlights share the same silhouette in every card size.
const gemCut={
 fire:['M15 1C25 7 19 13 24 15L26 10Q36 25 17 31Q0 30 4 15L8 19Q7 11 15 1Z','M16 12Q18 19 22 22Q23 27 16 30Q8 26 13 20Z'],
 water:['M16 1C14 8 4 15 5 21A11 10 0 0 0 27 21C27 15 19 8 16 1Z','M16 6L9 21L16 28L13 20Z'],
 nature:['M29 3C28 25 19 31 7 25C-1 9 15 8 29 3Z','M27 6L7 25L20 17L14 18Z'],
 light:['M16 1L19 10L27 5L22 13L31 16L22 19L27 27L19 22L16 31L13 22L5 27L10 19L1 16L10 13L5 5L13 10Z','M16 6L21 16L16 26L11 16Z'],
 dark:['M20 2C-4 0 -3 32 17 30Q27 29 30 19C18 27 7 10 20 2Z','M23 4L25 10L31 12L25 14L23 20L21 14L15 12L21 10Z']
}
function cardGem(el){
 const [body,shine]=gemCut[el.id]
 return `<svg viewBox="0 0 32 32" role="img" aria-label="${el.name}"><path fill="${el.color}" stroke="#fff1bc" stroke-width=".8" d="${body}"/><path fill="#fff9cd" d="${shine}"/></svg>`
}
