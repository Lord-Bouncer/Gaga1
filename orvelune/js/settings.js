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
        ${localStorage.getItem(STORAGE_KEY+"_beforeGear")?'<button class="btn" onclick="restoreBeforeGear()">Восстановить профиль до снаряжения</button>':""}
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('settingsModal')">Готово</button>`;
      document.getElementById('settingsModal').classList.add('open');
    }
    function toggleSetting(key, val) { state.settings[key] = val; document.documentElement.classList.toggle('light',!!state.settings.light); saveState(); if(key==='music'){Steel.activate();Steel.sync()}else if(key==='battleSounds'){if(val)Steel.play('crit');else Steel.stop()}else if(val)SoundFX.click(); }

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
