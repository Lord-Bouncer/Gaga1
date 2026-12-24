    // =========================================================================
    // 9. НАСТРОЙКИ И ОБНОВЛЁННОЕ ЧИТ-МЕНЮ (DEV)
    // =========================================================================
    function openSettingsModal() {
      SoundFX.click();
      document.getElementById('settingsModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;display:flex;align-items:center;gap:7px;">${ico('gear', 18, 'var(--gold)')} Настройки игры</div>
        ${state.activeTab==='profile'?'':`<button class="btn profileLink" onclick="hideModal('settingsModal');openPassport()">${accountPortrait()} Мой профиль ›</button>`}
        <label class="avatarSelect"><span id="avatarSample">${accountPortrait()}</span>Аватар<select onchange="setAvatar(this.value)"><option value="telegram">Telegram</option><option value="hero" ${state.settings.heroAvatar?"selected":""}>Персонаж лобби</option></select></label>
        <div class="setting-row"><div>Музыка<small style="display:block">Лунный вальс</small></div>
        <input type="range" aria-label="Громкость музыки" min="0" max="90" value="${state.settings.musicVolume}" style="width:35%;accent-color:#e6bc7b" oninput="state.settings.musicVolume=+this.value;Steel.volume()" onchange="saveState()">
        <label class="switch"><input type="checkbox" aria-label="Музыка" ${state.settings.music?'checked':''} onchange="toggleSetting('music',this.checked)"><span class="slider"></span></label></div>
        ${comfortPanel()}
        <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
          <div class="setting-row">Вибрация<label class="switch"><input aria-label="Вибрация" type="checkbox" ${state.settings.vibration!==false?'checked':''} onchange="toggleSetting('vibration',this.checked)"><span class="slider"></span></label></div>
          <div class="setting-row">Лёгкая графика<label class="switch"><input type="checkbox" ${state.settings.light?'checked':''} onchange="toggleSetting('light',this.checked)"><span class="slider"></span></label></div>
          <div class="setting-row">
            <div><div style="font-size:12.5px;font-weight:800;">Анимация открытия паков</div><div style="font-size:10.5px;color:var(--text-dim);">Отключи для мгновенного дропа</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.packAnimation ? 'checked' : ''} onchange="toggleSetting('packAnimation', this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div style="font-size:12.5px;font-weight:800;">Звуки открытия паков</div><div style="font-size:10.5px;color:var(--text-dim);">Зарядка, вспышка и фанфары</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.packSounds ? 'checked' : ''} onchange="toggleSetting('packSounds', this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div style="font-size:12.5px;font-weight:800;">Звуки интерфейса</div><div style="font-size:10.5px;color:var(--text-dim);">Клики, монеты, рулетка</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.uiSounds ? 'checked' : ''} onchange="toggleSetting('uiSounds', this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div>Звуки битвы<small style="display:block">Клинки и удары · рейд, арена, башня</small></div>
            <label class="switch"><input aria-label="Звуки битвы" type="checkbox" ${state.settings.battleSounds?'checked':''} onchange="toggleSetting('battleSounds',this.checked)"><span class="slider"></span></label>
          </div>
        </div>
        <div class="book"><button onclick="exportGame()">Экспорт</button><button onclick="byId('loadGame').click()">Импорт</button><input id="loadGame" type="file" accept=".json" hidden onchange="importGame(this.files[0])"></div>
        ${localStorage.getItem(STORAGE_KEY+"_before03")?'<button class="btn" onclick="exportGame(true)">Скачать копию до переработки</button>':''}
        ${localStorage.getItem(STORAGE_KEY+"_beforeGear")?'<button class="btn" onclick="restoreBeforeGear()">Восстановить профиль до снаряжения</button>':""}
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('settingsModal')">Готово</button>`;
      document.getElementById('settingsModal').classList.add('open');
    }
    function toggleSetting(key, val) { state.settings[key] = val; document.documentElement.classList.toggle('light',!!state.settings.light); saveState(); if(key==='music'){Steel.activate();Steel.sync()}else if(key==='battleSounds'){if(val)Steel.play('crit');else Steel.stop()}else if(val)SoundFX.click(); }

    function openCheatModal() {
      SoundFX.click();
      document.getElementById('cheatModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;color:var(--gold-bright);display:flex;align-items:center;gap:7px;">${ico('wrench', 17, 'var(--gold)')} Панель читов (DEV)</div>
        ${testProgressControls()}
        <div style="display:flex;flex-direction:column;gap:7px;width:100%;">
          <button class="btn" onclick="applyCheat('coins100k')">${ico('coin', 14)} +100 000 монет</button>
          <button class="btn btn-primary" style="width:100%;" onclick="applyCheat('coins1m')">${ico('coin', 14)} +1 000 000 монет</button>
          <button class="btn btn-crimson" style="width:100%;" onclick="applyCheat('packs5')">${ico('pack', 14)} +5 паков КАЖДОГО ранга (F → SP)</button>
          <button class="btn btn-emerald" style="width:100%;" onclick="applyCheat('unlockAll')">${ico('cards', 14)} Открыть все ${CARDS_DB.length} карт (тест всех рамок)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('resetRoulette')">${ico('roulette', 14, 'var(--gold)')} Сбросить таймер рулетки (крутить снова)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('potions5')">${ico('potion', 14, 'var(--emerald)')} +5 ВСЕХ зелий (включая Воскрешение)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('trophies300')">${ico('trophy', 14, 'var(--gold)')} +300 кубков Арены (тест Лиг)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('towerBoss')">${ico('tower', 14, 'var(--crimson-glow)')} Прыгнуть к следующему Боссу Башни</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('train5k')">+5 000 опыта тренировки карт</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('xp5k')">${ico('bolt', 14, 'var(--ice)')} +5 000 XP + Энергия Арены</button>
        </div>
        <button class="btn btn-secondary" style="width:100%;" onclick="hideModal('cheatModal')">Закрыть</button>`;
      document.getElementById('cheatModal').classList.add('open');
      byId('cheatModalContent').scrollTop=0;
    }

// Only the separate test build exposes the weekly trial. Recover a missed
// objective for each 3+1 additional activities, without increasing the cap.
function weekendAvailable03(){
 
 const {day:d,week:w}=progress()
 return !!(w.reserveEnabled&&(d.id+3)%7>=5&&w.missed>0&&(w.recovered||0)<3&&d.fights>=6&&d.raids>=2&&(d.recovered||0)<(d.tower===3?2:1)&&d.done&&(w.earned||0)+24<=490)
}
function claimWeekend03(){
 cycle()
 if(!weekendAvailable03())return
 if(atomic03(()=>{
  const {day:d,week:w}=progress()
  d.recovered=(d.recovered||0)+1;w.missed--;w.recovered=(w.recovered||0)+1;w.earned+=24
  progress().train+=24;state.coins+=1000;state.kit.marks+=2;addXP(30)
  logEntry03({source:'activity',mode:'reserve',train:24,gold:1000,marks:2,xp:30,frag:0})
 })){renderTopbarAndIdle();journey()}
}
function weekendPanel03(){
 const {week:w}=progress()
 if(!w.reserveEnabled)return ''
 return '<p>Запас недели · пропущено '+(w.missed||0)+'. В субботу и воскресенье за 6 боёв и 2 рейда можно вернуть цель. За три зачётных боя Башни в этот день доступна ещё одна.</p>'+kgBtn('Вернуть цель','claimWeekend03()',true,weekendAvailable03())
}

    function testProgressControls(){
      const g=guild()
      return `<section class="testProgress">
        <button onclick="progress().week.reserveEnabled=!progress().week.reserveEnabled;saveState();openCheatModal()">Запас выходного дня · ${progress().week.reserveEnabled?'вкл':'выкл'}</button>
        <h3>Двойственность души</h3>
        <button onclick="applyCheat('souls')">Получить карты с двумя обликами</button>
        <small>${[...soulOriginals.values()].map(c=>c.name).join(', ')} · без повторных копий</small>
        <h3>Оружие</h3>
        <div class="testRow">
          <select id="testWeapon" aria-label="Выбрать оружие">${arsenal.map(w=>`<option value="${w.id}">${gradeW[w.rank]} · ${w.name}</option>`).join('')}</select>
          <button onclick="testWeaponGrant(byId('testWeapon').value)">Выдать</button>
        </div>
        <small>Повторная выдача добавит один дубль</small>
        <button onclick="testWeaponGrant('all')">Все ${arsenal.length} предметов + дубли</button>
        <h3>Снаряжение</h3><button onclick="kitCheat()">48 предметов, дубли и знаки</button><h3>Гильдия${g?' · Ур. '+g.lvl+' / 20':''}</h3>
        ${!g?'<small>Для прокачки вступи в гильдию</small>':g.lvl>=20?'<small>Достигнут максимальный уровень</small>':
        `<div class="testRow"><button onclick="testGuildLevel('one')">+1 ур.</button>
          <button onclick="testGuildLevel('crest')">Герб · ур. ${5*(1+Math.floor(g.lvl/5))}</button>
          <button onclick="testGuildLevel('max')">Макс. 20</button></div>`}
      </section>`
    }

    function testWeaponGrant(id){
      const all=id==='all',pick=all?arsenal[0]:armBy(id)
      if(!pick)return
      const duplicate=bag(pick).owned
      if(all)for(const w of arsenal){grantArm(w);bag(w).duplicates+=11}
      else grantArm(pick)
      resetShelf(true)
      hideModal('cheatModal')
      switchTab('weapons')
      byId('armory').scrollTop=0
      showToast(all?'Выдан весь арсенал и дубли':pick.name+(duplicate?' · +1 дубль':' · получено'))
    }

    function testGuildLevel(mode){
      GuildService.tick()
      const g=guild()
      if(!g||g.lvl>=20)return
      const target={one:g.lvl+1,crest:5*(1+Math.floor(g.lvl/5)),max:20}[mode]
      if(!Number.isInteger(target))return
      // Add whole levels while preserving earned XP below the cap.
      for(let lvl=g.lvl;lvl<target;lvl++)giveXP(guildXP(lvl))
      saveState()
      hideModal('cheatModal')
      guildUI('quests')
      showToast('Гильдия · Ур. '+g.lvl)
    }

    function applyCheat(type) {
      if (type === 'coins100k') { state.coins += 100000; showToast('+100 000 монет'); }
      else if (type === 'coins1m') { state.coins += 1000000; showToast('+1 000 000 монет'); }
      else if (type === 'packs5') { for (const r of RANK_KEYS) state.packInventory[r] = (state.packInventory[r] || 0) + 5; showToast('+5 паков всех рангов'); }
      else if(type==='souls'){for(const id of soulForms.keys())state.owned[id]=Math.max(1,state.owned[id]||0);showToast('Карты с двумя обликами доступны в коллекции')}
      else if (type === 'unlockAll') { for (const c of CARDS_DB) state.owned[c.id] = Math.max(2, state.owned[c.id] || 0); showToast(`Все ${CARDS_DB.length} карт открыты (по x2)`); }
      else if (type === 'resetRoulette') { state.roulette.lastSpinDate = null; showToast('Рулетка снова доступна!'); }
      else if (type === 'potions5') { for (const k of ITEM_KEYS) state.items[k] = (state.items[k] || 0) + 5; showToast('+5 всех зелий добавлено'); }
      else if (type === 'trophies300') { state.arena.trophies += 300; state.arena.peakTrophies = Math.max(state.arena.peakTrophies, state.arena.trophies); showToast(`Кубки: ${state.arena.trophies} (${getLeagueByTrophies().name})`); }
      else if (type === 'towerBoss') {
        const q=progress()
        if(q.practice){state.tower=q.practice;delete q.practice}
        const t=state.tower
        t.floor=(Math.floor(t.floor/10)+1)*10
        t.maxFloor=Math.max(t.maxFloor,t.floor-1)
        detachSkippedRoute(t)
        if(t.floor===10){
          t.coast={floor:10,seed:10,trail:Array(9).fill(1),hp:100,attack:0,ward:0,key:false,activity:Array(9).fill(true),paid:{0:2,1:2,2:2}}
        }
        ascentPage='map'
        showToast('Этаж Башни · '+t.floor+' (БОСС)')
      }
      else if (type === 'train5k') { progress().train+=5000; showToast('+5 000 опыта тренировки карт') }
      else if (type === 'xp5k') { addXP(5000); state.arena.energy = state.arena.maxEnergy; showToast('+5 000 XP и полная энергия'); }
      if(type==='unlockAll'||type==='souls')codexUpdate()
      if(type==='trophies300'||type==='xp5k')currentArenaOpps=[]
      SoundFX.coin(); haptic('success'); saveState(); renderActiveView();
    }


const comfortFields=[
 ['brightness','Яркость фона',55,110,80],
 ['saturation','Насыщенность фона',30,115,87],
 ['shine','Свечение',0,100,55]
]
function comfortValue(key){
 const [, ,lo,hi,base]=comfortFields.find(row=>row[0]===key)
 const n=Number(state.settings[key])
 return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):base
}
function applyComfort(){
 const root=document.documentElement
 const night=!!state.settings.night
 const tone=String([1,2].includes(state.settings.tone)?state.settings.tone:0)
 if(root.dataset.tone!==tone)root.dataset.tone=tone
 const brightness=comfortValue('brightness')/100*(night?.75:1)
 const saturation=comfortValue('saturation')/100*(night?.87:1)
 const shine=comfortValue('shine')/100*(night?.55:1)
 const key=[brightness,saturation,shine,night,!!state.settings.calm].join('/')
 if(root.dataset.comfort===key)return
 root.dataset.comfort=key
 root.classList.toggle('night',night)
 root.classList.toggle('calm',!!state.settings.calm)
 for(const [name,n] of Object.entries({brightness,saturation,shine}))root.style.setProperty('--'+name,n)
}
function adjustComfort(input){
 state.settings[input.name]=input.type==='checkbox'?input.checked:Number(input.value)
 if(input.type==='range')input.nextElementSibling.textContent=input.value+'%'
 applyComfort()
}
function comfortPanel(){
 return `<fieldset class="comfort"><legend>Комфорт</legend>
 <label>Палитра<select class="select35" onchange="state.settings.tone=Number(this.value);applyComfort();saveState()">${["Индиго","Лунное серебро","Розовое золото"].map((n,i)=>`<option value="${i}" ${state.settings.tone===i?"selected":""}>${n}</option>`).join("")}</select></label>
 ${comfortFields.map(([key,label,lo,hi])=>`<label>${label}<input type="range" min="${lo}" max="${hi}" name="${key}" value="${comfortValue(key)}" oninput="adjustComfort(this)" onchange="saveState()"><output>${comfortValue(key)}%</output></label>`).join('')}
 ${[['night','Ночной режим'],['calm','Без декоративных анимаций']].map(([key,label])=>`<label>${label}<input type="checkbox" name="${key}" ${state.settings[key]?'checked':''} onchange="adjustComfort(this);saveState()"></label>`).join('')}
 <button type="button" onclick="resetComfort()">Вернуть стандартное оформление</button></fieldset>`
}
function resetComfort(){
 state.settings.tone=0
 for(const key of [...comfortFields.map(row=>row[0]),'night','calm'])delete state.settings[key]
 applyComfort();saveState()
 document.querySelector('#settingsModalContent .comfort').outerHTML=comfortPanel()
}

function safeText(value){
 return String(value??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
}
function accountPortrait(){
 const u=tg?.initDataUnsafe?.user
 const hero=state.settings.heroAvatar
 const letters=[u?.first_name,u?.last_name].filter(Boolean).map(s=>Array.from(s.trim())[0]).join('').toUpperCase()
 let photo=''
 if(!hero&&/^https:\/\//i.test(u?.photo_url||''))photo=`<img alt="" referrerpolicy="no-referrer" src="${safeText(u.photo_url)}" onerror="this.remove()">`
 if(hero&&favorite())photo=renderCharacterArt(favorite())
 return `<span class="userSeal" role="img" aria-label="Аватар игрока">${hero||!letters?ico('star',18):safeText(letters)}${photo}</span>`
}
function setAvatar(value){
 state.settings.heroAvatar=value==='hero'
 saveState();renderTopbarAndIdle()
 if(state.activeTab==='profile')renderProfileView()
 byId('avatarSample').innerHTML=accountPortrait()
}
