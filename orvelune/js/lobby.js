const byId=id=>document.getElementById(id)
function favorite(){
 return state.owned[state.favorite] ? heroBy(state.favorite)||null : null
}
function chooseHero(id){
 if(!state.owned[id])return
 state.favorite=id
 hideModal('cardModal')
 switchTab('home')
}
function heroScene(c=favorite()){
 if(!c?.male&&c?.art>=27)return `<img class="illustration survey" src="art/portraits/${c.art}.webp" fetchpriority="high" alt="${c.name}">`
 if(c?.male)return `<img class="illustration soulArt" src="art/souls/${c.id}-home.webp" fetchpriority="high" alt="${c.name}">`
 if(!c)return '<img class="illustration" src="art/palace.webp" alt="Небесный дворец" fetchpriority="high">'
 return `<img class="illustration"  src="art/${c.art===24?'queen':'portraits/'+c.art}.webp${heroArtVersion(c.art)}" fetchpriority="high" alt="${c.name}">`
}
function lobbyChoices(){
 const pinned=state.lobbyPins.filter(id=>state.owned[id]>0)
 const rest=CARDS_DB.filter(c=>state.owned[c.id]>0&&!pinned.includes(c.id))
 const direction=state.lobbyAscending?1:-1
 return pinned.map(heroBy).concat(rest.sort((a,b)=>direction*(RANKS[a.rank].order-RANKS[b.rank].order)))
}
function changeLobbyList(selected,pin){
 const previous=lobbyPreferences(state)
 if(pin){
  if(!state.owned[pin])return
  state.lobbyPins=state.lobbyPins.includes(pin)?state.lobbyPins.filter(id=>id!==pin):[...state.lobbyPins,pin]
 }else state.lobbyAscending=!state.lobbyAscending
 if(!saveState())Object.assign(state,previous)
 pickFavorite(selected)
 const panel=byId('cardModalContent')
 panel.querySelector('.folio-scroll').scrollTop=0
 panel.querySelector('.rankToggle').focus({preventScroll:true})
}
function lobbyTile(x,selected){
 const pinned=state.lobbyPins.includes(x.id)
 return `<div class="lobbyTile">
 <button aria-pressed="${selected===x.id}" class="choice ${selected===x.id?'current':''}" onclick="pickFavorite('${x.id}')">${renderCharacterArt(x)}<b>${favorite()?.id===x.id?'<i class="favoriteSeal" aria-label="В лобби">'+ico('heart',14)+'</i>':''}${x.name} · ${x.rank}</b></button>
 <button class="pinHero" aria-label="${pinned?'Открепить':'Закрепить'} · ${x.name}" aria-pressed="${pinned}" onclick="changeLobbyList('${selected}','${x.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8v2l-1 1v6l3 3v1H6v-1l3-3V6L8 5Z M12 16v6"/></svg></button>
 </div>`
}
function pickFavorite(id=favorite()?.id||CARDS_DB.find(x=>state.owned[x.id])?.id){
 const c=heroBy(id)
 if(!c){switchTab("packs");return}
 const panel=byId('cardModalContent'),y=panel.querySelector('.folio-scroll')?.scrollTop||0
 panel.innerHTML=`<header class="folio-head"><strong>Персонаж лобби <small>${getUniqueCount()} из ${CARDS_DB.length}</small></strong><button class="rankToggle" aria-label="Ранг по ${state.lobbyAscending?'возрастанию':'убыванию'}. Сменить порядок" onclick="changeLobbyList('${id}')">Ранг ${state.lobbyAscending?'↑':'↓'}</button><button class="dismiss" aria-label="Закрыть" onclick="hideModal('cardModal')">×</button></header>
 <div class="sample" style="${faceStyle(c,true)}">${heroScene(c)}<b>${c.name} · ${c.rank}</b></div>
 <div class="folio-scroll"><div class="shelf">${lobbyChoices().map(x=>lobbyTile(x,id)).join('')}</div></div>
 <div class="actions"><button class="btn" onclick="openCardModal('${id}')">Карта 3D</button>
 ${state.owned[id]?`<button class="btn btn-primary" onclick="chooseHero('${id}')">Выбрать</button>`:`<button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs')">К призыву</button>`}</div>`
 byId('cardModal').classList.add('open')
 panel.querySelector('.folio-scroll').scrollTop=y
}
// Position the face on the scene axis without stretching the portrait or exposing an edge.
// Measured horizontal focus as a fraction of each full illustration.
const portraitFocus=[.48,.58,.495,.46,.54,.60,.36,.495,.68,.54,.53,.63,.48,.49,.59,.50,.59,.64,.48,.45,.54,.56,.52,.45,.5,.5,.51]
function portraitPosition(card){
 // Anchor the crop inside the image. Never translate the image beyond the viewport.
 if(card?.male)return '--focus:'+(soulForms.get(card.id).focus*100)+'%'
 if(card && heroArtVersion(card.art))return "--portrait-width:100%;--portrait-left:0%"
 const focus=portraitFocus[card?.art]??.5
 const width=50/Math.min(focus,1-focus)
 const left=focus>.5?100-width:0
 return `--portrait-width:${width.toFixed(2)}%;--portrait-left:${left.toFixed(2)}%`
}
function plateKey(c){
 return 'orvelune.lobby.plate.'+c.id+(c.male?'.male':'.base')
}
function plateOpen(c){
 try{
  const saved=localStorage.getItem(plateKey(c))
  if(saved!==null)return saved==='open'
 }catch{}
 return !(c.id==='sp1'&&c.male)
}
function togglePlate(button){
 const show=button.getAttribute('aria-expanded')!=='true'
 button.setAttribute('aria-expanded',show)
 button.setAttribute('aria-label',show?'Скрыть имя':'Показать имя')
 byId('heroName').toggleAttribute('inert',!show)
 try{localStorage.setItem(plateKey(favorite()),show?'open':'closed')}catch{}
}
function renderLobby(rate){
 const c=favorite()
 const expanded=c&&plateOpen(c)
 byId('lobby').innerHTML=`<div class="scene${c?.rank==="SP"?" riftScene "+c.id:""}${c?.male||c?.art>=27?' soulHome':''}" style="${portraitPosition(c)}">
 ${heroScene()}</div>
 <button class="touchHero" aria-label="Выбрать персонажа" onclick="pickFavorite()"></button>
 <img class="logo" src="art/royal/wordmark.svg" alt="ORVELUNE">
 <div id="wheelShortcut" class="shortcuts" ${canSpinRoulette()?"":"hidden"} style="${(c?.male?['a2','ur1','sp2'].includes(c.id):[4,5,6,8,17,19,22,38].includes(c?.art))?'right:auto;left:1.5%':''}"><button onclick="openRouletteModal()"><i class="mini-orbit">${navigationEmblem("packs")}</i><b>Колесо<br>призов</b><em id="dailyBadge">!</em></button></div>
 <div class="lobby-bottom">
 ${c?`<div class="heroLine"><button class="heroPlate" id="heroName" ${expanded?'':'inert'} aria-label="${c.name} · ${ELEMENTS[c.element].name}" onclick="openCardModal('${c.id}')"><img src="${c.male?'art/souls/'+c.id+'.svg?v=nikt':'art/nameplates/'+c.art+'.svg?v=2'}" width="616" height="184" alt="${c.name}"></button><button onclick="pickFavorite()" aria-label="Сменить персонажа">${ico('heart',23)}</button>
 <button class="plateTab" aria-controls="heroName" aria-expanded="${expanded}" aria-label="${expanded?'Скрыть имя':'Показать имя'}" onclick="togglePlate(this)">
 <svg width="36" height="44" viewBox="0 0 36 44" aria-hidden="true">
 <path fill="#101833" stroke="#efc47b" d="M1 1H19Q24 1 26 6L34 22 26 38Q24 43 19 43H1Z"/>
 <path fill="none" stroke="#b48b55" d="M3 4H19Q22 4 24 8L31 22 24 36Q22 40 19 40H3"/>
 <path fill="#ffe1a0" d="M10 4l3-3 3 3-3 3zm0 36 3-3 3 3-3 3z"/>
 <path class="foldArrow" fill="#ffe6aa" d="M11 13l11 9-11 9 5-9z"/></svg></button></div>`:`<button class="invitation" onclick="pickFavorite()">${getUniqueCount()?'Выбрать персонажа':'Призови первого персонажа'}</button>`}
 <div class="treasury"><div id="earn"></div><button id="collect" class="btn btn-primary" onclick="${getUniqueCount()?'claimAccumulated()':"switchTab('packs')"}">${getUniqueCount()?'Забрать':'К призыву'}</button></div></div>`
 updateIncome(rate)
}
function updateIncome(rate=getIncomePerHour()){
 const earn=byId('earn')
 if(!earn)return
 const hasHeroes=getUniqueCount()>0
 const key=hasHeroes?Math.floor(state.accumulatedCoins)+'/'+rate:'packs/'+state.packInventory.F
 if(earn.dataset.key===key)return
 byId('collect').classList.toggle('saving',hasHeroes&&state.accumulatedCoins<1)
 earn.dataset.key=key
 earn.innerHTML=hasHeroes?`${ico('coin',18)} ${coinLabel(state.accumulatedCoins)}<small>+${coinLabel(rate)} / ч · до 6 ч</small>`:`<small>Паки F · ${state.packInventory.F}</small>`
}
function renderTopbarAndIdle(){
 applyComfort()
 const rate=processPassiveIncome()
 document.body.className='tab-'+state.activeTab+(state.activeTab==='battle'?' btab-'+state.battleTab:'')
 document.documentElement.classList.toggle('light',!!state.settings.light)
 const lg=getLeagueByTrophies(),next=getXpForNextLevel(state.level)
 const stamp=[state.settings.heroAvatar,favorite()?.id,favorite()?.male,state.level,state.xp,lg.id].join('/')
 if(byId('player').dataset.key!==stamp){byId('player').dataset.key=stamp;byId('player').innerHTML=`<span class="avatar">${accountPortrait()}</span><span class="${next>99999?'large-xp':''}">Ур. ${state.level}<small>${state.level>=100?'MAX':state.xp+' / '+next+' XP'}</small><i style="--pct:${state.level>=100?100:Math.min(100,state.xp/next*100)}%"></i></span>`
 byId('leagueShortcut').innerHTML=renderRankBadgeImg(lg.id,44,lg.color)
 byId('leagueShortcut').ariaLabel='Ранги · '+lg.name
 }
 if(byId('cash').dataset.coins!=state.coins){byId('cash').dataset.coins=state.coins;byId('cash').innerHTML=ico('coin',20)+coinLabel(state.coins)}
 const ready=hasUnclaimedAch(),player=byId('player')
 player.classList.toggle('unclaimed',ready)
 player.setAttribute('aria-current',state.activeTab==='profile'?'page':'false')
 player.setAttribute('aria-label','Мой профиль, уровень '+state.level+', '+state.xp+' XP'+(ready?', есть награды':''))
 byId('profTabAch').classList.toggle('unclaimed',ready)
 if(state.activeTab==='home'){
   updateIncome(rate)
   const badge=byId('wheelShortcut')
   if(badge)badge.hidden=!canSpinRoulette()
 }
 if(state.activeTab==='battle' && state.battleTab==='arena' && byId('meter')){
   const hasSquad=getUniqueCount()>0
   byId('meter').textContent=state.arena.energy+'/'+state.arena.maxEnergy
   if(byId('arenaRecoveryTime')) byId('arenaRecoveryTime').textContent=arenaRecovery()
   if(byId('arenaNotice')) byId('arenaNotice').textContent=!hasSquad?'Нужна карта в коллекции':state.arena.energy<=0?'Нет энергии для вызова':''
   document.querySelectorAll('.bt-opp .bt-cta').forEach(b=>b.disabled=state.arena.energy<=0||!hasSquad)
 }
 return rate
}

function coinLabel(n){
 if(n<1000000)return formatNum(n)
 const label=n>=1e9?(n/1e9).toFixed(2)+' млрд':(n/1e6).toFixed(2)+' млн'
 return `<span aria-label="${formatNum(n)}" title="${formatNum(n)}">${label.replace('.00','').replace('.',',')}</span>`
}
function animateIncome(){
 if(state.settings.calm||state.settings.light||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return
 const from=byId('earn')?.getBoundingClientRect(),to=byId('cash')?.getBoundingClientRect()
 if(!from||!to)return
 for(let i=0;i<4;i++){
   const coin=document.createElement('span')
   coin.className='flight'
   coin.innerHTML=ico('coin',19)
   document.body.append(coin)
   const arc=coin.animate([
    {transform:`translate(${from.left}px,${from.top}px)`},
    {transform:`translate(${to.left/2+i*19}px,${from.top*.55}px) scale(1.3)`},
    {transform:`translate(${to.left+6}px,${to.top+4}px) scale(.8)`}
   ],{duration:540,delay:i*55,easing:'ease-in'})
   arc.onfinish=arc.oncancel=()=>coin.remove()
 }
}
