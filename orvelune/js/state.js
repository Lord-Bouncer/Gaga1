
    // =========================================================================
    // 3. ЗВУКОВОЙ ДВИЖОК
    // =========================================================================
    const SoundFX = {
      ctx: null,
      init() {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      },
      tone(freq, dur = 0.08, type = 'sine', vol = 0.11, delay = 0, isPack = false) {
        if (isPack ? !state.settings.packSounds : !state.settings.uiSounds) return;
        this.init(); if (!this.ctx) return;
        const t = this.ctx.currentTime + delay;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + dur);
      },
      click() { this.tone(520, 0.04, 'triangle', 0.07); },
      coin()  { this.tone(880, 0.07, 'sine', 0.1); this.tone(1320, 0.12, 'sine', 0.1, 0.06); },
      tick()  { this.tone(680, 0.025, 'square', 0.04); },
      win()   { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.12, i * 0.07)); },
      lose()  { [320, 250, 180].forEach((f, i) => this.tone(f, 0.16, 'sawtooth', 0.08, i * 0.09)); },
      clash() { this.tone(130, 0.13, 'sawtooth', 0.15); this.tone(85, 0.16, 'triangle', 0.14, 0.04); },
      hit()   { this.tone(165, 0.09, 'sawtooth', 0.12); this.tone(95, 0.11, 'triangle', 0.12, 0.03); },
      ult()   { [330, 495, 660, 990].forEach((f, i) => this.tone(f, 0.14, 'sawtooth', 0.1, i * 0.04)); },
      heal()  { this.tone(520, 0.1, 'sine', 0.1); this.tone(780, 0.14, 'sine', 0.1, 0.07); },
      packCharge() { [220, 300, 400, 540, 700].forEach((f, i) => this.tone(f, 0.13, 'sine', 0.09, i * 0.12, true)); },
      packPop(tier) {
        this.tone(180, 0.13, 'triangle', 0.15, 0, true);
        const notes = tier === 'ur' ? [523,659,784,1046,1318,1568] : (tier === 'high' ? [523,659,784,1046] : [440,587,740]);
        notes.forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.13, 0.04 + i * 0.06, true));
      }
    };

    // =========================================================================
    // 4. СОСТОЯНИЕ ИГРЫ (С МИГРАЦИЕЙ СТАРОГО ПРОГРЕССА)
    // =========================================================================
    const account = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || 'guest';
    const STORAGE_KEY = 'orvelune_v1_'+account;
    const PREV_STORAGE_KEY = 'waifu_gacha_tma_v13_part2';

    function defaultState() {
      return {
        coins: 200, favorite:null,
        starsSpent: 0,
        xp: 0,
        level: 1,
        settings: { tone:0, heroAvatar:false, light:false, packAnimation: true, packSounds: true, uiSounds: true, battleSounds: true },
        owned: {},
        cardLevels: {},
        squadOrder: [],
        packInventory: { F: 5, E: 0, D: 0, C: 0, A: 0, S: 0, SS: 0, SSS: 0, UR: 0 },
        items: { heal: 2, shield: 1, fury: 1, ult: 1, revive: 0 },
        selectedPackId: 'F',
        activeTab: 'home',
        battleTab: 'arena',
        profileTab: 'main',
        hofCategory: 'unique',
        filterRank: 'ALL',
        filterElem: 'ALL',
        lastTickAt: Date.now(),
        accumulatedCoins: 0,
        roulette: { lastSpinDate: null },
        arena: { energy: 5, maxEnergy: 5, lastEnergyAt: Date.now(), wins: 0, losses: 0, trophies: 0, peakTrophies: 0, claimedLeagues: { 0: true } },
        tower: { floor: 1, maxFloor: 0 },
        battleSpeed: 1,
        claimedAchievements: {},
        stats: { packsOpened: 0, totalDrops: 0, upgWins: 0, upgLosses: 0 }
      };
    }

    let state = loadState();
    let isBusy = false;

    function loadState() {
      try {
        let raw = localStorage.getItem(STORAGE_KEY);
        if(!raw && !localStorage.getItem('orvelune_migrated')){
          raw=localStorage.getItem(PREV_STORAGE_KEY)||localStorage.getItem('waifu_gacha_tma_v12_part1');
          if(raw){JSON.parse(raw);localStorage.setItem(STORAGE_KEY,raw);localStorage.setItem('orvelune_migrated',String(account))}
        }
        if (!raw) return defaultState();
        const p = JSON.parse(raw), b = defaultState();
        const migratedTab = p.orvelune ? p.activeTab : 'home';
        return {
          ...b, ...p,
          activeTab: migratedTab,
          settings: { ...b.settings, battleSounds:p.settings?.uiSounds??true, ...(p.settings || {}) },
          packInventory: { ...b.packInventory, ...(p.packInventory || {}) },
          items: { ...b.items, ...(p.items || {}) },
          cardLevels: { ...(p.cardLevels || {}) },
          squadOrder: Array.isArray(p.squadOrder) ? p.squadOrder : [],
          roulette: { ...b.roulette, ...(p.roulette || {}) },
          arena: { ...b.arena, ...(p.arena || {}), claimedLeagues: { 0: true, ...(p.arena?.claimedLeagues || {}) } },
          tower: { ...b.tower, ...(p.tower || {}) },
          stats: { ...b.stats, ...(p.stats || {}) }
        };
      } catch { return defaultState(); }
    }
    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({...state,orvelune:true})); }
      catch { showToast('Не удалось сохранить игру на устройстве'); }
    }

    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    function haptic(type = 'light') {
      try {
        if (!tg?.HapticFeedback) return;
        if (['success','warning','error'].includes(type)) tg.HapticFeedback.notificationOccurred(type);
        else tg.HapticFeedback.impactOccurred(type);
      } catch {}
    }

    // =========================================================================
    // 5. RPG-ФОРМУЛЫ
    // =========================================================================
    function formatNum(n) { return Math.floor(n).toLocaleString('ru-RU'); }
    function formatCompact(n) {
      if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
      if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
      return Math.floor(n).toString();
    }

    function getCardLevel(cardId) {
      const card = CARDS_DB.find(c => c.id === cardId);
      const maxL = card ? RANKS[card.rank].maxLvl : 10;
      return Math.min(maxL, state.cardLevels[cardId] || 1);
    }

    function baseCardPower(card, customLvl = null) {
      const r = RANKS[card.rank], lvl = Math.min(r.maxLvl, customLvl ?? getCardLevel(card.id));
      if (r.maxLvl <= 1) return r.basePower;
      return Math.round(r.basePower + (r.maxPower - r.basePower) * Math.pow((lvl - 1) / (r.maxLvl - 1), 1.15));
    }

    function getCardIncomeHr(card, customLvl = null) {
      const r = RANKS[card.rank], lvl = Math.min(r.maxLvl, customLvl ?? getCardLevel(card.id));
      if (r.maxLvl <= 1) return r.incomeHr;
      return Math.round(r.incomeHr + (r.maxIncomeHr - r.incomeHr) * ((lvl - 1) / (r.maxLvl - 1)));
    }

    function getCardUpgradeCost(card) {
      const r = RANKS[card.rank], lvl = getCardLevel(card.id);
      if (lvl >= r.maxLvl) return { maxed: true, copiesNeeded: 0, coinsNeeded: 0 };
      return {
        maxed: false,
        copiesNeeded: Math.min(5, 1 + Math.floor((lvl - 1) / 5)),
        coinsNeeded: Math.round(r.value * (0.25 + (lvl - 1) * 0.12))
      };
    }

    function getUniqueCount() { return CARDS_DB.filter(c => state.owned[c.id] > 0).length; }

    function getIncomePerHour() {
      let sum = 0;
      for (const card of CARDS_DB) if ((state.owned[card.id] || 0) > 0) sum += getCardIncomeHr(card);
      if (sum === 0) return 0;
      return Math.round(sum * (1 + Math.floor(getUniqueCount() / 4) * 0.05 + (state.level - 1) * 0.01));
    }

    function processPassiveIncome() {
      const now = Date.now();
      const elapsedHrs = Math.max(0, now - (state.lastTickAt || now)) / 3600000;
      state.lastTickAt = now;
      const energyElapsed = Math.floor((now - (state.arena.lastEnergyAt || now)) / (20 * 60000));
      if (energyElapsed > 0) {
        state.arena.energy = Math.min(state.arena.maxEnergy, state.arena.energy + energyElapsed);
        state.arena.lastEnergyAt = state.arena.energy === state.arena.maxEnergy ? now : state.arena.lastEnergyAt + energyElapsed*1200000;
      } else if (state.arena.energy >= state.arena.maxEnergy) state.arena.lastEnergyAt = now;
      const rateHr = getIncomePerHour();
      if (rateHr > 0) state.accumulatedCoins = Math.min(rateHr * 6, (state.accumulatedCoins || 0) + elapsedHrs * rateHr);
    }

    function getTopSquad() {
      const ownedCards = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0);
      if (!ownedCards.length) { state.squadOrder = []; return []; }
      const validCustom = (state.squadOrder || [])
        .filter((id, idx, arr) => arr.indexOf(id) === idx && (state.owned[id] || 0) > 0)
        .slice(0, 3);
      if (validCustom.length > 0) {
        state.squadOrder = validCustom;
        return validCustom.map(id => CARDS_DB.find(c => c.id === id)).filter(Boolean);
      }
      const best3 = [...ownedCards].sort((a, b) => getCardPower(b) - getCardPower(a)).slice(0, 3);
      state.squadOrder = best3.map(c => c.id);
      return best3;
    }
    function getSquadPower() { return getTopSquad().reduce((s, c) => s + getCardPower(c), 0); }

    function addXP(amount) {
      state.xp += amount;
      let up = false;
      while (state.level < 100 && state.xp >= getXpForNextLevel(state.level)) {
        state.xp -= getXpForNextLevel(state.level);
        state.level += 1;
        state.arena.energy = state.arena.maxEnergy;
        up = true;
      }
      if (up) { SoundFX.win(); haptic('success'); showToast(`Новый уровень · ${state.level}`); }
    }

    function getLeagueByTrophies(t = state.arena.trophies) {
      let cur = ARENA_LEAGUES[0];
      for (const l of ARENA_LEAGUES) if (t >= l.min) cur = l;
      return cur;
    }
    function getNextLeague(t = state.arena.trophies) {
      return ARENA_LEAGUES.find(l => l.min > t) || null;
    }

