    function renderFramedCard(card, opts = {}) {
      const ri = RANKS[card.rank];
      const el = ELEMENTS[card.element] || ELEMENTS.light;
      const owned = opts.forceUnlocked ? 1 : (state.owned[card.id] || 0);
      const unlocked = owned > 0;
      const lvl = opts.customLvl ?? getCardLevel(card.id);
      const isMax = lvl >= ri.maxLvl;
      const pow = opts.customPower ?? getCardPower(card, lvl);
      const inc = getCardIncomeHr(card, lvl);
      const sizeCls = opts.size ? `size-${opts.size}` : '';
      const holoCls = opts.holo && ri.animTier === 'ur' ? 'ur-holo' : '';
      const clickAttr = opts.onclick ? `onclick="${opts.onclick}"` : '';
      const iconSz = opts.size === 'sm' ? 9 : (opts.size === 'lg' ? 15 : 12);

      return `
        <div class="fcard r-${card.rank} ${sizeCls} ${holoCls} ${unlocked ? '' : 'locked'}" style="--rc-color:${ri.color};--rc-glow:${ri.color}40;" ${clickAttr}>
          <div class="fcard-fallback-bg">
            <span class="fcard-fallback-rank">${card.rank}</span>
            <div class="fcard-fallback-bar-name"></div>
            <div class="fcard-fallback-bar-stats"></div>
          </div>
          <span class="rank-tag">${card.rank}</span>
          <div class="fcard-char-window">${renderCharacterArt(card)}</div>
          <div class="fcard-elem-slot" style="--el-color:${el.color};" title="${el.name}">${ico(el.icon, iconSz, el.color)}</div>
          <div class="fcard-lvl-slot ${isMax ? 'maxed' : ''}">${isMax ? 'MAX' : `L${lvl}`}</div>
          ${opts.showDup && unlocked ? `<span class="fcard-dup-pill">x${owned}</span>` : ''}
          <div class="fcard-name-slot">${card.name}</div>
          <div class="fcard-pow-slot">${formatCompact(pow)}</div>
          <div class="fcard-inc-slot">+${formatCompact(inc)}/ч</div>
        </div>`;
    }
    function claimAccumulated() {
      processPassiveIncome();
      const whole = Math.floor(state.accumulatedCoins); if (whole <= 0) return showToast('Доход пока копится');
      state.coins += whole; state.accumulatedCoins -= whole;
      SoundFX.coin(); haptic('success'); showToast(`Собрано +${formatNum(whole)} монет`);
      saveState(); renderActiveView();
    }

    // =========================================================================
    // 8. ЕЖЕДНЕВНАЯ РУЛЕТКА (1 КРУТКА В ДЕНЬ)
    // =========================================================================
    let rouletteAngle = 0;
    function getTodayStr() { return new Date().toISOString().slice(0, 10); }
    function canSpinRoulette() { return state.roulette.lastSpinDate !== getTodayStr(); }

    function buildRouletteSVG() {
      const n = ROULETTE_SECTORS.length, step = 360 / n;
      let slices = '';
      ROULETTE_SECTORS.forEach((s, i) => {
        const a1 = (i * step - 90) * Math.PI / 180;
        const a2 = ((i + 1) * step - 90) * Math.PI / 180;
        const x1 = 100 + 100 * Math.cos(a1), y1 = 100 + 100 * Math.sin(a1);
        const x2 = 100 + 100 * Math.cos(a2), y2 = 100 + 100 * Math.sin(a2);
        const midDeg = i * step + step / 2;
        slices += `<path d="M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z" fill="${['#252363','#583581','#192960','#37336a','#213467','#493170','#242859','#853958'][i]}" stroke="#eac883" stroke-width="1.5"/>
          <g transform="rotate(${midDeg} 100 100)"><text x="100" y="29" fill="#fff" font-size="8.8" font-weight="900" text-anchor="middle">${s.short}</text><text x="100" y="58" fill="#ffdb83" font-size="21" text-anchor="middle">${['✦','✧','✚','♢','ϟ','♢','✦','♛'][i]}</text></g>`;
      });
      return `<svg viewBox="0 0 200 200" style="width:100%;height:100%;display:block;">${slices}</svg>`;
    }

    function openRouletteModal() {
      SoundFX.click();
      const ready = canSpinRoulette();
      document.getElementById('rouletteModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;display:flex;align-items:center;gap:7px;color:var(--gold-bright);">${ico('roulette',18,'var(--gold)')} Ежедневная рулетка</div>
        <div style="font-size:11px;color:var(--text-dim);">1 бесплатная крутка раз в день. Монеты, паки, энергия и Джекпот!</div>
        <div class="roulette-wrap">
          <div class="roulette-pin"></div>
          <div class="roulette-wheel" id="dailyWheelEl" style="transform:rotate(${rouletteAngle}deg);">${buildRouletteSVG()}</div>
          <div class="roulette-hub">✦</div>
        </div>
        <div id="rouletteResText" style="font-size:12px;font-weight:800;min-height:18px;color:var(--gold-bright);"></div>
        <button class="btn btn-primary" id="spinRouletteBtn" style="width:100%;" ${ready ? '' : 'disabled'} onclick="spinDailyRoulette()">${ready ? 'Крутить рулетку!' : 'Уже крутил сегодня — приходи завтра'}</button>
        <button class="btn btn-secondary" style="width:100%;" onclick="if(!isBusy) hideModal('rouletteModal')">Закрыть</button>`;
      document.getElementById('rouletteModal').classList.add('open');
    }

    function spinDailyRoulette() {
      if (isBusy || !canSpinRoulette()) return;
      isBusy = true;
      document.getElementById('spinRouletteBtn').disabled = true;

      const totalW = ROULETTE_SECTORS.reduce((a, s) => a + s.weight, 0);
      let r = Math.random() * totalW, winIdx = 0;
      for (let i = 0; i < ROULETTE_SECTORS.length; i++) {
        if (r < ROULETTE_SECTORS[i].weight) { winIdx = i; break; }
        r -= ROULETTE_SECTORS[i].weight;
      }

      const step = 360 / ROULETTE_SECTORS.length;
      const targetCenter = winIdx * step + step / 2;
      const jitter = (Math.random() - 0.5) * (step * 0.52);
      const landDeg = (360 - targetCenter + jitter + 360) % 360;
      rouletteAngle = Math.ceil(rouletteAngle / 360) * 360 + 360 * 6 + landDeg;

      document.getElementById('dailyWheelEl').style.transform = `rotate(${rouletteAngle}deg)`;

      let ticks = 0;
      const tInt = setInterval(() => { ticks++; SoundFX.tick(); if (ticks >= 26) clearInterval(tInt); }, 145);

      setTimeout(() => {
        clearInterval(tInt);
        const rewardMsg = ROULETTE_SECTORS[winIdx].apply();
        state.roulette.lastSpinDate = getTodayStr();
        SoundFX.win(); haptic('success');
        const resEl = document.getElementById('rouletteResText');
        if (resEl) resEl.textContent = `Выигрыш: ${rewardMsg}`;
        showToast(rewardMsg);
        isBusy = false; saveState(); renderActiveView();
      }, 4350);
    }

    // =========================================================================
    // 10. ПАКИ И КИНЕМАТОГРАФИЧНОЕ ОТКРЫТИЕ
    // =========================================================================
    function rollRank(weights) {
      const entries = Object.entries(weights).filter(([, w]) => w > 0);
      let r = Math.random() * entries.reduce((a, [, w]) => a + w, 0);
      for (const [rank, w] of entries) { if (r < w) return rank; r -= w; }
      return entries[0][0];
    }

    function buySelectedPack(qty = 1) {
      if (isBusy) return;
      const pack = PACKS.find(p => p.id === state.selectedPackId);
      const totalCost = pack.price * qty;
      if (state.coins < totalCost) { SoundFX.lose(); haptic('error'); showToast(`Нужно ${formatNum(totalCost)} монет`); return; }
      state.coins -= totalCost;
      state.packInventory[pack.id] = (state.packInventory[pack.id] || 0) + qty;
      SoundFX.coin(); haptic('medium'); showToast(`Куплено: ${qty} шт. (${pack.name})`);
      saveState(); renderActiveView();
    }

    function handleStagePackClick() {
      if ((state.packInventory[state.selectedPackId] || 0) > 0) openPacks(1); else buySelectedPack(1);
    }

    function openPacks(count) {
      if (isBusy) return;
      const pack = PACKS.find(p => p.id === state.selectedPackId);
      const have = state.packInventory[pack.id] || 0;
      if (have <= 0) { haptic('warning'); showToast('Нет паков в наличии'); return; }

      const toOpen = Math.min(count, have);
      state.packInventory[pack.id] -= toOpen;
      const drops = [];
      for (let i = 0; i < toOpen; i++) {
        const rank = rollRank(pack.weights);
        const pool = CARDS_DB.filter(c => c.rank === rank);
        const card = pool[Math.floor(Math.random() * pool.length)];
        const isNew = !(state.owned[card.id] > 0);
        state.owned[card.id] = (state.owned[card.id] || 0) + 1;
        drops.push({ card, isNew });
      }
      state.stats.packsOpened += toOpen; state.stats.totalDrops += toOpen;
      addXP(pack.xp * toOpen); saveState();

      if (!state.settings.packAnimation || toOpen > 1) {
        drops.sort((a, b) => RANKS[b.card.rank].order - RANKS[a.card.rank].order);
        SoundFX.packPop(RANKS[drops[0].card.rank].animTier); haptic('success');
        if (toOpen === 1) {
          const d = drops[0];
          showToast(`[${d.card.rank}] ${d.card.name} ${d.isNew ? '(НОВАЯ)' : '(Дубль)'}`);
        } else showMultiOpenModal(pack, drops);
        renderActiveView();
        return;
      }
      playSingleOpenAnimation(pack, drops[0]);
    }

    function playSingleOpenAnimation(pack, drop) {
      isBusy = true;
      const ov = document.getElementById('openingOverlay'), rays = document.getElementById('openingRays');
      const burst = document.getElementById('openingBurst'), parts = document.getElementById('openingParticles');
      const hype = document.getElementById('openingHypeTag'), clone = document.getElementById('openingPackClone');
      const stage = document.getElementById('revealCardStage');
      const rInfo = RANKS[drop.card.rank], pInfo = RANKS[pack.id], tier = rInfo.animTier;

      ov.classList.remove('screen-shake'); ov.style.setProperty('--ov-bg', `${pInfo.color}30`);
      rays.className = 'opening-rays'; burst.className = 'opening-burst'; parts.innerHTML = '';
      hype.style.display = 'none'; hype.className = 'opening-hype-tag';
      stage.className = 'reveal-card-stage'; stage.innerHTML = '';

      if (tier === 'ur') { hype.textContent = 'БОЖЕСТВЕННЫЙ ДРОП UR'; hype.classList.add('ur-tag'); hype.style.display = 'inline-block'; }
      else if (tier === 'high' || tier === 'mid') { hype.textContent = `РАНГ ${drop.card.rank}`; hype.style.setProperty('--tag-color', rInfo.color); hype.style.display = 'inline-block'; }

      clone.innerHTML = `<div class="pack-foil charge-anim" style="--pack-glow:${pInfo.color};">${renderPackVisual(pack)}</div>`;
      ov.classList.add('active'); SoundFX.packCharge();
      haptic(tier === 'ur' || tier === 'high' ? 'heavy' : 'medium');

      setTimeout(() => {
        clone.innerHTML = '';
        ov.style.setProperty('--ov-bg', `${rInfo.color}38`);
        burst.style.setProperty('--burst-color', rInfo.color); burst.classList.add('flash');
        if (tier === 'ur' || tier === 'high') { ov.classList.add('screen-shake'); rays.style.setProperty('--rays-color', `${rInfo.color}48`); rays.classList.add('spin'); }
        const pCnt = tier === 'ur' ? 34 : (tier === 'high' ? 22 : 10);
        for (let i = 0; i < pCnt; i++) {
          const ang = (Math.PI * 2 * i) / pCnt, dist = 85 + Math.random() * 145;
          const d = document.createElement('div'); d.className = 'spark-dot';
          d.style.setProperty('--tx', Math.round(Math.cos(ang)*dist)+'px'); d.style.setProperty('--ty', Math.round(Math.sin(ang)*dist)+'px');
          d.style.setProperty('--sp-color', rInfo.palette[i % rInfo.palette.length]);
          parts.appendChild(d);
        }
        SoundFX.packPop(tier); haptic('success');

        stage.innerHTML = `
          ${renderFramedCard(drop.card, { size: 'lg', forceUnlocked: true, holo: true })}
          <div style="font-size:12px;font-weight:900;color:${drop.isNew ? 'var(--emerald)' : 'var(--gold-bright)'};text-align:center;">
            ${drop.isNew ? 'НОВАЯ ГЕРОИНЯ!' : 'Дубль для Прокачки / Апгрейда'} • +${pack.xp} XP
          </div>`;
        stage.classList.add('show');
      }, 780);

      setTimeout(() => {
        ov.classList.remove('active', 'screen-shake');
        rays.className = 'opening-rays'; parts.innerHTML = '';
        isBusy = false; renderActiveView();
      }, tier === 'ur' ? 2550 : 2100);
    }

    function showMultiOpenModal(pack, drops) {
      document.getElementById('multiModalContent').innerHTML = `
        <div style="font-size:15px;font-weight:900;color:var(--gold-bright);">Открыто ${drops.length} паков (${pack.id})</div>
        <div style="font-size:11px;color:var(--emerald);font-weight:700;">Получено +${formatNum(pack.xp * drops.length)} XP</div>
        <div class="multi-drop-grid">
          ${drops.map(d => `
            <div style="position:relative;">
              ${renderFramedCard(d.card, { size: 'sm', forceUnlocked: true })}
              ${d.isNew ? '<span style="position:absolute;top:4px;left:50%;transform:translateX(-50%);z-index:9;background:var(--emerald);color:#08090d;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:4px;">NEW</span>' : ''}
            </div>`).join('')}
        </div>
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('multiModal')">Забрать всё</button>`;
      document.getElementById('multiModal').classList.add('open');
    }

    // =========================================================================
    // 11. ПРОКАЧКА КАРТ (С НОВОЙ РАМКОЙ И СТИХИЕЙ)
    // =========================================================================
    function openCardModal(cardId) {
      const card = CARDS_DB.find(c => c.id === cardId);
      if (!card) return;
      const count = state.owned[card.id] || 0;
      if (!count) return previewCard(card);
      SoundFX.click();
      const ri = RANKS[card.rank], el = ELEMENTS[card.element], lvl = getCardLevel(card.id);
      const power = getCardPower(card), nextPower = lvl < ri.maxLvl ? getCardPower(card, lvl + 1) : power;
      const inc = getCardIncomeHr(card), dupsAvailable = count - 1;
      const { maxed, copiesNeeded, coinsNeeded } = getCardUpgradeCost(card);
      const cost=trainingCost(card);
      const canUpgrade = !maxed && state.coins>=cost.total;

      document.getElementById('cardModalContent').innerHTML = `
        <div style="font-size:11px;font-weight:800;color:var(--gold-bright);">УРОВЕНЬ ${lvl} / ${ri.maxLvl} • ДУБЛЕЙ: ${dupsAvailable}</div>
        <button class="favorite" onclick="chooseHero('${card.id}')">♡ В лобби</button><div style="width:min(190px,29vh);">${renderFramedCard(card, { size: 'lg', forceUnlocked: true, holo: true })}</div>
        <div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:${el.color};font-weight:800;">
          ${ico(el.icon, 14, el.color)} Стихия: ${el.name} • Сильна против: ${ELEMENTS[el.beats].name} (+25%)
        </div>
        <div style="font-size:11px;color:var(--text-dim);">${card.title} • Потолок силы: ${formatNum(ri.maxPower)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;">
          <div class="stat-box"><span class="stat-box-label">Боевая сила</span><span class="stat-box-val" style="color:var(--crimson-glow);display:flex;align-items:center;justify-content:center;gap:4px;">${ico('swords', 14)} ${formatNum(power)}</span></div>
          <div class="stat-box"><span class="stat-box-label">Доход / час</span><span class="stat-box-val" style="color:var(--gold-bright);display:flex;align-items:center;justify-content:center;gap:4px;">${ico('bolt', 14)} ${formatNum(inc)}</span></div>
        </div>
        <div style="width:100%;background:var(--bg-panel);border:1px solid var(--border-subtle);border-radius:11px;padding:10px;display:flex;flex-direction:column;gap:6px;">
          ${maxed
            ? `<div style="font-size:12px;font-weight:900;color:var(--gold-bright);">МАКСИМАЛЬНЫЙ УРОВЕНЬ РАНГА ${card.rank}</div>`
            : `<div style="font-size:11.5px;font-weight:800;">Прокачка до LVL ${lvl + 1} (${formatNum(power)} → ${formatNum(nextPower)})</div>
               <div style="font-size:11px;color:var(--text-dim);">Дубли ${cost.spent}/${copiesNeeded} · <b>${formatNum(cost.total)} монет</b>${cost.extra?' (включая '+formatNum(cost.extra)+' за недостающие дубли)':''}</div>
               <button class="btn btn-emerald" style="width:100%;" ${canUpgrade ? '' : 'disabled'} onclick="upgradeCardLevel('${card.id}')">${ico('arrowUp', 14)} Прокачать героиню</button>`
          }
        </div>
        <button class="btn btn-secondary" style="width:100%;" onclick="hideModal('cardModal')">Закрыть</button>`;
      document.getElementById('cardModal').classList.add('open');
    }

    function trainingCost(card){
      const {copiesNeeded,coinsNeeded}=getCardUpgradeCost(card)
      const spent=Math.min(copiesNeeded,Math.max(0,(state.owned[card.id]||0)-1))
      const extra=(copiesNeeded-spent)*RANKS[card.rank].value*2
      return {total:coinsNeeded+extra,spent,extra}
    }
    function upgradeCardLevel(cardId) {
      const card = CARDS_DB.find(c => c.id === cardId);
      const dups = (state.owned[cardId] || 0) - 1;
      const { maxed, copiesNeeded, coinsNeeded } = getCardUpgradeCost(card);
      const cost=trainingCost(card);
      if (maxed || dups<0 || state.coins<cost.total) return;
      state.owned[cardId]-=cost.spent; state.coins-=cost.total;
      state.cardLevels[cardId] = getCardLevel(cardId) + 1;
      addXP(20 * RANKS[card.rank].order);
      SoundFX.win(); haptic('success');
      showToast(`${card.name} повышена до LVL ${state.cardLevels[cardId]}`);
      saveState(); openCardModal(cardId); renderActiveView();
    }

    // =========================================================================
    // 12. АПГРЕЙДЕР
    // =========================================================================
    let upgSelectedInputs = [], upgTargetId = null, upgCurrentAngle = 0;
    let drawerMode = 'my', drawerRankFilter = 'ALL';

    function openUpgraderDrawer(mode) {
      if (isBusy) return;
      SoundFX.click(); drawerMode = mode; drawerRankFilter = 'ALL';
      document.getElementById('drawerSearch').value = '';
      document.getElementById('drawerTitle').textContent = mode === 'my' ? 'Выбор карт для ставки (до 5 шт.)' : 'Выбор желаемой карты';
      document.getElementById('drawerDupsWrap').style.display = mode === 'my' ? 'flex' : 'none';
      renderDrawerRankChips(); renderDrawerGrid();
      document.getElementById('upgraderDrawer').classList.add('open');
    }
    function closeUpgraderDrawer() { document.getElementById('upgraderDrawer').classList.remove('open'); updateUpgraderUI(); }
    function renderDrawerRankChips() {
      const ranks = drawerMode === 'target' ? ['ALL', ...RANK_KEYS.slice(1)] : ['ALL', ...RANK_KEYS];
      document.getElementById('drawerRankChips').innerHTML = ranks.map(r => `<button class="chip ${drawerRankFilter === r ? 'active' : ''}" onclick="setDrawerRank('${r}')">${r === 'ALL' ? 'Все' : r}</button>`).join('');
    }
    function setDrawerRank(r) { SoundFX.click(); drawerRankFilter = r; renderDrawerRankChips(); renderDrawerGrid(); }

    function renderDrawerGrid() {
      const grid = document.getElementById('drawerGrid');
      const q = (document.getElementById('drawerSearch').value || '').trim().toLowerCase();
      const dupsOnly = document.getElementById('drawerDupsOnly').checked;

      if (drawerMode === 'my') {
        const list = CARDS_DB.filter(c => {
          const cnt = state.owned[c.id] || 0;
          if (cnt <= 0 || (dupsOnly && cnt <= 1)) return false;
          if (drawerRankFilter !== 'ALL' && c.rank !== drawerRankFilter) return false;
          if (q && !`${c.name} ${c.title}`.toLowerCase().includes(q)) return false;
          return true;
        }).sort((a, b) => RANKS[b.rank].order - RANKS[a.rank].order);

        if (!list.length) {
          grid.innerHTML = `<div style="grid-column:span 3;text-align:center;font-size:12px;color:var(--text-dim);padding:24px 10px;">Нет подходящих карт. Сними фильтр «Дубли» или открой паки.</div>`;
          return;
        }
        grid.innerHTML = list.map(c => {
          const used = upgSelectedInputs.filter(id => id === c.id).length;
          const left = Math.max(0,(state.owned[c.id] || 0) - used - 1);
          return `
            <div class="drawer-card ${used > 0 ? 'selected' : ''}" onclick="toggleUpgInput('${c.id}')">
              ${renderFramedCard(c, { size: 'sm', forceUnlocked: true })}
              ${used > 0 ? `<span style="position:absolute;top:6px;right:6px;z-index:9;background:var(--emerald);color:#08090d;font-size:9px;font-weight:900;padding:1px 5px;border-radius:4px;">+${used}</span>` : ''}
              <div style="font-size:9.5px;color:var(--text-dim);font-weight:800;">Дубли: ${left}</div>
            </div>`;
        }).join('');
      } else {
        const list = CARDS_DB.filter(c => RANKS[c.rank].order >= 2 && (drawerRankFilter === 'ALL' || c.rank === drawerRankFilter) && (!q || `${c.name} ${c.title}`.toLowerCase().includes(q)))
          .sort((a, b) => RANKS[b.rank].order - RANKS[a.rank].order);
        grid.innerHTML = list.map(c => `
          <div class="drawer-card ${upgTargetId === c.id ? 'target-selected' : ''}" onclick="selectUpgTarget('${c.id}')">
            ${renderFramedCard(c, { size: 'sm', forceUnlocked: true })}
          </div>`).join('');
      }
    }

    function toggleUpgInput(cardId) {
      if (isBusy) return;
      const used = upgSelectedInputs.filter(id => id === cardId).length, owned = state.owned[cardId] || 0;
      if(owned<2)return showToast('Последняя копия остаётся в коллекции');
      if (used >= owned-1) {
        const idx = upgSelectedInputs.lastIndexOf(cardId);
        if (idx !== -1) upgSelectedInputs.splice(idx, 1);
      } else if (upgSelectedInputs.length >= 5) { showToast('Максимум 5 карт в ставке'); return; }
      else {

        upgSelectedInputs.push(cardId);
      }
      SoundFX.click(); updateUpgraderUI(); renderDrawerGrid();
    }
    function selectUpgTarget(cardId) { if (isBusy) return; SoundFX.click(); upgTargetId = cardId; closeUpgraderDrawer(); }

    function autoPickDuplicates(targetPct) {
      if (isBusy) return;
      const tCard = CARDS_DB.find(c => c.id === upgTargetId);
      if (!tCard) { showToast('Сначала выбери желаемую карту'); openUpgraderDrawer('target'); return; }
      const neededVal = (targetPct / 85) * RANKS[tCard.rank].value;
      const spares = [];
      for (const c of CARDS_DB) {
        const extra = (state.owned[c.id] || 0) - 1;
        for (let i = 0; i < Math.min(extra,5); i++) spares.push({ id: c.id, val: RANKS[c.rank].value });
      }
      if (!spares.length) { showToast('Нет свободных дублей'); return; }
      spares.sort((a, b) => b.val - a.val);
      const picked = []; let sum = 0;
      for (const s of spares) {
        if (picked.length >= 5) break;
        if (sum + s.val <= neededVal * 1.15 || picked.length === 0) { picked.push(s.id); sum += s.val; if (sum >= neededVal * 0.92) break; }
      }
      upgSelectedInputs = picked; SoundFX.click(); updateUpgraderUI(); showToast(`Подобрано дублей: ${picked.length} шт.`);
    }

    function clearUpgrader() { if (isBusy) return; upgSelectedInputs = []; upgTargetId = null; document.getElementById('upgCoinSlider').value = 0; updateUpgraderUI(); }
    function getUpgraderCalc() {
      let inputVal = 0;
      for (const id of upgSelectedInputs) { const c = CARDS_DB.find(x => x.id === id); if (c) inputVal += RANKS[c.rank].value; }
      const sliderPct = Number(document.getElementById('upgCoinSlider')?.value || 0);
      const maxBoost = Math.min(state.coins, Math.max(500, Math.round(inputVal * 1.5)));
      const coinBoost = Math.round((sliderPct / 100) * maxBoost);
      const targetCard = CARDS_DB.find(x => x.id === upgTargetId);
      if (!targetCard || !upgSelectedInputs.length) return { chance: 0, coinBoost, inputVal };
      const chance = Math.max(1, Math.min(75, Math.round(((inputVal + coinBoost * 0.75) / RANKS[targetCard.rank].value) * 85 * 10) / 10));
      return { chance, coinBoost, inputVal };
    }

    function updateUpgraderUI() {
      const { chance, coinBoost } = getUpgraderCalc();
      document.getElementById('upgCoinBoostVal').innerHTML = `${formatNum(coinBoost)} ${ico('coin', 12, 'var(--gold)')}`;
      document.getElementById('upgChanceText').textContent = `${chance}%`;
      document.getElementById('upgStatusText').textContent = chance > 0 ? 'Шанс успеха' : 'Выбери карты';
      document.getElementById('wheelChanceArc').style.strokeDashoffset = (2 * Math.PI * 76) * (1 - chance / 100);

      const inSlot = document.getElementById('upgInputSlot');
      inSlot.classList.toggle('filled', upgSelectedInputs.length > 0);
      inSlot.innerHTML = upgSelectedInputs.length > 0
        ? `<div style="font-size:11px;color:var(--emerald);font-weight:900;">Ставка: ${upgSelectedInputs.length}/5</div>
           <div style="font-size:11px;font-weight:800;">${upgSelectedInputs.map(id=>`<span class="tiny">${renderCharacterArt(CARDS_DB.find(c=>c.id===id))}</span>`).join('')}</div>
           <div style="font-size:9.5px;color:var(--text-dim);">Нажми, чтобы изменить</div>`
        : `${ico('cards', 20, 'var(--gold)')}<div style="font-size:11.5px;font-weight:800;">Выбрать ставку</div><div style="font-size:9.5px;color:var(--text-dim);">До 5 дублей</div>`;

      const tCard = CARDS_DB.find(c => c.id === upgTargetId);
      const tSlot = document.getElementById('upgTargetSlot');
      tSlot.classList.toggle('filled', !!tCard);
      document.querySelector('.wheel-center .target-art')?.remove()
      if(tCard)document.querySelector('.wheel-center').insertAdjacentHTML('afterbegin',`<div class="target-art">${renderCharacterArt(tCard)}</div>`)
      tSlot.innerHTML = tCard
        ? `<span class="mini-pack-rank" style="background:${RANKS[tCard.rank].color};">${tCard.rank}</span>
           <div style="font-size:11px;font-weight:800;">${tCard.name}</div>
           <div style="font-size:9.5px;color:var(--text-dim);">Сменить цель</div>`
        : `${ico('spark', 20, 'var(--gold)')}<div style="font-size:11.5px;font-weight:800;">Выбрать цель</div><div style="font-size:9.5px;color:var(--text-dim);">Карта выше рангом</div>`;

      document.getElementById('upgSpinBtn').disabled = !(upgSelectedInputs.length > 0 && tCard && !isBusy);
    }

    function spinUpgrader() {
      if (isBusy) return;
      const { chance, coinBoost, inputVal } = getUpgraderCalc();
      const targetCard = CARDS_DB.find(x => x.id === upgTargetId);
      if (!targetCard || !upgSelectedInputs.length) return;
      if(upgSelectedInputs.some(id=>upgSelectedInputs.filter(x=>x===id).length>=(state.owned[id]||0))){clearUpgrader();showToast('Состав коллекции изменился');return}

      isBusy = true; document.getElementById('upgSpinBtn').disabled = true;
      for (const id of upgSelectedInputs) state.owned[id] = Math.max(0, (state.owned[id] || 0) - 1);
      state.coins = Math.max(0, state.coins - coinBoost);

      const isWin = Math.random() * 100 < chance;
      const targetDeg = isWin ? (Math.random() * Math.max(1, chance * 3.6 - 4) + 2) : (chance * 3.6 + 4 + Math.random() * Math.max(5, (100 - chance) * 3.6 - 8));
      upgCurrentAngle = Math.ceil(upgCurrentAngle / 360) * 360 + 360 * 5 + targetDeg;
      document.getElementById('wheelPointerWrap').style.transform = `rotate(${upgCurrentAngle}deg)`;

      let ticks = 0;
      const tickInt = setInterval(() => { ticks++; SoundFX.tick(); if (ticks % 4 === 0) haptic('light'); if (ticks >= 22) clearInterval(tickInt); }, 140);

      setTimeout(() => {
        clearInterval(tickInt);
        if (isWin) {
          state.owned[targetCard.id] = (state.owned[targetCard.id] || 0) + 1;
          state.stats.upgWins += 1;
          addXP(Math.max(15, RANKS[targetCard.rank].order * 18));
          SoundFX.win(); haptic('success');
          showToast(`УСПЕХ: Выбита [${targetCard.rank}] ${targetCard.name}`);
        } else {
          state.stats.upgLosses += 1;
          const xp = Math.max(10, Math.min(250, Math.round(inputVal * 0.025)));
          addXP(xp); SoundFX.lose(); haptic('error');
          showToast(`Не повезло. Утешительный +${xp} XP`);
        }
        upgSelectedInputs = []; document.getElementById('upgCoinSlider').value = 0;
        isBusy = false; saveState(); updateUpgraderUI(); renderTopbarAndIdle();
      }, 3550);
    }

    function renderPacksView() {
      const pack = PACKS.find(p => p.id === state.selectedPackId) || PACKS[0];
      const ri = RANKS[pack.id], qty = state.packInventory[pack.id] || 0;

      document.getElementById('stageBox').style.setProperty('--stage-aura', `${ri.color}2b`);
      const pill = document.getElementById('stageRankPill');
      pill.textContent = `РАНГ ${pack.id}`;
      pill.style.setProperty('--pack-glow', ri.color);
      pill.style.background = ri.animTier === 'ur'
        ? 'linear-gradient(90deg, #67e8f9 0%, #fde68a 55%, #f59e0b 100%)'
        : `linear-gradient(135deg, #ffffff55 0%, ${ri.color} 45%, ${ri.color} 100%)`;
      document.getElementById('stageQtyPill').textContent = `В наличии: ${qty} шт.`;

      const foil = document.getElementById('stagePackFoil');
      foil.style.setProperty('--pack-glow', ri.color);
      foil.classList.toggle('tier-ur', ri.animTier === 'ur');
      foil.innerHTML = renderPackVisual(pack);

      document.getElementById('stagePackName').textContent = `${pack.name} • ${pack.series}`;
      document.getElementById('stagePackOdds').textContent = `Шансы: ${pack.oddsLabel}`;
      const openBtn = document.getElementById('stageOpenBtn');
      openBtn.disabled = qty <= 0;
      openBtn.textContent = qty > 0 ? `Открыть x1 (${qty})` : 'Нет в наличии';
      ensureOrnateCorners(openBtn, 'ornate-btn');
      const buyBtn = document.getElementById('stageBuyBtn');
      buyBtn.disabled = state.coins < pack.price;
      buyBtn.innerHTML = `Купить ${formatNum(pack.price)} ${ico('coin', 13, 'var(--gold)')}`;
      ensureOrnateCorners(buyBtn, 'ornate-btn');
      document.getElementById('openX5Btn').disabled = qty < 2;
      document.getElementById('openX10Btn').disabled = qty < 2;
      document.getElementById('buyX5Btn').disabled = state.coins < pack.price * 5;

      const total = RANK_KEYS.reduce((s, r) => s + (state.packInventory[r] || 0), 0);
      document.getElementById('totalPacksOwnedLabel').textContent = `Всего: ${total}`;
      document.getElementById('packStrip').innerHTML = PACKS.map(p => {
        const q = state.packInventory[p.id] || 0;
        const isSel = p.id === state.selectedPackId;
        return `<div class="mini-pack-item ${isSel ? 'selected' : ''} ${q === 0 ? 'empty' : ''}" onclick="selectPack('${p.id}')">${renderPackVisual(p)}<span class="mini-pack-letter" style="color:${RANKS[p.id].color};">${p.id}</span><span class="mini-pack-qty">${q} шт.</span><span class="mini-pack-sub">${isSel ? 'Выбрано' : formatCompact(p.price)}</span></div>`;
      }).join('');
    }
    function selectPack(id) { if (isBusy) return; SoundFX.click(); state.selectedPackId = id; renderPacksView(); }

    function renderFilterChips() {
      document.getElementById('rankFilterChips').innerHTML = ['ALL', ...RANK_KEYS].map(r => `<button class="chip ${state.filterRank === r ? 'active' : ''}" onclick="setRankFilter('${r}')">${r === 'ALL' ? 'Все ранги' : r}</button>`).join('');
      document.getElementById('elemFilterChips').innerHTML = ['ALL', ...ELEMENT_KEYS].map(e => {
        if (e === 'ALL') return `<button class="chip ${state.filterElem === 'ALL' ? 'active' : ''}" onclick="setElemFilter('ALL')">Все стихии</button>`;
        const el = ELEMENTS[e];
        return `<button class="chip ${state.filterElem === e ? 'active' : ''}" onclick="setElemFilter('${e}')">${ico(el.icon, 11, state.filterElem === e ? '#08090d' : el.color)} ${el.name}</button>`;
      }).join('');
    }
    function setRankFilter(r) { SoundFX.click(); state.filterRank = r; renderFilterChips(); renderInventory(); }
    function setElemFilter(e) { SoundFX.click(); state.filterElem = e; renderFilterChips(); renderInventory(); }

    let albumFilter='all'
    function renderInventory() {
      const have=getUniqueCount(), total=CARDS_DB.length
      byId('album').innerHTML=`<div><strong>${have===total?'Коллекция собрана':'Собрано'} · ${have} / ${total}</strong><progress max="${total}" value="${have}"></progress></div><select aria-label="Статус карты" onchange="albumFilter=this.value;renderInventory()">
      ${Object.entries({all:'Все карты',owned:'Получены',missing:'Не собраны'}).map(([v,n])=>`<option value="${v}" ${albumFilter===v?'selected':''}>${n}</option>`).join('')}</select>`

      const q = (document.getElementById('searchInput').value || '').trim().toLowerCase(), sort = document.getElementById('sortSelect').value;
      const list = CARDS_DB.filter(c =>
        (albumFilter==='all'||(albumFilter==='owned')===!!state.owned[c.id]) &&
        (state.filterRank === 'ALL' || c.rank === state.filterRank) &&
        (state.filterElem === 'ALL' || c.element === state.filterElem) &&
        (!q || `${c.name} ${c.title}`.toLowerCase().includes(q))
      );
      list.sort((a, b) => {
        const ca = state.owned[a.id] || 0, cb = state.owned[b.id] || 0;
        if (sort === 'rankDesc') return RANKS[b.rank].order - RANKS[a.rank].order || cb - ca;
        if (sort === 'powerDesc') return getCardPower(b) - getCardPower(a);
        if (sort === 'countDesc') return cb - ca;
        return (cb > 0 ? 1 : 0) - (ca > 0 ? 1 : 0) || RANKS[b.rank].order - RANKS[a.rank].order;
      });
      document.getElementById('invOwnedCount').textContent = getUniqueCount();
      document.getElementById('invTotalCount').textContent = CARDS_DB.length;
      if(!list.length){byId('inventoryGrid').innerHTML='<p style="grid-column:1/-1;text-align:center">'+(have===total&&albumFilter==='missing'?'Все героини собраны!':'Нет карт по этим фильтрам')+'</p>';return}
      document.getElementById('inventoryGrid').innerHTML = list.map(c =>
        renderFramedCard(c, { showDup: true, onclick: `openCardModal('${c.id}')` })
      ).join('');
    }

