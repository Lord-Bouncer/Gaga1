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
        <div class="shopCover"><h2>Лавка<br>зелий</h2></div>
        <div class="shop-grid">
          ${ITEM_KEYS.map(k => {
            const it = ITEMS_DB[k], qty = state.items[k] || 0;
            return `
              <div class="shop-item ${it.rare ? 'rare-item' : ''}">
                <div class="shop-ico-box" style="background:${it.color}22;border-color:${it.color};color:${it.color};">${renderPotionIconImg(k, 49)}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:17px;font-weight:900;color:${it.rare ? 'var(--gold-bright)' : '#fff'};">${it.name} <span style="font-size:11px;color:var(--emerald);">(есть: ${qty})</span></div>
                  <div style="font-size:10.5px;color:var(--text-dim);line-height:1.25;">${it.desc}</div>
                  <div style="font-size:9.5px;color:var(--text-dim);margin-top:2px;">Лимит в бою: ${it.limit} шт.</div>
                </div>
                <button class="btn btn-sm btn-primary" ${state.coins < it.price ? 'disabled' : ''} onclick="buyPotion('${k}')">${stat('coin',formatNum(it.price))}</button>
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
        <div class="colosseum"><div>${renderRankBadgeImg(lg.id,104,lg.color)}<b>${lg.name}</b>
         <small>${stat('trophy',state.arena.trophies+(nextLg?' / '+nextLg.min:''))}</small>
         <progress max="100" value="${pct}"></progress>
         <span>${ico('energy',18)} Энергия <b id="meter">${state.arena.energy}/${state.arena.maxEnergy}</b></span></div></div>
        <div class="matchBar"><div>Соперники <small>· боты</small><span>${lg.loseCup?`При поражении ${stat('trophy','−'+lg.loseCup)}`:'Кубки защищены'}</span></div><button class="btn" onclick="refreshArenaOpponents()">↻ Обновить</button></div>
        ${currentArenaOpps.map((o,idx)=>`
        <article class="opp-card-v2 rival">
          <div class="duelhead"><strong>${o.name}</strong>${stat('trophy',o.trophies)}${stat('swords',formatNum(o.totalPow))}</div>
          <div class="lineup">${o.squad.map(u=>renderEnemyUnitCard(u)).join('')}</div>
          <div class="duelhead"><div><small>За победу</small><div class="prizes">${stat('coin','+'+o.rewardCoins)}${stat('xp','+'+o.rewardXp+' XP')}${stat('trophy','+'+lg.winCup)}</div></div>
          <button class="btn-challenge" ${state.arena.energy<=0||!squad.length?'disabled':''} onclick="openBattlePrep('arena',${idx})">Вызов</button></div>
        </article>`).join('')}`
    }

    function renderRanksSub(box) {
      const curLg = getLeagueByTrophies();
      box.innerHTML = `
        <h2>Ранги</h2><div class="arena-hint-txt" style="display:flex;justify-content:space-between;align-items:center;">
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
                ${renderRankBadgeImg(l.id, 66, l.color)}
                <div style="flex:1;min-width:0;">
                  <div style="font-size:18px;font-weight:900;color:${l.color};">${l.name} <span style="font-size:10px;color:var(--text-dim);">от ${l.min} куб.</span></div>
                  <div style="font-size:10.5px;color:#fbe08b;font-weight:700;margin-top:2px;">${rewardStr}</div>
                  <div style="font-size:9.5px;color:#9ea7be;margin-top:1px;">Победа: +${l.winCup} • ${l.loseCup?'Поражение −'+l.loseCup:'Кубки защищены'}</div>
                </div>
                <div class="award">${l.reward.coins||l.reward.pack||l.reward.item?relic("chest"):""}${badge}</div>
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
      prepQuery='';prepElement='';prepSort='power';new Image().src=mode+'_vs.webp';renderPrepModal();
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
      const panel=byId('prepModalContent'),y=byId('choices')?.scrollTop||0
      const bonus=towerBonus(cfg)
      panel.innerHTML=`<header class="duelhead"><strong>${cfg.enemyName}</strong>${stat('swords',formatCompact(cfg.enemySquad.reduce((s,x)=>s+x.power,0)))}</header>
      <div class="lineup enemy">${cfg.enemySquad.map(u=>`<div>${renderEnemyUnitCard(u)}<small>${ico((ELEMENTS[u.element||u.card?.element]||ELEMENTS.light).icon,13,(ELEMENTS[u.element||u.card?.element]||ELEMENTS.light).color)} ${formatCompact(u.power)}</small></div>`).join('')}</div>
      <div class="duelhead"><b>Отряд ${pickedCards.length}/3 ${stat('swords',formatCompact(myPow))}</b><button onclick="autoFillBestSquad()">Топ-3</button><button onclick="clearPrepSquad()">Сброс</button></div>
      <div class="lineup own">${[0,1,2].map(i=>{
       const c=pickedCards[i]
       return `<div>${c?renderFramedCard(c,{onclick:`removePrepSlot(${i})`}):`<div class="vacant">＋</div>`}<small>${i+1} · ${c?formatCompact(Math.round(getCardPower(c)*bonus)):'Слот'}</small></div>`
      }).join('')}</div>
      <div class="affinity">${bonus>1?'Бонус башни +'+Math.round((bonus-1)*100)+'% · ':''}Урон +25%　${['fire','nature','water','fire'].map(k=>ico(ELEMENTS[k].icon,16,ELEMENTS[k].color)).join(' › ')}　${ico('el_light',16,'gold')} ↔ ${ico('el_dark',16,'plum')}</div>
      <div class="finder"><input id="prepFind" aria-label="Поиск по имени" placeholder="Поиск…" oninput="prepQuery=this.value;prepList()">
      <select aria-label="Стихия" onchange="prepElement=this.value;prepList()"><option value="">Стихии</option>${ELEMENT_KEYS.map(k=>`<option value="${k}" ${prepElement===k?'selected':''}>${ELEMENTS[k].name}</option>`).join('')}</select>
      <select aria-label="Сортировка" onchange="prepSort=this.value;prepList()"><option value="power">Сила</option><option value="name" ${prepSort==='name'?'selected':''}>Имя</option></select></div>
      <div id="choices" class="shelf"></div>
      <div class="actions"><button class="btn" onclick="hideModal('prepModal')">Отмена</button><button class="btn-challenge" ${pickedCards.length?'':'disabled'} onclick="launchEliminationBattle()">В бой · ${pickedCards.length}</button></div>`
      byId('prepFind').value=prepQuery
      prepList()
      byId('choices').scrollTop=y
    }
    let prepQuery='',prepElement='',prepSort='power'
    function prepList(){
      const list=CARDS_DB.filter(c=>state.owned[c.id]&&(!prepElement||c.element===prepElement)&&c.name.toLowerCase().includes(prepQuery.trim().toLowerCase()))
      list.sort((a,b)=>prepSort==='name'?a.name.localeCompare(b.name,'ru'):getCardPower(b)-getCardPower(a))
      byId('choices').innerHTML=list.map(c=>{
        const i=state.squadOrder.indexOf(c.id)
        return `<div class="${i>=0?'inTeam':''}">${renderFramedCard(c,{onclick:`togglePickPrepCard('${c.id}')`})}<small>${i>=0?'✓ '+(i+1)+' · ':''}${formatCompact(getCardPower(c))}</small></div>`
      }).join('')||'<span>Нет карт</span>'
    }
