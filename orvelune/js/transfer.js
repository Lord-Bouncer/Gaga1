function exportGame(previous=false){
 if(isBusy)return
 const snapshot=previous?JSON.parse(localStorage.getItem(STORAGE_KEY+'_before03')):state
 if(!snapshot)return
 const url=URL.createObjectURL(new Blob([JSON.stringify({game:'ORVELUNE',state:snapshot})],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url
 a.download=(previous?'Orvelune-before-03-':'Orvelune-')+getTodayStr()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function importGame(file){
 if(!file||isBusy)return
 try{
  if(file.size>500000)throw Error()
  const data=JSON.parse(await file.text()),p=data.state
  if(data.game!=='ORVELUNE'||!(p.tower.floor>=1)||!p.owned||!p.packInventory||!p.arena||!Number.isFinite(p.coins))throw Error()
  function copy(dst,src){
    for(const k of Object.keys(dst)){
      if(dst[k]!==null&&typeof dst[k]==='object')copy(dst[k],src[k]||{})
      else if(['number','boolean'].includes(typeof dst[k])&&typeof dst[k]===typeof src[k]&&src[k]>=0)dst[k]=src[k]
    }
  }
  retireCards(p)
  const clean=defaultState()
  copy(clean,p)
  Object.assign(clean,lobbyPreferences(p))
  clean.rift=restoreRift(p.rift)
  clean.souls=restoreSouls(p.souls)
  if(p.settings?.music===undefined)clean.settings.music=clean.settings.uiSounds
  clean.settings.musicVolume=Math.min(100,clean.settings.musicVolume)
  clean.settings.effectsVolume=Math.min(100,clean.settings.effectsVolume)
  if(p.settings?.battleSounds===undefined)clean.settings.battleSounds=clean.settings.uiSounds
  for(const [k,,lo,hi] of comfortFields)if(Number.isFinite(p.settings?.[k]))clean.settings[k]=Math.max(lo,Math.min(hi,p.settings[k]))
  for(const k of ["night","calm"])clean.settings[k]=!!p.settings?.[k]
  clean.battleSpeed=[1,2].includes(p.battleSpeed)?p.battleSpeed:1; clean.arena.maxEnergy=6
  for(const {id} of CARDS_DB){
   for(const k of ['owned','cardLevels'])if(Number.isSafeInteger(p[k]?.[id])&&p[k][id]>0)clean[k][id]=p[k][id]
   if(p.favorite===id)clean.favorite=id
  }
  clean.squadOrder=[...new Set((p.squadOrder||[]).filter(id=>CARDS_DB.some(c=>c.id===id)))].slice(0,3)
  for(const a of ACHIEVEMENTS)if(p.claimedAchievements?.[a.id])clean.claimedAchievements[a.id]=true
  for(const l of ARENA_LEAGUES)if(p.arena.claimedLeagues?.[l.id])clean.arena.claimedLeagues[l.id]=true
  if(typeof p.roulette?.lastSpinDate==='string')clean.roulette.lastSpinDate=p.roulette.lastSpinDate
  if(!Number.isSafeInteger(clean.tower.floor)||clean.level<1||clean.level>100||!await gameQuestionBox('Заменить текущий прогресс сохранением из файла?'))return
  localStorage.setItem(STORAGE_KEY+'_backup',JSON.stringify(state))
  clean.order=restoreOrder(p.order);initArms(clean,p)
  if(p.progress)clean.progress=structuredClone(p.progress)
  if(PACKS.some(x=>x.id===p.selectedPackId))clean.selectedPackId=p.selectedPackId
  if(p.tower.coast)clean.tower.coast=structuredClone(p.tower.coast)
  clean.tower.crimsonCrest=!!p.tower.crimsonCrest
  for(const k of ['owned','cardLevels','packInventory'])for(const [id,n] of Object.entries(p[k]||{}))if(/^[a-zA-Z0-9_-]+$/.test(id)&&Number.isSafeInteger(n)&&n>=0)clean[k][id]=n
  installBalance(clean)
  const previous=state
  state=clean
  if(!saveState()){state=previous;return}
  location.reload()
 }catch(e){console.error(e);showToast('Не удалось прочитать сохранение ORVELUNE')}
}
async function restoreBeforeGear(){
 if(isBusy)return
 try{
  const raw=localStorage.getItem(STORAGE_KEY+'_beforeGear')
  if(!raw||localStorage.getItem(STORAGE_KEY)!==lastProfile)return showToast('Проверьте профиль и перезагрузите игру')
  const old=JSON.parse(raw)
  if(!old.owned||old.kit||!await gameQuestionBox('Вернуться к прогрессу до появления снаряжения? Все более поздние изменения будут заменены. Сначала экспортируйте текущий профиль.'))return
  localStorage.setItem(STORAGE_KEY+'_beforeRestore',lastProfile)
  localStorage.setItem(STORAGE_KEY,raw)
  location.reload()
 }catch{showToast('Не удалось восстановить профиль')}
}
