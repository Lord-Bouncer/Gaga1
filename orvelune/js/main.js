const showKitUpdate=!!state.weapons&&!state.kit
validateCatalog03()
applySouls()
try{initArms(state)}catch(error){stopGearLoad(error)}
if(state.kit.repaired)showToast('Снаряжение недоступных героев возвращено в инвентарь')
try { state.order=restoreOrder(state.order) }
catch(error){stopGearLoad(error)}
try{installBalance(state);cycle();codexUpdate();if(!saveState())throw Error('migration')}catch(error){stopGearLoad(error)}
GuildService.tick()
style03()
initStaticIcons()
document.querySelector('.topbar').innerHTML=`<button id="player" onclick="openPassport()"></button><button id="leagueShortcut" onclick="state.battleTab='ranks';switchTab('battle')"></button><span id="cash"></span><button class="tool" aria-label="Тест" onclick="openCheatModal()">${ico('wrench',19)}</button><button class="tool" aria-label="Настройки" onclick="openSettingsModal()">${ico('gear',22)}</button>`
if (tg) {try {tg.ready();tg.expand()}catch{}}
if(tg?.disableVerticalSwipes){try{if(!tg.isVersionAtLeast||tg.isVersionAtLeast("7.7"))tg.disableVerticalSwipes()}catch{}}
if(!['home','inventory','packs','battle','guild','kits','weapons','profile'].includes(state.activeTab))state.activeTab='home'
if(!['main','hof','ach'].includes(state.profileTab))state.profileTab='main'
byId('cash').onclick=()=>journey()
byId('cash').setAttribute('role','button')
byId('cash').ariaLabel='Путь героя · цели, тренировки и призыв'
initRoutes()
switchTab(state.activeTab)
if(state.progress.pending)resumeArena()
setInterval(()=>{if(!document.hidden&&!isBusy)renderTopbarAndIdle()},3000)
window.addEventListener('pagehide',()=>{if(!isBusy)saveState()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!isBusy)saveState();else if(!isBusy)renderTopbarAndIdle()
})

// A Telegram sheet can retain a previous stable height while its visible area shrinks.
function syncVisibleArea(){
 const area=window.visualViewport
 if(area && area.scale>1.01)return
 const heights=[window.innerHeight,area?.height,tg?.viewportHeight].filter(n=>Number.isFinite(n)&&n>0)
 if(!heights.length)return
 const height=Math.floor(Math.min(...heights))+'px'
 const style=document.documentElement.style
 if(style.getPropertyValue('--visible-height')!==height)style.setProperty('--visible-height',height)
}
syncVisibleArea()
window.visualViewport?.addEventListener('resize',syncVisibleArea)
window.addEventListener('resize',syncVisibleArea)
window.addEventListener('pageshow',syncVisibleArea)
tg?.onEvent?.('viewportChanged',syncVisibleArea)
if(showKitUpdate)kitMigrationSummary()
