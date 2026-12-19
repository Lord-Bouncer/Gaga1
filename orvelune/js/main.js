initStaticIcons()
document.querySelector('.topbar').innerHTML=`<button id="player" onclick="state.profileTab='main';switchTab('profile')"></button><button id="leagueShortcut" onclick="state.battleTab='ranks';switchTab('battle')"></button><span id="cash"></span><button class="tool" aria-label="Тест" onclick="openCheatModal()">${ico('wrench',19)}</button><button class="tool" aria-label="Настройки" onclick="openSettingsModal()">${ico('gear',22)}</button>`
if (tg) {try {tg.ready();tg.expand()}catch{}}
if(state.profileTab==='stars')state.profileTab='main'
switchTab(state.activeTab)
setInterval(()=>{if(!document.hidden&&!isBusy)renderTopbarAndIdle()},3000)
window.addEventListener('pagehide',()=>{if(!isBusy)saveState()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!isBusy)saveState();else if(!isBusy)renderTopbarAndIdle()
})
