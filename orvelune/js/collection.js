    function claimAccumulated() {
      processPassiveIncome();
      const whole = Math.floor(state.accumulatedCoins); if (whole <= 0) return showToast('Доход пока копится');
      state.coins += whole; state.accumulatedCoins -= whole;
      SoundFX.coin(); haptic('success'); showToast(`Собрано +${formatNum(whole)} монет`);
      saveState(); renderActiveView(); animateIncome();
    }

    // =========================================================================
    // 8. ЕЖЕДНЕВНАЯ РУЛЕТКА (1 КРУТКА В ДЕНЬ)
    // =========================================================================
    let rouletteAngle = 0;
    function getTodayStr() { return new Date().toISOString().slice(0, 10); }
    function canSpinRoulette() { return state.roulette.lastSpinDate !== getTodayStr(); }

    // Keep visual labels tied to prize IDs. The rules own weights and rewards.
    const prizeArt = {
      c400:['400',0],c1200:['1 200',1],heal2:['Зелье ×2','heal'],
      packF2:['Пак F ×2','F'],energy3:['+3',2],packE:['Пак E','E','shield'],
      packD:['Пак D','D','fury'],jackpot:['Пак S','S','revive']
    }
    function buildRouletteSVG() {
      const total=ROULETTE_SECTORS.reduce((n,s)=>n+s.weight,0)
      const step=360/ROULETTE_SECTORS.length
      return ROULETTE_SECTORS.map((s,i)=>{
        const [label,art,extra]=prizeArt[s.id]||[s.short]
        const img=typeof art==='number'
          ? `<i style="background-position:${art%2*100}% ${Math.floor(art/2)*100}%"></i>`
          : art==='heal'?'<img src="pot_heal.webp" alt="">':art?renderPackVisual({id:art}):''
        const bonus=extra?`<img class="bonus" src="pot_${extra}.webp" alt="${{shield:'Щит Эгиды',fury:'Эликсир ярости',revive:'Воскрешение'}[extra]}">`:''
        return `<div class="slice" data-prize="${s.id}" style="--angle:${(i+.5)*step}deg"><div class="prize-face">
          <div class="gift">${img}${bonus}</div><b>${label}</b><small>${s.weight*100/total}%</small>
        </div></div>`
      }).join('')
    }
    let wheelCountdown
    function updateWheelTime(){
      const btn=byId('spinRouletteBtn')
      if(!byId('rouletteModal').classList.contains('open')||!btn){clearInterval(wheelCountdown);return}
      if(canSpinRoulette()){
        clearInterval(wheelCountdown)
        if(!isBusy){
          btn.disabled=false
          const result=byId('rouletteResText')
          if(result?.textContent==='Сегодня награда получена') result.textContent='Бонус · Жезл Феникса 2,5%'
          btn.textContent='Крутить'
        }
        return
      }
      const now=new Date(),midnight=new Date(now)
      midnight.setUTCHours(24,0,0,0)
      const seconds=Math.ceil((midnight-now)/1000)
      btn.textContent='Через '+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
    }
    function watchWheel(){
      clearInterval(wheelCountdown)
      updateWheelTime()
      if(!canSpinRoulette())wheelCountdown=setInterval(updateWheelTime,1000)
    }
    function openRouletteModal() {
      SoundFX.click();
      const ready = canSpinRoulette();
      document.getElementById('rouletteModalContent').innerHTML = `
        <div class="host"><h2>Колесо<br>фортуны</h2><p>Ежедневный подарок</p></div>
        <div class="roulette-wrap">
          <div class="roulette-pin"></div>
          <div class="roulette-wheel" id="dailyWheelEl" style="--spin:${rouletteAngle}deg">${buildRouletteSVG()}</div>
          <div class="roulette-hub">${navigationEmblem("packs")}</div>
        </div>
        <div class="jackpot">✦ Джекпот · Пак S + воскрешение ✦<small>Пак E + щит　·　Пак D + ярость</small></div><div id="rouletteResText" role="status">${ready?"Бонус · Жезл Феникса 2,5%":"Сегодня награда получена"}</div>
        <button class="btn btn-primary" id="spinRouletteBtn" style="width:100%;" ${ready ? '' : 'disabled'} onclick="spinDailyRoulette()">${ready ? 'Крутить' : 'Завтра'}</button>
        <button class="btn btn-secondary" style="width:100%;" onclick="if(!isBusy) hideModal('rouletteModal')">Закрыть</button>`;
      byId('rouletteModal').classList.add('open')
      watchWheel()
      byId('rouletteModalContent').querySelector(ready?'#spinRouletteBtn':'.btn-secondary').focus({preventScroll:true})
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

      byId('dailyWheelEl').style.setProperty('--spin', rouletteAngle+'deg');

      byId('dailyWheelEl').querySelector('.winner')?.classList.remove('winner')
      byId('rouletteResText').textContent='Колесо вращается…'
      byId('spinRouletteBtn').textContent='Вращение…'
      byId('rouletteModalContent').querySelector('.btn-secondary').disabled=true
      let ticks = 0;
      const tInt = setInterval(() => { ticks++; SoundFX.tick(); if (ticks >= 26) clearInterval(tInt); }, 145);

      setTimeout(() => {
        clearInterval(tInt);
        let rewardMsg = ROULETTE_SECTORS[winIdx].apply();
        if(Math.random()<.025){const w=armBy('w3_fire');if(bag(w).owned){state.coins+=2000;rewardMsg+=' +2000 монет'}rewardMsg+=' · '+grantArm(w)}
        state.roulette.lastSpinDate = getTodayStr();
        SoundFX.win(); haptic('success');
        byId('rouletteModalContent').querySelector('.btn-secondary').disabled=false
        watchWheel();byId('dailyWheelEl').querySelectorAll('.slice')[winIdx].classList.add('winner');const resEl = document.getElementById('rouletteResText');
        if (resEl) resEl.textContent = `Выигрыш: ${rewardMsg}`;
        if(!resEl)showToast(rewardMsg);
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
      mission('packs',toOpen);state.stats.packsOpened += toOpen; state.stats.totalDrops += toOpen;
      addXP(pack.xp * toOpen); saveState();

      if (!state.settings.packAnimation || toOpen > 1) {
        drops.sort((a, b) => RANKS[b.card.rank].order - RANKS[a.card.rank].order);
        SoundFX.packPop(RANKS[drops[0].card.rank].animTier); haptic('success');
        if (toOpen === 1) {
          const d = drops[0];
          showToast(`[${d.card.rank}] ${d.card.name} ${d.isNew ? '(НОВАЯ)' : '(Дубль)'}`);
        } else showMultiOpenModal(pack, drops);
        renderActiveView();
        if(toOpen===1&&drops[0].isNew)offerSouls([drops[0].card.id]);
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

      if (tier === 'ur') { hype.textContent = 'Ранг UR'; hype.classList.add('ur-tag'); hype.style.display = 'inline-block'; }
      else if (tier === 'high' || tier === 'mid') { hype.textContent = `РАНГ ${drop.card.rank}`; hype.style.setProperty('--tag-color', rInfo.color); hype.style.display = 'inline-block'; }

      clone.innerHTML = `<div class="pack-foil charge-anim" style="--pack-glow:${pInfo.color};">${renderPackVisual(pack)}</div>`;
      ov.classList.add('active'); SoundFX.packCharge();
      haptic(tier === 'ur' || tier === 'high' ? 'heavy' : 'medium');

      setTimeout(() => {
        clone.innerHTML = '';
        ov.style.setProperty('--ov-bg', `${rInfo.color}38`);
        burst.style.setProperty('--burst-color', rInfo.color); burst.classList.add('flash');
        if (tier === 'ur' || tier === 'high') { rays.style.setProperty('--rays-color', `${rInfo.color}48`); rays.classList.add('spin'); }
        const pCnt = state.settings.calm || state.settings.light || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : tier==='ur'?20:tier==='high'?14:7;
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
            ${drop.isNew ? 'Новая карта' : 'Дубль для улучшения'} • +${pack.xp} XP
          </div>`;
        stage.classList.add('show');
      }, 1020);

      setTimeout(() => {
        ov.classList.remove('active', 'screen-shake');
        rays.className = 'opening-rays'; parts.innerHTML = '';
        isBusy = false; renderActiveView();
        if(drop.isNew)offerSouls([drop.card.id]);
      }, tier === 'ur' ? 2850 : 2450);
    }

    const pendingSoulDrops=[]
    function showMultiOpenModal(pack, drops) {
      pendingSoulDrops.length=0
      for(const d of drops)if(d.isNew&&soulForms.has(d.card.id))pendingSoulDrops.push(d.card.id)
      const grouped=new Map()
      for(const d of drops){
        if(!grouped.has(d.card.id))grouped.set(d.card.id,{...d,n:0})
        grouped.get(d.card.id).n++
      }
      const rewards=drops.length>10?[...grouped.values()]:drops
      document.getElementById('multiModalContent').innerHTML = `
        <div style="font-size:15px;font-weight:900;color:var(--gold-bright);">Призыв ${pack.id} · ×${drops.length}</div>
        <div style="font-size:11px;color:var(--emerald);font-weight:700;">Получено +${formatNum(pack.xp * drops.length)} XP</div>
        <div class="multi-drop-grid" data-count="${rewards.length}">
          ${rewards.map(d => `
            <div style="position:relative;">
              ${renderFramedCard(d.card, { size: 'sm', forceUnlocked: true })}
              ${d.n>1?'<b class="rewardCount">×'+d.n+'</b>':''}
              ${d.isNew ? '<span style="position:absolute;top:5px;right:4px;z-index:9;background:var(--emerald);color:#08090d;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:4px;">Новая</span>' : ''}
            </div>`).join('')}
        </div>
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('multiModal')">Забрать всё</button>`;
      document.getElementById('multiModal').classList.add('open');
    }

    // =========================================================================
    // 11. ПРОКАЧКА КАРТ (С НОВОЙ РАМКОЙ И СТИХИЕЙ)
    // =========================================================================
    function trainingCost(card){
      const {copiesNeeded,coinsNeeded}=getCardUpgradeCost(card)
      const spent=Math.min(copiesNeeded,Math.max(0,(state.owned[card.id]||0)-1))
      const extra=(copiesNeeded-spent)*RANKS[card.rank].value*2
      return {total:coinsNeeded+extra,spent,extra}
    }
    function upgradeCardLevel(cardId) {
      const card = heroBy(cardId);
      const dups = (state.owned[cardId] || 0) - 1;
      const { maxed, copiesNeeded, coinsNeeded } = getCardUpgradeCost(card);
      const cost=trainingCost(card);
      if (maxed || dups<0 || state.coins<cost.total) return;
      state.owned[cardId]-=cost.spent; state.coins-=cost.total;
      const oldStars=starCount(card)
      state.cardLevels[cardId] = getCardLevel(cardId) + 1;
      addXP(20 * RANKS[card.rank].order);
      SoundFX.win(); haptic('success');
      showToast(`${card.name} повышена до LVL ${state.cardLevels[cardId]}`);
      saveState(); openCardModal(cardId); renderActiveView();
      if(starCount(card)>oldStars){
        byId('cardModalContent').querySelector('.arcStars').classList.add('kindle')
        showToast(`${card.name} · ${starCount(card)} ★`)
      }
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
          if (q && !soulSearch(c).toLowerCase().includes(q)) return false;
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
        const list = CARDS_DB.filter(c => RANKS[c.rank].order >= 2 && (drawerRankFilter === 'ALL' || c.rank === drawerRankFilter) && (!q || soulSearch(c).toLowerCase().includes(q)))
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
      const tCard = heroBy(upgTargetId);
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
    function getUpgraderCalc(withCoins=true) {
      let inputVal = 0;
      for (const id of upgSelectedInputs) { const c = heroBy(id); if (c) inputVal += RANKS[c.rank].value; }
      const sliderPct = withCoins ? Number(document.getElementById('upgCoinSlider')?.value || 0) : 0;
      const maxBoost = Math.min(state.coins, Math.max(500, Math.round(inputVal * 1.5)));
      const coinBoost = Math.round((sliderPct / 100) * maxBoost);
      const targetCard = heroBy(upgTargetId);
      if (!targetCard || !upgSelectedInputs.length) return { chance: 0, coinBoost, inputVal };
      const chance = Math.max(1, Math.min(75, Math.round(((inputVal + coinBoost * 0.75) / RANKS[targetCard.rank].value) * 85 * 10) / 10));
      return { chance, coinBoost, inputVal };
    }

    function updateUpgraderUI() {
      const { chance, coinBoost } = getUpgraderCalc();
      document.getElementById('upgCoinBoostVal').innerHTML = `${coinBoost && chance ? '+'+Number((chance-getUpgraderCalc(false).chance).toFixed(1))+' п.п. · ':''}${formatNum(coinBoost)} ${ico('coin', 14)}`;
      document.getElementById('upgChanceText').textContent = `${chance}%`;
      document.getElementById('wheelChanceArc').style.strokeDashoffset = (2 * Math.PI * 76) * (1 - chance / 100);

      const inSlot = document.getElementById('upgInputSlot');
      inSlot.classList.toggle('filled', upgSelectedInputs.length > 0);
      const target=heroBy(upgTargetId)
      for(const [slot,label,items,hint] of [
        [inSlot,'Ставка · '+upgSelectedInputs.length+'/5',upgSelectedInputs.map(id=>heroBy(id)),'Выбрать дубли'],
        [byId('upgTargetSlot'),'Желаемая карта',target?[target]:[],'Выбрать цель']
      ]){
        slot.classList.toggle('filled',!!items.length)
        slot.innerHTML=`<b>${label}</b><div class="offering" style="--n:${items.length}">${items.length?items.map(c=>renderFramedCard(c,{forceUnlocked:true})).join(''):ico('spark',35)}</div><small>${items.length?'Изменить':hint}</small>`
      }
      const button=byId('upgSpinBtn')
      button.disabled=!(upgSelectedInputs.length && target && !isBusy)
      button.textContent=isBusy?'Ритуал…':chance?'Усилить · '+chance+'%':!upgSelectedInputs.length?'Нужны дубли':'Нужна цель'
      byId('upgStatusText').textContent=chance?'Шанс успеха':'Выбери карты'
      byId('upgStatusText').dataset.risk=chance?'Риск '+Number((100-chance).toFixed(1))+'%':''
    }

    function spinUpgrader() {
      if (isBusy) return;
      const { chance, coinBoost, inputVal } = getUpgraderCalc();
      const targetCard = heroBy(upgTargetId);
      if (!targetCard || !upgSelectedInputs.length) return;
      if(upgSelectedInputs.some(id=>upgSelectedInputs.filter(x=>x===id).length>=(state.owned[id]||0))){clearUpgrader();showToast('Состав коллекции изменился');return}

      isBusy = true; document.getElementById('upgSpinBtn').disabled = true;
      byId('upgSpinBtn').textContent='Ритуал…'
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
        const firstWin=isWin&&!state.owned[targetCard.id]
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
          showToast(`Неудача · Дубли −${upgSelectedInputs.length} · Монеты −${formatNum(coinBoost)} · +${xp} XP`);
        }
        upgSelectedInputs = []; document.getElementById('upgCoinSlider').value = 0;
        isBusy = false; saveState(); updateUpgraderUI(); renderTopbarAndIdle();
        if(firstWin)offerSouls([targetCard.id]);
      }, 3550);
    }

    function renderPacksView() {
      const pack = PACKS.find(p => p.id === state.selectedPackId) || PACKS[0];
      const ri = RANKS[pack.id], qty = state.packInventory[pack.id] || 0;

      document.getElementById('stageBox').style.setProperty('--stage-aura', `${ri.color}2b`);
      const pill = document.getElementById('stageRankPill');
      pill.textContent = `РАНГ ${pack.id}`;
      pill.style.setProperty('--pack-glow', ri.color);
      const [, ,metal,jewel]=editions[RANK_KEYS.indexOf(pack.id)]
      byId('stageBox').style.setProperty('--enamel',jewel)
      byId('stageBox').style.setProperty('--edge',metal)
      document.getElementById('stageQtyPill').textContent = `В наличии: ${qty} шт.`;

      const foil = document.getElementById('stagePackFoil');
      foil.style.setProperty('--pack-glow', ri.color);
      foil.classList.toggle('tier-ur', ri.animTier === 'ur');
      foil.innerHTML = renderPackVisual(pack);

      document.getElementById('stagePackName').textContent = `${pack.name} • ${pack.series}`;
      const values=Object.entries(pack.weights).filter(([,n])=>n>0)
      const sum=values.reduce((n,[,w])=>n+w,0)
      byId('stagePackOdds').innerHTML=values.map(([rank,w])=>`<span><b style="--rank-light:${editions[RANK_KEYS.indexOf(rank)][2]}">${rank}</b> ${w*100/sum}%</span>`).join('')
      const openBtn = document.getElementById('stageOpenBtn');
      openBtn.disabled = qty <= 0;
      openBtn.textContent = qty > 0 ? 'Открыть ×1' : 'Нет в наличии';
      openBtn.classList.toggle('btn-primary',qty>0);
      const buyBtn = document.getElementById('stageBuyBtn');
      buyBtn.disabled = state.coins < pack.price;
      buyBtn.innerHTML = `Купить ${formatNum(pack.price)} ${ico('coin', 13, 'var(--gold)')}`;
      buyBtn.classList.toggle('btn-primary',!qty&&!buyBtn.disabled)

      document.getElementById('openX5Btn').disabled = qty < 5;
      document.getElementById('openX10Btn').disabled = qty < 10;
      const all=byId('openAllBtn')
      all.disabled=!qty
      all.textContent=qty?'Все ('+formatCompact(qty)+')':'Все'
      all.setAttribute('aria-label','Открыть все паки '+pack.id+' · '+qty)
      document.getElementById('buyX5Btn').disabled = state.coins < pack.price * 5;

      const total = RANK_KEYS.reduce((s, r) => s + (state.packInventory[r] || 0), 0);
      document.getElementById('totalPacksOwnedLabel').textContent = `Всего: ${total}`;
      document.getElementById('packStrip').innerHTML = PACKS.map(p => {
        const q = state.packInventory[p.id] || 0;
        const isSel = p.id === state.selectedPackId;
        return `<button aria-pressed="${isSel}" aria-label="Пак ${p.id}, ${q} шт." class="mini-pack-item ${isSel ? 'selected' : ''} ${q === 0 ? 'empty' : ''}" onclick="selectPack('${p.id}')">${renderPackVisual(p)}<span class="mini-pack-letter" style="color:${RANKS[p.id].color};">${p.id}</span><span class="mini-pack-qty">${q} шт.</span><span class="mini-pack-sub">${isSel ? 'Выбрано' : formatCompact(p.price)}</span></button>`;
      }).join('');
      const strip=byId('packStrip'),selected=strip.querySelector('.selected')
      if(selected){
        const left=selected.getBoundingClientRect().left-strip.getBoundingClientRect().left
        if(left<-1||left+selected.offsetWidth>strip.clientWidth+1)
          strip.scrollLeft+=left-strip.clientWidth/2+selected.offsetWidth/2
      }
      const mainPack=byId('stageBox').querySelector('.pack-3d-wrap')
      mainPack.setAttribute('aria-label',qty?'Открыть '+pack.name:'Купить '+pack.name+' за '+formatNum(pack.price))
      mainPack.disabled=!qty && buyBtn.disabled
    }
    function selectPack(id) { if (isBusy) return; SoundFX.click(); state.selectedPackId = id; renderPacksView();saveState(); }

    function moveStrip(direction){
      const strip=byId('packStrip')
      strip.scrollBy({left:direction*(strip.clientWidth-48),behavior:lowMotion()?'instant':'smooth'})
    }
    let albumFilter='all',albumSort='rankDesc'
    function renderFilterChips(){
      const select=(id,key,values,title)=>{
        byId(id).innerHTML=`<select aria-label="${title}">${['ALL',...values].map(k=>`<option value="${k}" ${state[key]===k?'selected':''}>${k==='ALL'?'Все':ELEMENTS[k]?.name||k}</option>`).join('')}</select>`
      }
      select('rankFilterChips','filterRank',RANK_KEYS,'Ранг')
      select('elemFilterChips','filterElem',ELEMENT_KEYS,'Стихия')
    }
    function showAlbumFilters(){
      renderFilterChips()
      byId('ownership').value=albumFilter
      byId('sortSelect').value=albumSort
      byId('albumDialog').showModal()
    }
    function resetAlbumFilters(){
      for(const field of byId('albumDialog').querySelectorAll('select'))field.selectedIndex=0
    }
    function applyAlbumFilters(){
      albumFilter=byId('ownership').value
      albumSort=byId('sortSelect').value
      state.filterRank=byId('rankFilterChips').firstChild.value
      state.filterElem=byId('elemFilterChips').firstChild.value
      byId('albumDialog').close()
      SoundFX.click()
      renderInventory()
      saveState()
    }
    function renderInventory() {
      const have=getUniqueCount(), total=CARDS_DB.length
      const active=[albumFilter!=='all',albumSort!=='rankDesc',state.filterRank!=='ALL',state.filterElem!=='ALL'].filter(Boolean).length
      byId('openFilters').textContent='Фильтры'+(active?' · '+active:'')
      byId('album').innerHTML=`<div><strong>${have===total?'Собраны все':'Собрано'} <span>${have} / ${total}</span></strong><progress aria-label="Коллекция" max="${total||1}" value="${have}"></progress></div>`
      const q=byId('searchInput').value.trim().toLowerCase(),sort=albumSort
      const grid=byId('inventoryGrid'),key=[albumFilter,sort,state.filterElem,state.filterRank,q].join(':')
      const previous=grid.dataset.key===key?grid.scrollTop:0
      grid.dataset.key=key
      const list = CARDS_DB.filter(c =>
        (albumFilter==='all'||(albumFilter==='owned')===!!state.owned[c.id]) &&
        (state.filterRank === 'ALL' || c.rank === state.filterRank) &&
        (state.filterElem === 'ALL' || c.element === state.filterElem) &&
        (!q || soulSearch(c).toLowerCase().includes(q))
      );
      const power=sort==="powerDesc"?powerLookup():null
      list.sort((a, b) => {
        const ca = state.owned[a.id] || 0, cb = state.owned[b.id] || 0;
        if (sort === 'rankDesc') return RANKS[b.rank].order - RANKS[a.rank].order || cb - ca;
        if (sort === 'powerDesc') return power(b) - power(a);
        if (sort === 'countDesc') return cb - ca;
        return (cb > 0 ? 1 : 0) - (ca > 0 ? 1 : 0) || RANKS[b.rank].order - RANKS[a.rank].order;
      });
      document.getElementById('invOwnedCount').textContent = getUniqueCount();
      document.getElementById('invTotalCount').textContent = CARDS_DB.length;
      if(!list.length){albumObserver?.disconnect();byId('inventoryGrid').innerHTML='<p style="grid-column:1/-1;text-align:center">'+(have===total&&albumFilter==='missing'?'Все карты собраны!':'Нет карт по этим фильтрам')+'</p>';return}
      mountAlbum(list)
      grid.scrollTop=previous
    }
let albumObserver
function mountAlbum(list){
 const grid=byId('inventoryGrid')
 albumObserver?.disconnect()
 const draw=c=>renderFramedCard(c,{showDup:true,onclick:`openCardModal('${c.id}')`})
 if(!window.IntersectionObserver){grid.innerHTML=list.map(draw).join('');return}
 albumObserver=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.innerHTML=(e.isIntersecting||e.target.contains(document.activeElement))?draw(list[e.target.dataset.index]):''
 },{rootMargin:'180px'})
 grid.innerHTML=list.map((_,i)=>`<div style="aspect-ratio:2/3" data-index="${i}"></div>`).join('')
 for(const el of grid.children)albumObserver.observe(el)
}
