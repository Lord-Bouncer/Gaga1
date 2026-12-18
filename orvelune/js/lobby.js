const byId=id=>document.getElementById(id)
function favorite(){
 return CARDS_DB.find(c=>c.id===state.favorite && state.owned[c.id])||CARDS_DB[24]
}
function chooseHero(id){
 if(!state.owned[id])return
 state.favorite=id
 hideModal('cardModal')
 switchTab('home')
}
function previewCard(c){
 byId('cardModalContent').innerHTML=`<h2>${c.name}</h2><div style="width:min(60vw,29vh)">${renderFramedCard(c,{forceUnlocked:true})}</div><p>${c.title}</p><p>${c.rank} · Ур. 1–${RANKS[c.rank].maxLvl} · Сила ${formatNum(RANKS[c.rank].basePower)}–${formatNum(RANKS[c.rank].maxPower)}<br>Пока нет в коллекции</p><button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs');selectPack('${c.rank}')">К пакам</button><button class="btn btn-secondary" onclick="hideModal('cardModal')">Закрыть</button>`
 byId('cardModal').classList.add('open')
}
function heroScene(){
 const c=favorite()
 return c.id==='ur1'?'<div class="queen"></div>':renderCharacterArt(c)
}
function renderLobby(){
 const c=favorite()
 byId('lobby').innerHTML=`<div class="scene">${heroScene()}</div>
 <div class="logo"><i>✦</i>ORVELUNE</div>
 <button class="daily" onclick="openRouletteModal()">${ico('roulette',42)}<span>Рулетка</span>${canSpinRoulette()?'<em>!</em>':''}</button>
 <div class="lobby-bottom">
 <button class="signature" onclick="openCardModal('${c.id}')">${ico('spark',23)} ${c.name} ›</button>
 <div class="treasury"><div id="earn"></div><button id="collect" class="btn btn-primary" onclick="${getUniqueCount()?'claimAccumulated()':"switchTab('packs')"}">${getUniqueCount()?'Забрать':'К призыву'}</button></div></div>`
 updateIncome()
}
function updateIncome(){
 if(!byId('earn'))return
 byId('earn').innerHTML=getUniqueCount()?`${ico('coin',18)} ${formatNum(state.accumulatedCoins)}<small>+${formatNum(getIncomePerHour())} / ч · до 6 ч</small>`:'<small>Открой стартовые паки</small>'
}
function renderTopbarAndIdle(){
 processPassiveIncome()
 document.body.className='tab-'+state.activeTab+(state.activeTab==='battle'?' btab-'+state.battleTab:'')
 byId('player').innerHTML=`<span class="avatar">${renderCharacterArt(favorite())}</span><span>Ур. ${state.level}<i style="--pct:${Math.min(100,state.xp/getXpForNextLevel(state.level)*100)}%"></i></span>`
 byId('cash').innerHTML=ico('coin',20)+formatNum(state.coins)
 byId('profNavDot')?.classList.toggle('show',hasUnclaimedAch())
 if(state.activeTab==='profile') byId('profileArt').innerHTML=heroScene()+'<strong>ORVELUNE</strong>'
 if(state.activeTab==='home') updateIncome()
 if(byId('meter')){
   byId('meter').textContent=state.arena.energy+'/'+state.arena.maxEnergy
   document.querySelectorAll('.opp-card-v2 .btn-challenge').forEach(b=>b.disabled=state.arena.energy<=0||!getUniqueCount())
 }
}
