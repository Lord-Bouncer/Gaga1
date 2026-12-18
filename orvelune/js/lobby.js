const byId=id=>document.getElementById(id)
function favorite(){
 return CARDS_DB.find(c=>c.id===state.favorite && state.owned[c.id])||null
}
function chooseHero(id){
 if(!state.owned[id])return
 state.favorite=id
 hideModal('cardModal')
 switchTab('home')
}
function previewCard(c){openCardModal(c.id)}
function heroScene(c=favorite()){
 if(!c)return '<img class="illustration" src="art/palace.webp" alt="Небесный дворец" fetchpriority="high">'
 return `<img class="illustration"  src="art/${c.art===24?'queen':'portraits/'+c.art}.webp" fetchpriority="high" alt="${c.name}">`
}
function pickFavorite(id=favorite()?.id||CARDS_DB.find(x=>state.owned[x.id])?.id){
 const c=CARDS_DB.find(x=>x.id===id)
 if(!c){switchTab("packs");return}
 const panel=byId('cardModalContent'),y=panel.querySelector('.folio-scroll')?.scrollTop||0
 panel.innerHTML=`<header class="folio-head"><strong>Героиня лобби</strong><button class="dismiss" onclick="hideModal('cardModal')">×</button></header>
 <div class="sample">${heroScene(c)}<b>${c.name} · ${c.rank}</b></div>
 <div class="folio-scroll"><div class="shelf">${CARDS_DB.filter(x=>state.owned[x.id]).map(x=>`<button class="choice ${id===x.id?'current':''}" onclick="pickFavorite('${x.id}')">${renderCharacterArt(x)}<b>${favorite()?.id===x.id?'♥ ':''}${x.name}</b></button>`).join('')}</div></div>
 <div class="actions"><button class="btn" onclick="openCardModal('${id}')">Карта 3D</button>
 ${state.owned[id]?`<button class="btn btn-primary" onclick="chooseHero('${id}')">Выбрать</button>`:`<button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs')">К призыву</button>`}</div>`
 byId('cardModal').classList.add('open')
 panel.querySelector('.folio-scroll').scrollTop=y
}
function renderLobby(){
 const c=favorite()
 byId('lobby').innerHTML=`<div class="scene">${heroScene()}</div>
 <button class="touchHero" aria-label="Выбрать любимую героиню" onclick="pickFavorite()"></button>
 <div class="logo"><i>✦</i>ORVELUNE</div>
 <div class="shortcuts"><button onclick="openRouletteModal()"><i>${relic('roulette')}</i><b>Колесо<br>призов</b>${canSpinRoulette()?'<em>!</em>':''}</button></div>
 <div class="lobby-bottom">
 ${c?`<div class="heroLine"><button onclick="openCardModal('${c.id}')">${relic('star')}${c.name}</button><button onclick="pickFavorite()" aria-label="Сменить героиню">${ico('heart',23)}</button></div>`:`<button class="invitation" onclick="pickFavorite()">${getUniqueCount()?'Выбрать героиню':'Призови свою первую героиню'}</button>`}
 <div class="treasury"><div id="earn"></div><button id="collect" class="btn btn-primary" onclick="${getUniqueCount()?'claimAccumulated()':"switchTab('packs')"}">${getUniqueCount()?'Забрать':'К призыву'}</button></div></div>`
 updateIncome()
}
function updateIncome(){
 if(!byId('earn'))return
 const earn=byId('earn'),key=[Math.floor(state.accumulatedCoins),getIncomePerHour()].join('/')
 if(earn.dataset.key===key)return
 earn.dataset.key=key
 earn.innerHTML=getUniqueCount()?`${ico('coin',18)} ${formatNum(state.accumulatedCoins)}<small>+${formatNum(getIncomePerHour())} / ч · до 6 ч</small>`:`<small>Паки F · ${state.packInventory.F}</small>`
}
function renderTopbarAndIdle(){
 processPassiveIncome()
 document.body.className='tab-'+state.activeTab+(state.activeTab==='battle'?' btab-'+state.battleTab:'')
 document.documentElement.classList.toggle('light',!!state.settings.light)
 const lg=getLeagueByTrophies(),next=getXpForNextLevel(state.level)
 const stamp=[favorite()?.id,state.level,state.xp,lg.id].join('/')
 if(byId('player').dataset.key!==stamp){byId('player').dataset.key=stamp;byId('player').innerHTML=`<span class="avatar">${renderCharacterArt(favorite())}</span><span>Ур. ${state.level}<small>${state.level>=100?'MAX':formatCompact(state.xp)+' / '+formatCompact(next)+' XP'}</small><i style="--pct:${state.level>=100?100:Math.min(100,state.xp/next*100)}%"></i></span>`
 byId('leagueShortcut').innerHTML=renderRankBadgeImg(lg.id,44,lg.color)
 byId('leagueShortcut').ariaLabel='Ранги · '+lg.name
 }
 if(byId('cash').dataset.coins!=state.coins){byId('cash').dataset.coins=state.coins;byId('cash').innerHTML=ico('coin',20)+formatNum(state.coins)}
 byId('profNavDot')?.classList.toggle('show',hasUnclaimedAch())
 if(state.activeTab==='profile'&&byId('profileArt').dataset.key!==stamp){
 const cover=byId('profileArt')
 cover.dataset.key=stamp
 cover.innerHTML=heroScene()+'<strong>ORVELUNE</strong>'

 }
 if(state.activeTab==='home') updateIncome()
 if(byId('meter')){
   byId('meter').textContent=state.arena.energy+'/'+state.arena.maxEnergy
   document.querySelectorAll('.opp-card-v2 .btn-challenge').forEach(b=>b.disabled=state.arena.energy<=0||!getUniqueCount())
 }
}
