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
            const rank=[...STANDARD_RANKS].sort((a,b)=>distance(a)-distance(b))[0]
            const pool=CARDS_DB.filter(c=>c.rank===rank&&!squad.some(x=>x.card.id===c.id))
            const card=pool[Math.floor(Math.random()*pool.length)]
            const r=RANKS[rank]
            const progress=Math.min(1,Math.max(0,(target-r.basePower)/(r.maxPower-r.basePower)))
            const lvl=1+Math.round((r.maxLvl-1)*progress**(1/1.15))
            const power=baseCardPower(card,lvl)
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
      currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), getLeagueByTrophies());
      renderBattleHub();
    }

    let shopSection='potions'
    function chooseStock(section){
      shopSection=section
      const box=byId('battleSubContent')
      renderItemShopSub(box)
      box.scrollTop=0
    }
    function renderItemShopSub(box) {
      const tabs=['potions','weapons','kits'].map((key,i)=>`<button aria-pressed="${shopSection===key}" onclick="chooseStock('${key}')">${['Зелья','Оружие','Снаряжение'][i]}</button>`).join('')
      const weapons=shopSection==='weapons'
      if(shopSection==='kits'){box.innerHTML=kitStore(tabs);return}
      box.innerHTML = `
        <div class="bt-shop">
          <div class="stockTabs">${tabs}</div>
          <header class="bt-shop-hero">
            <div class="bt-shop-scene ${weapons?'weaponShopScene':''}" aria-hidden="true"></div>
            <div class="bt-shop-copy"><h2>${weapons?'Лавка оружия':'Лавка зелий'}</h2></div>
          </header>
          <div class="bt-shop-list">
            ${weapons?armOffers():ITEM_KEYS.map(k => {
              const it = ITEMS_DB[k], qty = state.items[k] || 0;
              return `
                <article class="bt-shop-item ${it.rare ? 'is-rare' : ''}" style="--pc:${it.color};">
                  <div class="bt-shop-art">
                    <span class="bt-shop-glow" aria-hidden="true"></span>
                    ${renderPotionIconImg(k, 56)}
                  </div>
                  <div class="bt-shop-body">
                    <div class="bt-shop-name">${it.name}</div>
                    <p class="bt-shop-desc">${it.desc}</p>
                    <div class="bt-shop-meta">
                      <span class="bt-stock ${qty ? 'has' : 'zero'}">Остаток: ${qty}</span>
                      <span class="bt-limit">За бой: ${it.limit}</span>
                    </div>
                  </div>
                  <button class="bt-buy" ${state.coins < it.price ? 'disabled' : ''} onclick="buyPotion('${k}')" aria-label="Купить ${it.name} за ${formatNum(it.price)} монет">
                    <small>${state.coins < it.price ? 'Мало монет' : 'Купить'}</small><span>${ico('coin', 15)} ${formatNum(it.price)}</span>
                  </button>
                </article>`;
            }).join('')}
          </div>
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
    const battlePositions = new Map();
    function renderBattleHub() {
      const tabsEl = document.getElementById('battleSubTabs');
      tabsEl.className = 'sub-tabs battle-gold-tabs';
      tabsEl.innerHTML = `
        <button class="sub-tab-btn ${state.battleTab === 'arena' ? 'active' : ''}" onclick="switchBattleTab('arena')">${ico('swords', 13)} Арена</button>
        <button class="sub-tab-btn ${state.battleTab === 'tower' ? 'active' : ''}" onclick="switchBattleTab('tower')">${ico('tower', 13)} Башня</button>
        <button class="sub-tab-btn ${state.battleTab === 'shop' ? 'active' : ''}" onclick="switchBattleTab('shop')">${ico('potion', 13)} Лавка</button>
        <button class="sub-tab-btn ${state.battleTab === 'ranks' ? 'active' : ''}" onclick="switchBattleTab('ranks')">${ico('trophy', 13)} Ранги</button>`;

      const box = document.getElementById('battleSubContent');
      if(box.dataset.screen) battlePositions.set(box.dataset.screen,box.scrollTop)
      box.dataset.screen=state.battleTab
      if (state.battleTab === 'arena') {
        renderArenaSub(box);
      } else if (state.battleTab === 'tower') {
        renderTowerSub(box);
      } else if (state.battleTab === 'ranks') {
        renderRanksSub(box);
      } else {
        renderItemShopSub(box);
      }
      const current=box.querySelector('.bt-rank.is-current');
      box.scrollTop=battlePositions.get(state.battleTab) ?? (current ? Math.max(0,current.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-box.clientHeight/3) : 0);
    }

    function arenaRecovery(){
      const a=state.arena;
      if(a.energy>=a.maxEnergy)return '';
      return '+1 через '+Math.max(1,Math.ceil((a.lastEnergyAt+1200000-Date.now())/60000))+' мин';
    }
    function renderArenaSub(box) {
      const lg = getLeagueByTrophies();
      const nextLg = getNextLeague();
      const pct = nextLg ? Math.min(100, Math.max(0, Math.round(((state.arena.trophies - lg.min) / (nextLg.min - lg.min)) * 100))) : 100;
      if (!currentArenaOpps.length || currentArenaOpps[0].matchedPower !== arenaRating()) currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), lg);
      const squad = getTopSquad();

      box.innerHTML = `
        <div class="bt-arena">
          <section class="bt-arena-hero" aria-label="Лига арены: ${lg.name}">
            <div class="bt-arena-art" aria-hidden="true"></div>
            <div class="bt-arena-veil" aria-hidden="true"></div>
            <div class="bt-league-plate">
              <div class="bt-league-copy">
                <span class="bt-kicker">Лига арены</span>
                <strong class="bt-league-name" style="color:${lg.color}">${lg.name}</strong>
                <div class="bt-league-stats">
                  <span class="bt-pill">${ico('trophy', 12, lg.color)} ${state.arena.trophies}${nextLg ? ` <em>/ ${nextLg.min}</em>` : ''}</span>
                </div>
                <div class="bt-meter" role="progressbar" aria-label="Прогресс лиги" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
                <small class="bt-meter-note">${nextLg ? `До ${nextLg.name}: ${Math.max(0, nextLg.min - state.arena.trophies)} куб.` : 'Высшая лига'}</small>
                <span class="bt-defense ${lg.loseCup ? '' : 'safe'}">${ico('shield', 10)} ${lg.loseCup ? `−${lg.loseCup} при поражении` : 'Кубки защищены'}</span>
              </div>
              <div class="bt-league-crest">${renderRankBadgeImg(lg.id, 76, lg.color)}</div>
            </div>
            <div class="bt-energy-medal" title="Энергия Арены">${ico('energy', 18)} <b id="meter">${state.arena.energy}/${state.arena.maxEnergy}</b><small id="arenaRecoveryTime">${arenaRecovery()}</small></div>
          </section>
          <div class="bt-list-head">
            <div class="bt-list-title"><strong>Соперники</strong><span>· боты</span></div>
            <button class="bt-refresh" onclick="refreshArenaOpponents()" aria-label="Обновить соперников"><span>Обновить<small>Бесплатно</small></span></button>
          </div>
          <div id="arenaNotice" role="status">${!squad.length?'Нужна карта в коллекции':state.arena.energy<=0?'Нет энергии для вызова':''}</div>
          <div class="bt-opp-list">${!currentArenaOpps.length?'Нет соперников · обнови список':''}
            ${currentArenaOpps.map((o, idx) => `
            <article class="bt-opp">
              <div class="bt-opp-top">
                <div class="bt-opp-id">
                  <strong class="bt-opp-name" title="${o.name}">${o.name}</strong>
                  <span class="opponent-tier">${getLeagueByTrophies(o.trophies).name}</span>
                  <div class="bt-opp-meta">
                    <span class="bt-chip">${ico('trophy', 11)} ${formatNum(o.trophies)}</span>
                    <span class="bt-chip" title="Сила ${formatNum(o.totalPow)}">${ico('swords', 11)} ${formatCompact(o.totalPow)}</span>
                  </div>
                </div>
                <div class="bt-opp-squad" aria-label="Отряд соперника">${o.squad.map(u => `<div class="bt-opp-card">${renderEnemyUnitCard(u)}<span class="rivalName">${u.card.name}</span></div>`).join('')}</div>
              </div>
              <div class="bt-opp-bottom">
                <div class="bt-rewards">
                  <small>За победу</small>
                  <div class="bt-reward-row">
                    <span>${ico('coin', 12)} +${formatNum(o.rewardCoins)}</span>
                    <span>${ico('xp', 12)} +${o.rewardXp} XP</span>
                    <span>${ico('trophy', 12)} +${lg.winCup}</span>
                  </div>
                </div>
                <button class="bt-cta" ${state.arena.energy <= 0 || !squad.length ? 'disabled' : ''} onclick="openBattlePrep('arena',${idx})">${ico('swords',16)} Вызов</button>
              </div>
            </article>`).join('')}
          </div>
        </div>`;
    }

    function renderRanksSub(box) {
      const curLg = getLeagueByTrophies();
      box.innerHTML = `
        <div class="bt-ranks">
          <header class="bt-ranks-head">
            <div><span class="bt-kicker">Зал славы</span><h2>Ранги</h2></div>
            <div class="bt-ranks-meta"><b>${ARENA_LEAGUES.length}</b> лиг Арены<br>${ico('trophy', 11)} Твои кубки: ${state.arena.trophies}</div>
          </header>
          <div class="bt-rank-list">
            ${ARENA_LEAGUES.map(l => {
              const isCur = l.id === curLg.id;
              const claimed = !!state.arena.claimedLeagues[l.id];
              const isReached = state.arena.peakTrophies >= l.min || state.arena.trophies >= l.min || claimed;
              const rewards = [];
              if (l.reward.coins) rewards.push(`+${formatNum(l.reward.coins)} монет`);
              if (l.reward.pack) rewards.push(`Пак ${l.reward.pack}`);
              if (l.reward.item && ITEMS_DB[l.reward.item]) rewards.push(ITEMS_DB[l.reward.item].name);
              const rewardStr = rewards.length ? rewards.join(' • ') : 'Стартовая лига';
              const hasChest = !!(l.reward.coins || l.reward.pack || l.reward.item);
              const stateCls = isCur ? 'cur' : isReached ? 'done' : 'lock';
              const stateTxt = isCur ? 'Текущая' : isReached ? 'Пройдено' : 'Закрыто';
              return `
              <article class="bt-rank ${isCur ? 'is-current' : ''} ${isReached ? '' : 'is-locked'}" style="--lg:${l.color};">
                <div class="bt-rank-crest">${renderRankBadgeImg(l.id, 54, l.color)}</div>
                <div class="bt-rank-body">
                  <div class="bt-rank-name">${l.name}</div>
                  <div class="bt-rank-threshold">${ico('trophy', 10)} от ${l.min} кубков</div>
                  <div class="bt-rank-reward">${rewardStr}</div>
                  <div class="bt-rank-rules">Победа +${l.winCup} · ${l.loseCup ? `Поражение −${l.loseCup}` : 'Кубки защищены'}</div>
                </div>
                <div class="bt-rank-side">
                  ${hasChest ? `<span class="bt-chest ${claimed ? 'is-claimed' : isReached ? 'is-open' : 'is-locked'}" aria-label="${claimed ? 'Награда получена' : isReached ? 'Награда открыта' : 'Награда закрыта'}">${relic('chest')}</span>` : ''}
                  <span class="bt-rank-state ${stateCls}">${stateTxt}</span>
                </div>
              </article>`;
            }).join('')}
          </div>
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
    function openBattlePrep(mode, param, encounter) {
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
        const td = encounter || getTowerFloorData(param);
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
      const power=powerLookup()
      const best3 = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0)
        .sort((a, b) => power(b) - power(a))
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
      const pickedCards = pickedIds.map(id => heroBy(id)).filter(Boolean);
      const bonus = towerBonus(cfg);
      const myPow = pickedCards.reduce((s, c) => s + Math.round(getCardPower(c) * bonus), 0);
      const enemyPow = cfg.enemySquad.reduce((s, x) => s + x.power, 0);
      const panel = byId('prepModalContent');
      const y = byId('choices')?.scrollTop || 0;
      const elementOf = u => ELEMENTS[u.element || u.card?.element] || ELEMENTS.light;
      panel.innerHTML = `<header class="bt-prep-head">
        <div class="bt-prep-vs"><span class="bt-kicker">${cfg.mode === 'arena' ? 'Вызов на арену' : 'Башня'}</span><strong title="${cfg.enemyName}">${cfg.enemyName}</strong></div>
        <div class="bt-prep-enemy-pow">${ico('swords', 14)} ${formatCompact(enemyPow)}</div>
      </header>
      <div class="bt-prep-enemy ${cfg.enemySquad.length === 1 ? 'is-boss' : ''}">${cfg.enemySquad.map(u => {
        const el = elementOf(u);
        return `<div class="bt-prep-enemy-card">${renderEnemyUnitCard(u)}<div class="bt-prep-card-meta">${ico(el.icon, 11, el.color)} ${u.isBoss ? el.name : formatCompact(u.power)}</div></div>`;
      }).join('')}</div>
      <div class="bt-prep-bar">
        <div class="bt-prep-squad-info"><b>Отряд ${pickedCards.length}/3</b><span>${ico('swords', 12)} ${formatCompact(myPow)}</span></div>
        <div class="bt-prep-tools"><button class="bt-mini" onclick="kitPresets('prep')">Сборки</button><button class="bt-mini" onclick="autoFillBestSquad()">Топ-3</button><button class="bt-mini" onclick="clearPrepSquad()">Сброс</button></div>
      </div>
      <div class="bt-prep-slots">${[0, 1, 2].map(i => {
        const c = pickedCards[i];
        if (!c) return `<div class="bt-slot empty"><span class="bt-slot-index">${i + 1}</span><span class="bt-slot-plus">＋</span><span>Пусто</span></div>`;
        const weapon = gear(c);
        return `<div class="bt-slot filled">${renderFramedCard(c, { onclick: `removePrepSlot(${i})` })}${weapon ? armArt(weapon, "tinyArm") : ""}<span class="bt-slot-index">${i + 1}</span><span class="bt-slot-power">${ico('swords', 10)} ${formatCompact(Math.round(getCardPower(c) * bonus))}</span></div>`;
      }).join('')}</div>
      <div class="bt-affinity">${bonus > 1 ? `<b>Бонус башни +${Math.round((bonus - 1) * 100)}%</b> · ` : ''}<b>Урон +25%</b> ${['fire', 'nature', 'water', 'fire'].map(k => ico(ELEMENTS[k].icon, 14, ELEMENTS[k].color)).join(' › ')} ${ico('el_light', 14, ELEMENTS.light.color)} ↔ ${ico('el_dark', 14, ELEMENTS.dark.color)}</div>
      <div class="bt-finder">
        <input id="prepFind" aria-label="Поиск по имени" placeholder="Поиск…" oninput="prepQuery=this.value;prepList()">
        <select aria-label="Стихия" onchange="prepElement=this.value;prepList()"><option value="">Стихии</option>${ELEMENT_KEYS.map(k => `<option value="${k}" ${prepElement === k ? 'selected' : ''}>${ELEMENTS[k].name}</option>`).join('')}</select>
        <select aria-label="Сортировка" onchange="prepSort=this.value;prepList()"><option value="power">Сила</option><option value="name" ${prepSort === 'name' ? 'selected' : ''}>Имя</option></select>
      </div>
      <div id="choices" class="bt-shelf"></div>
      <div class="bt-prep-actions"><button class="btn" onclick="hideModal('prepModal')">Отмена</button><button class="btn-challenge" ${pickedCards.length ? '' : 'disabled'} onclick="launchEliminationBattle()">${pickedCards.length?'В бой · '+pickedCards.length:'Выбери карту'}</button></div>`;
      byId('prepFind').value = prepQuery;
      prepList();
      byId('choices').scrollTop = y;
    }
    let prepQuery = '', prepElement = '', prepSort = 'power';
    function resetPrepFilters(){
      prepElement=prepQuery=byId('prepFind').value='';
      document.querySelector('.bt-finder select').value='';
      prepList();
    }
    function prepList() {
      const list = CARDS_DB.filter(c => state.owned[c.id] && (!prepElement || c.element === prepElement) && c.name.toLowerCase().includes(prepQuery.trim().toLowerCase()));
      const power=powerLookup()
      list.sort((a, b) => prepSort === 'name' ? a.name.localeCompare(b.name, 'ru') : power(b) - power(a));
      byId('choices').innerHTML = list.map(c => {
        const i = state.squadOrder.indexOf(c.id);
        return `<div class="bt-shelf-item ${i >= 0 ? 'is-picked' : ''}">${i >= 0 ? `<span class="bt-pick-mark" aria-hidden="true">✓</span>` : ''}${renderFramedCard(c, { onclick: `togglePickPrepCard('${c.id}')` })}<span class="bt-shelf-power">${i >= 0 ? `<b>${i + 1}</b>` : ''}${ico('swords', 9)} ${formatCompact(power(c))}</span></div>`;
      }).join('') || '<button class="bt-shelf-empty" onclick="resetPrepFilters()">Нет карт · Сбросить фильтры</button>';
    }
