    // =========================================================================
    // 9. НАСТРОЙКИ И ОБНОВЛЁННОЕ ЧИТ-МЕНЮ (DEV)
    // =========================================================================
    function openSettingsModal() {
      SoundFX.click();
      document.getElementById('settingsModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;display:flex;align-items:center;gap:7px;">${ico('gear', 18, 'var(--gold)')} Настройки игры</div>
        <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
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
            <div><div style="font-size:12.5px;font-weight:800;">Звуки интерфейса и боёв</div><div style="font-size:10.5px;color:var(--text-dim);">Клики, монеты, рулетка, Арена</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.uiSounds ? 'checked' : ''} onchange="toggleSetting('uiSounds', this.checked)" /><span class="slider"></span></label>
          </div>
        </div>
        <div class="book"><button onclick="exportGame()">Сохранить файл</button><button onclick="byId('loadGame').click()">Загрузить файл</button><input id="loadGame" type="file" accept=".json" hidden onchange="importGame(this.files[0])"></div>
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('settingsModal')">Готово</button>`;
      document.getElementById('settingsModal').classList.add('open');
    }
    function toggleSetting(key, val) { state.settings[key] = val; document.documentElement.classList.toggle('light',!!state.settings.light); saveState(); if (val) SoundFX.click(); }

    function openCheatModal() {
      SoundFX.click();
      document.getElementById('cheatModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;color:var(--gold-bright);display:flex;align-items:center;gap:7px;">${ico('wrench', 17, 'var(--gold)')} Панель читов (DEV)</div>
        <div style="font-size:11px;color:var(--text-dim);">Инструменты для быстрого теста рамок, рулетки и баланса.</div>
        <div style="display:flex;flex-direction:column;gap:7px;width:100%;">
          <button class="btn btn-primary" style="width:100%;" onclick="applyCheat('coins100k')">${ico('coin', 14)} +100 000 монет</button>
          <button class="btn btn-primary" style="width:100%;" onclick="applyCheat('coins1m')">${ico('coin', 14)} +1 000 000 монет</button>
          <button class="btn btn-crimson" style="width:100%;" onclick="applyCheat('packs5')">${ico('pack', 14)} +5 паков КАЖДОГО ранга (F → UR)</button>
          <button class="btn btn-emerald" style="width:100%;" onclick="applyCheat('unlockAll')">${ico('cards', 14)} Открыть все ${CARDS_DB.length} карт (тест всех рамок)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('resetRoulette')">${ico('roulette', 14, 'var(--gold)')} Сбросить таймер рулетки (крутить снова)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('potions5')">${ico('potion', 14, 'var(--emerald)')} +5 ВСЕХ зелий (включая Воскрешение)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('trophies300')">${ico('trophy', 14, 'var(--gold)')} +300 кубков Арены (тест Лиг)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('towerBoss')">${ico('tower', 14, 'var(--crimson-glow)')} Прыгнуть к следующему Боссу Башни</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('xp5k')">${ico('bolt', 14, 'var(--ice)')} +5 000 XP + Энергия Арены</button>
        </div>
        <button class="btn btn-secondary" style="width:100%;" onclick="hideModal('cheatModal')">Закрыть</button>`;
      document.getElementById('cheatModal').classList.add('open');
    }

    function applyCheat(type) {
      if (type === 'coins100k') { state.coins += 100000; showToast('+100 000 монет'); }
      else if (type === 'coins1m') { state.coins += 1000000; showToast('+1 000 000 монет'); }
      else if (type === 'packs5') { for (const r of RANK_KEYS) state.packInventory[r] = (state.packInventory[r] || 0) + 5; showToast('+5 паков всех рангов'); }
      else if (type === 'unlockAll') { for (const c of CARDS_DB) state.owned[c.id] = Math.max(2, state.owned[c.id] || 0); showToast(`Все ${CARDS_DB.length} карт открыты (по x2)`); }
      else if (type === 'resetRoulette') { state.roulette.lastSpinDate = null; showToast('Рулетка снова доступна!'); }
      else if (type === 'potions5') { for (const k of ITEM_KEYS) state.items[k] = (state.items[k] || 0) + 5; showToast('+5 всех зелий добавлено'); }
      else if (type === 'trophies300') { state.arena.trophies += 300; state.arena.peakTrophies = Math.max(state.arena.peakTrophies, state.arena.trophies); showToast(`Кубки: ${state.arena.trophies} (${getLeagueByTrophies().name})`); }
      else if (type === 'towerBoss') { const nextB = Math.ceil(state.tower.floor / 10) * 10; state.tower.floor = (nextB === state.tower.floor ? nextB + 10 : nextB); state.tower.maxFloor = Math.max(state.tower.maxFloor, state.tower.floor - 1); showToast(`Этаж Башни: ${state.tower.floor} (БОСС)`); }
      else if (type === 'xp5k') { addXP(5000); state.arena.energy = state.arena.maxEnergy; showToast('+5 000 XP и полная энергия'); }
      SoundFX.coin(); haptic('success'); saveState(); renderActiveView();
    }

