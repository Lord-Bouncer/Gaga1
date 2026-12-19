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
 ['UR','Небесные врата','#ffe599','#bd69de','M2 22Q14 20 14 8L22 2H78L86 8Q86 20 98 22V128Q86 130 86 142L78 148H22L14 142Q14 130 2 128Z']
]
function trimArt(rank){
 const n=RANK_KEYS.indexOf(rank), d=editions[n][4]
 const pattern=[
 'M5 18V6H17M8 13V9H13',
 'M5 26Q4 6 25 5Q17 16 6 16Q13 7 19 7',
 'M4 23L8 9L23 4L12 12Z',
 'M4 25Q6 5 25 4Q6 15 14 16Q21 14 14 10',
 'M4 20L14 5H30L14 9L8 20L18 11',
 'M5 28Q5 5 28 5L12 10L8 22L17 13L7 15',
 'M5 26L9 9L26 5L12 12Z M6 18L18 6',
 'M5 32L9 19L5 11L17 9L30 5M8 19L17 9L13 14',
 'M4 32Q4 11 22 5L34 4L18 9Q13 18 8 13L6 24L16 14Q6 27 4 32'
 ][n]
 const metal=`url(#forge-${rank})`
 const motifs=[
 'M3 16L4 4L16 3L6 6Z',
 'M3 23Q17 20 9 10Q7 19 3 23M10 9Q20 17 23 3Q19 7 10 9',
 'M2 32L5 12L9 8L6 21ZM8 9L12 5L32 2L21 6Z',
 'M2 35Q3 10 16 15C24 10 16 4 14 9C20 10 18 13 14 12Q3 9 2 35',
 'M2 34L5 14L10 6L17 4L13 8L9 14L7 24L6 17ZM4 5L11 3L5 10Z',
 'M3 30L3 10L10 3L30 3L12 6L7 11ZM5 21L13 12L9 20L7 18ZM21 5L12 13L20 9L18 7Z',
 'M2 39Q8 19 13 20Q5 16 8 11Q12 15 16 13Q13 7 5 5Q2 12 6 20Z',
 'M2 32L5 22L5 8L10 5L22 5L32 2L23 7L13 7L7 13L7 23ZM6 15L15 6L14 12L9 16Z',
 'M2 35Q6 16 4 4Q18 7 33 2Q27 8 15 8L24 9Q22 12 12 11L17 13Q15 16 9 14L10 22L7 18Q8 29 2 35Z'
 ]
 return `<svg class="engraving"  viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
 <path d="${d}" fill="none" stroke="${metal}" stroke-width="1.25"/>
 <path d="M4 23V127M96 23V127M22 4H78M22 146H78" fill="none" stroke="#fff1b7" stroke-width=".58"/>
 ${['','translate(100 0) scale(-1 1)','translate(0 150) scale(1 -1)','translate(100 150) scale(-1 -1)'].map(t=>`<g transform="${t}">
 <path d="${pattern}" fill="#15112c99" stroke="${metal}" stroke-width="1"/>
 <path d="M3 32C2 12 12 1 32 3C10 1 1 10 3 32M4 21Q10 19 11 12Q6 13 4 21M13 11Q18 11 22 4Q15 6 13 11M8 8Q3 7 3 3Q7 3 8 8" stroke="#fff1b1" stroke-width=".45" fill="url(#rim)"/>
 <path d="M8 3L9 7L14 8L9 9L8 14L7 9L3 8L7 7Z" fill="#fff3b1"/>
 <path d="${motifs[n]}" fill="${metal}" stroke="#fff4b1" stroke-width=".34"/>
 <path d="M5 5L9 6L10 10L6 9Z" fill="var(--jewel)" stroke="var(--metal)" stroke-width=".5"/>
 ${n>=5?`<path d="M27 3Q38 6 46 2L50 5L54 2Q63 6 73 3Q60 8 50 6Q40 8 27 3" fill="${metal}"/>`:''}
 <path d="M50 0L53 3L50 6L47 3Z" fill="var(--jewel)" stroke="#ffdfa1" stroke-width=".7"/>
 </g>`).join('')}</svg>`
}
// One heraldic die per rank. SVG coordinates keep the inscription and bevel aligned at all scales.
// The same engraved letterforms are used on devices with different system fonts.
// Each glyph has a 26 by 32-unit em with counters cut out using evenodd.
const capitals={
 F:'M0 1H24L25 10L20 4H10V15H16L19 11V22L16 18H10V28L16 31H0L4 28V4Z',
 E:'M0 1H24L25 10L19 4H10V14H16L19 10V21L16 17H10V28H19L26 21L24 31H0L4 28V4Z',
 D:'M0 1H11C30 1 32 31 11 31H0L3 28V4ZM9 4V28H11C24 28 23 4 11 4Z',
 C:'M24 0L25 11Q14 -4 9 9Q4 26 15 28Q21 29 26 21Q24 32 13 32C-5 32 -4 0 15 0L22 2Z',
 A:'M0 31L3 28L13 0L16 1L25 28L28 31H15L19 28L17 22H8L6 28L10 31ZM9 19H16L12.5 9Z',
 S:'M22 0L23 10C14 -3 1 6 12 11C35 19 21 38 6 30L2 32L1 20C10 35 25 26 15 21C-9 12 3 -5 19 2Z',
 U:'M0 1H14L10 4V21C10 31 22 31 22 21V4L18 1H29L25 4V21C25 36 4 36 4 21V4Z',
 R:'M0 1H14C28 1 27 15 17 17L25 28L29 31H19L12 18H9V28L13 31H0L3 28V4ZM9 4V15H12C19 15 20 4 12 4Z'
}
function rankInscription(rank,w){
 const scale=rank.length===3?.9:1
 const advance=rank[0]==='S'?24:28
 const start=(w-advance*rank.length*scale)/2
 return `<g transform="translate(${start} ${rank.length===3?10:8}) scale(${scale})" fill="url(#leafGold)" stroke="#271324" stroke-width="2" paint-order="stroke" fill-rule="evenodd">${[...rank].map((c,i)=>`<path transform="translate(${i*advance} 0)" d="${capitals[c]}"/>`).join('')}</g>`
}
const rankDies = new Map()
function dieStamp(rank){
 if(rankDies.has(rank)) return rankDies.get(rank)
 const w=rank.length===3?92:rank.length===2?78:60
 const m=w/2,alloy='url(#forge-'+rank+')'
 const stamp=`<svg class="die" viewBox="0 0 ${w} 68" style="--span:${w*.45}%" aria-hidden="true">
 <path fill="${alloy}" stroke="#34203b" stroke-width="1" d="M1 2H${w-1}L${w-5} 12Q${w} 41 ${m+7} 52L${m} 64L${m-7} 52Q1 44 4 12Z"/>
 <path fill="var(--jewel)" d="M5 5H${w-5}Q${w-2} 42 ${m} 54Q2 42 5 5"/>
 <path fill="url(#dieShade)" stroke="#ffedb4" d="M5 5H${w-5}Q${w-2} 42 ${m} 54Q2 42 5 5"/>
 <path fill="#fffdf3" opacity=".22" d="M6 6H${w-6}L${w-7} 12Q${m} 6 8 25Z"/>
 <path fill="url(#rim)" d="M0 5L10 5L3 13Z M${w} 5h-10l7 8Z M${m-16} 48L${m} 52L${m+16} 48L${m} 60Z"/>
 <path d="M${m} 43l2.4 7 6 2-6 2-2.4 8-2.4-8-6-2 6-2Z" fill="#ffffdb"/>
 ${rankInscription(rank,w)}</svg>`
 rankDies.set(rank,stamp)
 return stamp
}
function starGems(stars){
 return `<span class="stellar" data-stars="${stars}" aria-label="${stars} из 5 звёзд"><svg viewBox="0 0 110 26" aria-hidden="true">${[0,1,2,3,4].map(i=>`<g transform="translate(${11+i*22} ${i===2?12:14}) scale(${i===2?1.12:.94})"><path d="M0 -11L3 -3.5L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -3.5Z" fill="${i<stars?'url(#rim)':'#191731'}" stroke="${i<stars?'#fffbd3':'#d4ad72'}" stroke-width="1.25"/><path d="M0 0V-10L3 -3L10 -3L0 0L6 9L0 5.5L-6 9Z" fill="${i<stars?'#fff6b8':'#72564c'}"/></g>`).join('')}</svg></span>`
}

