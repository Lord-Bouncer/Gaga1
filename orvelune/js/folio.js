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
// The metalwork rises around the portrait. Each corner has its own silhouette.
const castings=[
 'M2 14V2H14L11 5H5V11Z',
 'M3 25Q2 12 18 4Q13 13 6 14Q13 17 3 25M8 5Q17 0 25 3Q13 9 8 5',
 'M2 34L5 9L12 3L29 2L8 10ZM4 24L12 12L9 22Z',
 'M3 33Q4 19 13 10Q19 2 28 4Q14 5 16 11Q16 18 10 15Q4 21 3 33M4 13Q1 3 12 3Z',
 'M1 43L4 13L12 3L35 2L19 6L6 17ZM4 29L15 10L11 24L7 20ZM5 4L11 4L4 11Z',
 'M1 42Q2 6 37 2L17 8L20 12L13 11L13 18L9 15L5 30ZM3 17L4 3L18 3Q9 5 3 17M6 39L10 22L12 30Z',
 'M2 47Q2 21 14 12Q22 8 18 3L37 2L20 8Q18 17 11 19L13 28L8 23ZM3 24Q10 10 12 4L4 4L8 10ZM4 50L8 33L10 39Z',
 'M2 53L3 15L7 3L38 2L18 8L5 23L11 18ZM6 43L13 22L12 34ZM13 16L19 10L28 9L17 13ZM9 51L14 38L13 46Z',
 'M1 54Q3 16 6 9L14 3L44 1L18 7L7 16Q17 12 20 9Q13 20 7 21L11 20L5 32L9 29ZM5 56Q9 31 16 24Q16 30 10 38L12 37ZM6 6L12 2H2V16Z'
]
function ceremonialBorder(n,metal){
 if(n<6)return ''
 const left=[
 `<path d="M2 91Q15 72 3 56Q19 78 2 99Q8 91 8 109Q3 103 2 91" fill="${metal}"/>
 ${[0,1,2,3,4].map(i=>`<path d="M6 11C-5 7 1 -3 6 4C13 -2 17 7 6 11" fill="#982848" stroke="${metal}" stroke-width=".8" transform="rotate(${i*72} 6 11)"/>`).join('')}
 <circle cx="6" cy="11" r="2" fill="#fff1bc"/>`,
 '<path d="M1 40L8 61L4 76L9 99L2 90L5 75ZM3 116L8 119L4 141L18 146L28 142L21 149H2Z" fill="#948aff" stroke="#a7efff" stroke-width=".5"/><path d="M1 56L9 65L2 91L6 65ZM12 3L16 9L34 6L18 11L11 20Z" fill="#defaff"/>',
 `<path d="M1 37Q8 58 2 91Q13 70 7 53Q12 60 12 69Q16 49 1 37" fill="${metal}"/>
 ${[0,1,2,3].map(i=>`<path d="M4 13Q7 6 28 3Q19 10 4 13Z" transform="rotate(${i*12} 4 13) scale(${1-i*.1})" fill="${metal}" stroke="#fff9dd" stroke-width=".4"/>`).join('')}
 <path d="M2 141Q12 142 30 134Q26 141 15 142L24 143L14 146L33 148H5Z" fill="${metal}" stroke="#ffe8b7" stroke-width=".55"/>`
 ][n-6]
 return `<g>${left}</g><g transform="translate(100 0) scale(-1 1)">${left}</g>`
}
function trimArt(rank){
 const n=RANK_KEYS.indexOf(rank),metal=`url(#forge-${rank})`
 const stone=n<2?'':`<path d="M4 3L11 5L6 13L3 9Z" fill="var(--jewel)" stroke="var(--metal)" stroke-width=".7"/><path d="M4 4L6 12L6 6L10 5Z" fill="#fff9"/>`
 const crown=[
 '', '', '', 'M42 2L50 7L58 2L50 4Z','M32 2L44 5L50 3L56 5L68 2L50 8Z',
 'M27 1Q50 15 73 1Q50 9 27 1M43 3L50 12L57 3L50 6Z',
 'M19 2Q38 2 50 12Q62 2 81 2L66 8L60 7L50 14L40 7L34 8Z',
 'M22 2L44 5L50 13L56 5L78 2L60 8L50 16L40 8ZM48 3L50 10L52 3Z',
 'M11 1Q38 1 50 12Q62 1 89 1L70 6L77 6L62 10L65 11L55 12L50 18L45 12L35 11L38 10L23 6L30 6Z'
 ][n]
 return `<svg class="engraving" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
 <path d="${editions[n][4]}" stroke="${metal}" stroke-width="${n<4?1:1.55}" fill="none"/>
 ${['','translate(100 0) scale(-1 1)','translate(0 150) scale(1 -1)','translate(100 150) scale(-1 -1)'].map(t=>`<g transform="${t}">
 <path d="${castings[n]}" stroke="var(--metal)" stroke-width=".4" fill="${metal}"/>${stone}
 ${n>=5?'<path d="M3 40Q9 58 3 76Q6 58 3 40M3 43L7 50L4 58L5 49Z" fill="var(--metal)"/>':''}
 </g>`).join('')}
 ${n>=3?`<path d="${crown}" fill="${metal}" stroke="var(--metal)" stroke-width=".42"/>`:''}
 ${n>=5?`<path d="M50 1L55 6L50 ${n+6}L45 6Z" fill="var(--jewel)" stroke="#ffedbf" stroke-width=".8"/><path d="M50 2L46 6L50 ${n+5}Z" fill="#fff8"/>`:''}
 ${ceremonialBorder(n,metal)}</svg>`
}
function reverseSeal(rank,i){
 const metal=`url(#forge-${rank})`,arc=2+i*.5
 return `<svg class="engravedBack" viewBox="0 0 100 150" aria-label="${rank} · ORVELUNE">
 <g stroke="${metal}" stroke-width=".6" fill="none">
 <path d="M21 15Q36 ${15-arc} 50 11Q64 ${15-arc} 79 15M25 14Q50 ${33+i} 75 14M13 131Q50 126 87 131M13 137Q50 142 87 137"/>
 ${Array.from({length:i+1},(_,k)=>`<path transform="translate(${50+(k-i/2)*3} 142)" d="M0 -1.5L1 0L0 1.5L-1 0Z" fill="${metal}"/>`).join('')}
 </g>
 <g transform="translate(30 10) scale(.4)">${rankInscription(rank,100)}</g>
 <text x="50" y="137" text-anchor="middle" fill="url(#leafGold)" font-family="Georgia,serif" font-size="8" font-weight="bold" letter-spacing="1.15" stroke="#291328" stroke-width="1.35" paint-order="stroke">ORVELUNE</text>
 </svg>`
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
 const n=RANK_KEYS.indexOf(rank)
 const cuts=[
 'M6 4H54V45H6Z',
 'M1 1Q55 -2 54 46Q3 51 1 1',
 'M12 1H48L59 24L45 51H15L1 24Z',
 'M3 25A27 24 0 1 0 57 25A27 24 0 1 0 3 25',
 'M1 4L30 0L59 4L52 39L30 59L8 39Z',
 'M30 0L41 6L58 5L54 24L59 41L41 44L30 57L19 44L1 41L6 24L2 5L19 6Z',
 'M39 6Q6 -8 2 17Q0 37 39 61Q78 37 76 17Q72 -8 39 6Z',
 'M0 24L12 3L35 4L46 0L57 4L80 3L92 24L77 46L58 47L46 62L34 47L15 46Z',
 'M1 1L16 10L39 0L62 10L77 1L72 34L56 46L39 62L22 46L6 34Z'
 ]
 const stamp=`<svg class="die" viewBox="0 0 ${w} 68" style="--span:${w*.45}%" aria-hidden="true">
 <path d="${cuts[n]}" fill="var(--jewel)" stroke="${alloy}" stroke-width="4"/>
 <path d="${cuts[n]}" fill="url(#dieShade)" stroke="var(--metal)" stroke-width="1.75"/>
 ${n>=4?`<path fill="${alloy}" d="M${m-14} 44l14 5 14-5-14 14Z"/><path d="M${m} 39l2 9 6 2-6 2-2 9-2-9-6-2 6-2Z" fill="#ffffdc"/>`:''}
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
 <span class="print">${renderCharacterArt(card,opts.size==='lg')}</span>${trimArt(rank)}${RANK_KEYS.indexOf(rank)>=6?'<i class="foil"></i>':""}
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
 <div class="verso" style="background-image:url(art/reverse/${i}.webp)">${reverseSeal(c.rank,i)}</div>
 <i class="core"></i></div></div>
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
