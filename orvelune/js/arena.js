    const PvPAdapter = {
      // Модуль готов к переключению на реальный сервер PvP (fetch('/api/arena/opponents'))
      getOpponents(myPower, league) {
        const names = [
          ['Kuro_Sama','KS'], ['SakuraQueen','SQ'], ['ZeroTwo_KZ','ZT'], ['MikuVibe','MV'],
          ['Ayanami_Rei','AR'], ['NekoHunter','NH'], ['Senpai_777','S7'], ['Rias_Gremory','RG']
        ].sort(() => Math.random() - 0.5);

        const base = Math.max(240, myPower);
        const mults = [0.85, 1.0, 1.18];
        // Match against actual playable card levels, including rank caps.
        return mults.map((m,idx)=>{
          let remaining=Math.round(base*m*(.96+Math.random()*.08))
          const squad=[]
          for(const share of [.37,.53,1]){
            const target=Math.max(100,remaining*share)
            const distance=rank=>Math.max(0,RANKS[rank].basePower-target,target-RANKS[rank].maxPower)
            const rank=[...RANK_KEYS].sort((a,b)=>distance(a)-distance(b))[0]
            const pool=CARDS_DB.filter(c=>c.rank===rank&&!squad.some(x=>x.card.id===c.id))
            const card=pool[Math.floor(Math.random()*pool.length)]
            const r=RANKS[rank]
            const progress=Math.min(1,Math.max(0,(target-r.basePower)/(r.maxPower-r.basePower)))
            const lvl=1+Math.round((r.maxLvl-1)*progress**(1/1.15))
            const power=getCardPower(card,lvl)
            squad.push({card,lvl,power})
            remaining-=power
          }
          return {
            matchedPower:myPower,id: `pvp_${idx}`,
            name: names[idx][0],
            tag: names[idx][1],
            trophies: Math.max(0, state.arena.trophies + (idx - 1) * 45 + Math.round((Math.random() - 0.5) * 30)),
            totalPow:squad.reduce((sum,c)=>sum+c.power,0),
            squad,
            rewardCoins: Math.round(120 + league.id * 95 + idx * 70),
            rewardXp: Math.round(35 + league.id * 22 + idx * 15)
          };
        });
      }
    };

    let currentArenaOpps = [];
    let pendingBattleConfig = null;
    let prepSwapIdx = null;
    let battle = null;
    let battleTimer = null;

    function switchBattleTab(tab) {
      SoundFX.click(); state.battleTab = tab; renderTopbarAndIdle(); renderBattleHub(); saveState();
    }

    function refreshArenaOpponents() {
      SoundFX.click();
      currentArenaOpps = PvPAdapter.getOpponents(getSquadPower(), getLeagueByTrophies());
      renderBattleHub();
    }

    function renderItemShopSub(box) {
      box.innerHTML = `
        <div class="section-head">
          <div>
            <div class="section-title">${ico('potion', 17, 'var(--gold)')} Лавка зелий</div>
            <div class="section-sub">Покупай за монеты и прожимай прямо во время боя!</div>
          </div>
          <span class="stage-qty-pill">${ico('coin',12,'var(--gold)')} ${formatNum(state.coins)}</span>
        </div>
        <div class="shop-grid">
          ${ITEM_KEYS.map(k => {
            const it = ITEMS_DB[k], qty = state.items[k] || 0;
            return `
              <div class="shop-item ${it.rare ? 'rare-item' : ''}">
                <div class="shop-ico-box" style="background:${it.color}22;border-color:${it.color};color:${it.color};">${renderPotionIconImg(k, 30)}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:900;color:${it.rare ? 'var(--gold-bright)' : '#fff'};">${it.name} <span style="font-size:11px;color:var(--emerald);">(есть: ${qty})</span></div>
                  <div style="font-size:10.5px;color:var(--text-dim);line-height:1.25;">${it.desc}</div>
                  <div style="font-size:9.5px;color:var(--text-dim);margin-top:2px;">Лимит в бою: ${it.limit} шт.</div>
                </div>
                <button class="btn btn-sm ${it.rare ? 'btn-crimson' : 'btn-primary'}" ${state.coins < it.price ? 'disabled' : ''} onclick="buyPotion('${k}')">${formatCompact(it.price)} ${ico('coin',11,'currentColor')}</button>
              </div>`;
          }).join('')}
        </div>`;
    }

    function buyPotion(key) {
      const it = ITEMS_DB[key];
      if (!it || state.coins < it.price) { SoundFX.lose(); showToast('Недостаточно монет'); return; }
      state.coins -= it.price;
      state.items[key] = (state.items[key] || 0) + 1;
      SoundFX.coin(); haptic('medium');
      showToast(`Куплено: ${it.name}`);
      saveState(); renderActiveView();
    }
    function renderBattleHub() {
      const tabsEl = document.getElementById('battleSubTabs');
      tabsEl.className = 'sub-tabs battle-gold-tabs';
      tabsEl.innerHTML = `
        <button class="sub-tab-btn ${state.battleTab === 'arena' ? 'active' : ''}" onclick="switchBattleTab('arena')">${ico('swords', 13)} Арена</button>
        <button class="sub-tab-btn ${state.battleTab === 'tower' ? 'active' : ''}" onclick="switchBattleTab('tower')">${ico('tower', 13)} Башня</button>
        <button class="sub-tab-btn ${state.battleTab === 'shop' ? 'active' : ''}" onclick="switchBattleTab('shop')">${ico('potion', 13)} Лавка</button>
        <button class="sub-tab-btn ${state.battleTab === 'ranks' ? 'active' : ''}" onclick="switchBattleTab('ranks')">${ico('trophy', 13)} Ранги</button>`;

      const box = document.getElementById('battleSubContent');
      if (state.battleTab === 'arena') {
        renderArenaSub(box);
      } else if (state.battleTab === 'tower') {
        renderTowerSub(box);
        const hero = box.querySelector('.tower-hero');
        if (hero) ensureOrnateCorners(hero, 'ornate-md');
      } else if (state.battleTab === 'ranks') {
        renderRanksSub(box);
      } else {
        renderItemShopSub(box);
        box.querySelectorAll('.shop-item').forEach(el => ensureOrnateCorners(el, 'ornate-btn'));
      }
    }

    function renderArenaSub(box) {
      const lg = getLeagueByTrophies();
      const nextLg = getNextLeague();
      const pct = nextLg ? Math.min(100, Math.round(((state.arena.trophies - lg.min) / (nextLg.min - lg.min)) * 100)) : 100;
      if (!currentArenaOpps.length || currentArenaOpps[0].matchedPower!==getSquadPower()) currentArenaOpps = PvPAdapter.getOpponents(getSquadPower(), lg);
      const squad = getTopSquad();

      box.innerHTML = `
        <div class="league-banner-v2 ornate-md">
          ${ornCornersHTML()}
          <div class="league-top-row">
            ${renderRankBadgeImg(lg.id, 66, lg.color)}
            <div style="flex:1;min-width:0;">
              <div style="font-size:15.5px;font-weight:900;color:${lg.color};display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                ${ico('trophy', 15, lg.color)} ${lg.name}
                <span style="font-size:11px;color:var(--text-dim);font-weight:700;">(${lg.id + 1}/16)</span>
              </div>
              <div style="font-size:11px;color:#cdd4e6;margin-top:2px;">
                Кубки: <b style="color:#fff;">${state.arena.trophies}</b>
                ${nextLg ? `/ ${nextLg.min} до ${nextLg.name}` : '(Макс. лига!)'}
              </div>
            </div>
            <button class="btn-refresh-gold" onclick="refreshArenaOpponents()">Обновить</button>
          </div>

          <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%;"></div></div>

          <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#c2c9dc;">
            <span>Победа: <b style="color:#34d399;">+${lg.winCup}</b> • Поражение: <b style="color:#fb7185;">-${lg.loseCup}</b></span>
            <span>Боты · Энергия <b id="meter">${state.arena.energy}/5</b></span>
          </div>
        </div>

        <div class="arena-hint-txt">Выбери соперника и собери отряд</div>

        ${currentArenaOpps.map((o, idx) => {
          const leadCard = o.squad[0]?.card || CARDS_DB[0];
          const avatarSvg = renderCharacterArt(leadCard);
          return `
            <div class="opp-card-v2 ornate-md">
              ${ornCornersHTML()}
              <div class="opp-avatar-ring">${avatarSvg}</div>
              <div class="opp-center-col">
                <div style="font-size:13.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${o.name} <span style="font-size:11px;color:#f3c95b;font-weight:800;">(${o.trophies} куб.)</span>
                </div>
                <div style="font-size:10.5px;color:#bcc4d9;">
                  Сила: <b style="color:#fff;">${formatNum(o.totalPow)}</b> • Награда: <b style="color:#fbe08b;">+${formatNum(o.rewardCoins)}</b>
                </div>
                <div class="opp-preview-row" style="gap:4px;">
                  ${o.squad.map(s => {
                    const el = ELEMENTS[s.card.element] || ELEMENTS.light;
                    return `<span class="opp-pill-el" style="--el-bg:${el.color}24;--el-bd:${el.color}88;">
                      <span class="tiny">${renderCharacterArt(s.card)}</span>${s.card.rank}
                    </span>`;
                  }).join('')}
                </div>
              </div>
              <button class="btn-challenge" ${state.arena.energy <= 0 || !squad.length ? 'disabled' : ''} onclick="openBattlePrep('arena', ${idx})">
                ${ico('swords', 13, '#fff6e0')} Вызов
              </button>
            </div>`;
        }).join('')}`;
    }

    function renderRanksSub(box) {
      const curLg = getLeagueByTrophies();
      box.innerHTML = `
        <div class="arena-hint-txt" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Лиги Арены (16 рангов)</span>
          <span style="color:var(--gold-bright);">Твои кубки: ${state.arena.trophies}</span>
        </div>
        <div class="rank-list-wrap">
          ${ARENA_LEAGUES.map(l => {
            const isCur = l.id === curLg.id;
            const isReached = state.arena.peakTrophies >= l.min || state.arena.trophies >= l.min || !!state.arena.claimedLeagues[l.id];
            const rewards = [];
            if (l.reward.coins) rewards.push(`+${formatNum(l.reward.coins)} монет`);
            if (l.reward.pack) rewards.push(`Пак ${l.reward.pack}`);
            if (l.reward.item && ITEMS_DB[l.reward.item]) rewards.push(ITEMS_DB[l.reward.item].name);
            const rewardStr = rewards.length ? rewards.join(' • ') : 'Стартовая лига';

            let badge = `<span class="rank-status-tag lock">${l.min} куб.</span>`;
            if (isCur) badge = `<span class="rank-status-tag cur">Текущая</span>`;
            else if (isReached) badge = `<span class="rank-status-tag done">Открыто ✓</span>`;

            return `
              <div class="rank-row-card ornate-md ${isCur ? 'is-current' : ''} ${!isReached ? 'is-locked' : ''}">
                ${ornCornersHTML()}
                ${renderRankBadgeImg(l.id, 48, l.color)}
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13.5px;font-weight:900;color:${l.color};">${l.name} <span style="font-size:10px;color:var(--text-dim);">от ${l.min} куб.</span></div>
                  <div style="font-size:10.5px;color:#fbe08b;font-weight:700;margin-top:2px;">${rewardStr}</div>
                  <div style="font-size:9.5px;color:#9ea7be;margin-top:1px;">Победа: +${l.winCup} • Поражение: -${l.loseCup}</div>
                </div>
                ${badge}
              </div>`;
          }).join('')}
        </div>`;
    }
    let battleClockInt = null;
    let battleAuto = true;
    let battlePaused = false;

    const POTION_IMG_MAP = {
      heal: 'pot_heal.webp',
      shield: 'pot_shield.webp',
      fury: 'pot_fury.webp',
      ult: 'pot_ult.webp',
      revive: 'pot_revive.webp'
    };

    function renderPotionIconImg(key, size = 24) {
      const it = ITEMS_DB[key];
      const src = POTION_IMG_MAP[key] || '';
      return `
        <img src="${src}" alt="${it.short}" style="width:${size}px;height:${size}px;object-fit:contain;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
        <span style="display:none;align-items:center;justify-content:center;width:${size}px;height:${size}px;">${ico(it.icon, size, it.color)}</span>`;
    }

    // --- 1. PRE-BATTLE CHARACTER PICKER (ANY OWNED CARDS, FOR BOTH ARENA & TOWER) ---
    function openBattlePrep(mode, param) {
      if (isBusy) return;
      if (mode === 'arena' && state.arena.energy <= 0) { showToast('Нет энергии Арены'); return; }
      const ownedAny = CARDS_DB.some(c => (state.owned[c.id] || 0) > 0);
      if (!ownedAny) { showToast('Сначала выбей хотя бы 1 карту из паков'); return; }

      SoundFX.click();
      // Ensure squadOrder is initialized with valid owned cards
      getTopSquad();

      if (mode === 'arena') {
        const opp = currentArenaOpps[param];
        const lg = getLeagueByTrophies();
        pendingBattleConfig = {
          mode: 'arena', opp, biomeIdx: lg.biome,
          enemyName: opp.name, enemyTrophies: opp.trophies,
          enemyLeague: getLeagueByTrophies(opp.trophies),
          enemySquad: opp.squad
        };
      } else {
        const td = getTowerFloorData(param);
        pendingBattleConfig = {
          mode: 'tower', td, biomeIdx: td.biomeIdx,
          enemyName: td.isBoss ? `БОСС • Этаж ${td.floor}` : `Башня • Этаж ${td.floor}`,
          enemyLeague: null,
          enemySquad: td.squad
        };
      }
      renderPrepModal();
      document.getElementById('prepModal').classList.add('open');
    }

    function togglePickPrepCard(cardId) {
      if (!(state.owned[cardId] > 0)) return;
      SoundFX.click();
      const idx = state.squadOrder.indexOf(cardId);
      if (idx !== -1) {
        state.squadOrder.splice(idx, 1);
      } else {
        if (state.squadOrder.length >= 3) {
          showToast('Максимум 3 бойца. Убери одного, чтобы заменить');
          return;
        }
        state.squadOrder.push(cardId);
      }
      saveState();
      renderPrepModal();
    }

    function removePrepSlot(slotIdx) {
      if (slotIdx < 0 || slotIdx >= state.squadOrder.length) return;
      SoundFX.click();
      state.squadOrder.splice(slotIdx, 1);
      saveState();
      renderPrepModal();
    }

    function autoFillBestSquad() {
      SoundFX.click();
      const best3 = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0)
        .sort((a, b) => getCardPower(b) - getCardPower(a))
        .slice(0, 3);
      state.squadOrder = best3.map(c => c.id);
      saveState();
      renderPrepModal();
    }

    function clearPrepSquad() {
      SoundFX.click();
      state.squadOrder = [];
      saveState();
      renderPrepModal();
    }

    function renderPrepModal() {
      const cfg = pendingBattleConfig;
      if (!cfg) return;
      const pickedIds = (state.squadOrder || []).filter(id => (state.owned[id] || 0) > 0).slice(0, 3);
      const pickedCards = pickedIds.map(id => CARDS_DB.find(c => c.id === id)).filter(Boolean);
      const myPow = pickedCards.reduce((s, c) => s + Math.round(getCardPower(c)*towerBonus(cfg)), 0);
      const allOwned = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0)
        .sort((a, b) => getCardPower(b) - getCardPower(a));
      const isBossSolo = cfg.enemySquad.length === 1 && cfg.enemySquad[0].isBoss;

      document.getElementById('prepModalContent').innerHTML = `
        <div style="font-size:15.5px;font-weight:900;color:var(--gold-bright);display:flex;align-items:center;gap:6px;">
          ${ico('swords', 16, 'var(--gold)')} Выбор отряда перед боем
        </div>

        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:900;color:var(--crimson-glow);">
          <span>ВРАГ: ${cfg.enemyName}</span>
          <span>Сила: ${formatCompact(cfg.enemySquad.reduce((s, x) => s + x.power, 0))}</span>
        </div>
        <div class="prep-slots-row ${isBossSolo ? 'boss-solo' : ''}">
          ${cfg.enemySquad.map((s, i) => `
            <div class="prep-slot">
              ${!isBossSolo ? `<span class="prep-order-badge" style="border-color:var(--crimson);color:var(--crimson-glow);">${i + 1}</span>` : ''}
              ${renderEnemyUnitCard(s, 'sm')}
            </div>`).join('')}
        </div>

        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:2px;">
          <span style="font-size:11px;font-weight:900;color:var(--emerald);">ТВОЙ ОТРЯД (${pickedCards.length}/3) • ${formatCompact(myPow)}</span>
          <div style="display:flex;gap:5px;">
            <button class="autopick-btn" onclick="autoFillBestSquad()">Топ-3</button>
            <button class="autopick-btn" style="border-color:rgba(255,255,255,0.2);color:#cbd5e1;" onclick="clearPrepSquad()">Сброс</button>
          </div>
        </div>
        <div class="prep-slots-row">
          ${[0, 1, 2].map(i => {
            const c = pickedCards[i];
            if (!c) return `<div class="prep-empty-slot"><span>Слот ${i + 1}</span><span style="font-size:8.5px;opacity:0.7;">Выбери ниже</span></div>`;
            return `
              <div class="prep-slot" onclick="removePrepSlot(${i})" title="Нажми, чтобы убрать">
                <span class="prep-order-badge">${i + 1}</span>
                ${renderFramedCard(c, { size: 'sm', forceUnlocked: true })}
              </div>`;
          }).join('')}
        </div>

        <div style="width:100%;text-align:left;font-size:10.5px;font-weight:800;color:var(--text-dim);">
          Твои героини (нажми, чтобы добавить или убрать):
        </div>
        <div class="prep-roster-grid">
          ${allOwned.map(c => {
            const pIdx = pickedIds.indexOf(c.id);
            return `
              <div class="prep-roster-item ${pIdx !== -1 ? 'picked' : ''}" onclick="togglePickPrepCard('${c.id}')">
                ${pIdx !== -1 ? `<span class="prep-picked-num">${pIdx + 1}</span>` : ''}
                ${renderFramedCard(c, { size: 'sm', forceUnlocked: true })}
              </div>`;
          }).join('')}
        </div>

        <div style="display:flex;gap:8px;width:100%;margin-top:2px;">
          <button class="btn btn-secondary" style="flex:0.38;" onclick="hideModal('prepModal')">Отмена</button>
          <button class="btn-challenge" style="flex:1;padding:10px;" ${pickedCards.length === 0 ? 'disabled' : ''} onclick="launchEliminationBattle()">
            ${ico('swords', 14, '#fff6e0')} В БОЙ! (${pickedCards.length})
          </button>
        </div>`;
    }

    // Patch launchEliminationBattle to preserve isMob & mob reference