function renderFramedCard(card,opts={}){
 const rank=card.rank,el=ELEMENTS[card.element],count=state.owned[card.id]||0
 const [,title,tint,shade]=editions[RANK_KEYS.indexOf(rank)]
 const lvl=opts.customLvl??getCardLevel(card.id)
 const stars=starCount(card,lvl)
 const tag=opts.onclick?'button':'div'
 return `<${tag} class="fcard collectible ${stars===5?'perfect':''} r-${rank} size-${opts.size||'md'} ${opts.forceUnlocked||count?'':'locked'}" style="--metal:${tint};--jewel:${shade};--element:${el.color}" aria-label="${card.name}, ${rank}, ${el.name}, уровень ${lvl}" ${opts.onclick?`onclick="${opts.onclick}"`:''}>
 <span class="print">${renderCharacterArt(card,opts.size==='lg')}</span>${trimArt(rank)}
 ${dieStamp(rank)}
 <span class="jewelMark" title="${el.name}">${ico(el.icon,16,el.color)}</span>
 <span class="heroInscription" style="--size:${Math.min(14,101/Math.max(1,card.name.length))}cqw">${card.name}</span>
 <small class="grade" aria-label="Уровень ${lvl}"><span>Ур.</span>${lvl}</small>
 ${starGems(stars)}
 ${opts.showDup&&count>1?`<span class="stockFlag" aria-label="Дубли: ${count-1}">${ico('cards',11)}${count-1}</span>`:''}</${tag}>`
}
function viewer(c){
 const i=RANK_KEYS.indexOf(c.rank)
 return `<div class="exhibit"><div class="spinspace" aria-label="Проведи пальцем, чтобы повернуть карту">
 <div class="slab" style="--metal:${editions[i][2]};--jewel:${editions[i][3]}"><div class="recto">${renderFramedCard(c,{forceUnlocked:true,size:'lg'})}</div>
 <div class="verso" style="background-image:url(art/reverse/${i}.webp)"><b>${c.rank}</b><span>ORVELUNE</span></div>
 <i class="edge"></i><i class="edge opposite"></i></div></div>
 <div class="inspect"><button data-flip>↻ Перевернуть</button></div></div>`
}
function lowMotion(){
 return state.settings.light || matchMedia('(prefers-reduced-motion: reduce)').matches
}
function mountViewer(){
 const scene=document.querySelector('#cardModal .spinspace'),slab=scene.querySelector('.slab'),wrap=scene.parentElement
 let angle=0,drag=null
 function draw(tilt=0,glint=50){
   const back=Math.cos(angle*Math.PI/180)<0
   wrap.querySelector('[data-flip]').setAttribute('aria-pressed',String(back))
   slab.style.transform=`rotateX(${tilt}deg) rotateY(${angle}deg)`
   slab.style.setProperty('--beam',glint+'%')
 }
 scene.onpointerdown=e=>{
  if(drag||!e.isPrimary||lowMotion())return
  scene.setPointerCapture(e.pointerId)
  slab.classList.add('held')
  drag={x:e.clientX,y:e.clientY,a:angle}
 }
 scene.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=(e.clientX-drag.x)/scene.clientWidth
  angle=drag.a+dx*245
  draw(Math.max(-14,Math.min(14,(drag.y-e.clientY)*.38)),Math.max(0,Math.min(100,50+dx*100)))
 }
 scene.onlostpointercapture=()=>{
   drag=null;slab.classList.remove('held')
   angle=Math.round(angle/180)*180;draw()
 }
 wrap.querySelector('[data-flip]').onclick=()=>{angle+=180;draw()}
}
function openCardModal(id){
 const c=CARDS_DB.find(x=>x.id===id)
 if(!c)return
 const qty=state.owned[id]||0, lvl=getCardLevel(id),r=RANKS[c.rank],el=ELEMENTS[c.element]
 const cost=trainingCost(c),{copiesNeeded,maxed}=getCardUpgradeCost(c)
 const panel=byId('cardModalContent')
 panel.innerHTML=`<header class="folio-head"><div><strong>${c.role}</strong><small>${c.rank} · ${editions[RANK_KEYS.indexOf(c.rank)][1]}</small></div><button class="dismiss" aria-label="Закрыть" onclick="hideModal('cardModal')">×</button></header>
 <section class="folio-scroll">${viewer(c)}
 <div class="ancestry">${c.race} · ${c.age} г.<span>${ico(el.icon,16,el.color)} ${el.name} · +25% против стихии «${ELEMENTS[el.beats].name}»</span></div>
 <div class="numbers">${metric('swords','Сила',formatNum(getCardPower(c)))}${metric('income','В час',formatNum(getCardIncomeHr(c)))}${metric('cards','Дубли',Math.max(0,qty-1))}</div>
 <div class="training">${stat('star',`Ур. ${lvl} / ${r.maxLvl}`)} <span>Предел силы ${formatNum(r.maxPower)}</span></div>
 ${qty&&!maxed?`<div class="price"><strong>${formatNum(getCardPower(c))} → ${formatNum(getCardPower(c,lvl+1))} <em>+${formatNum(getCardPower(c,lvl+1)-getCardPower(c))}</em></strong>
 <div>${stat('cards',cost.spent+' / '+copiesNeeded)}　${stat('coin',formatNum(cost.total))}</div>
 ${cost.extra?`<small>Включено ${formatNum(cost.extra)} за недостающие дубли</small>`:''}
 ${state.coins<cost.total?`<small class="shortfall">Не хватает ${formatNum(cost.total-state.coins)} монет</small>`:''}</div>`:qty?'MAX · Высший уровень':'Пока нет в коллекции'}</section>
 <div class="actions">${qty?`<button class="btn" onclick="chooseHero('${id}')">${ico('heart',17)} В лобби</button>
 <button class="btn btn-primary" ${maxed||state.coins<cost.total?'disabled':''} onclick="upgradeCardLevel('${id}')">${maxed?'Максимум':'Улучшить'}</button>`:`<button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs');selectPack('${c.rank}')">К пакам ${c.rank}</button>`}</div>`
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
