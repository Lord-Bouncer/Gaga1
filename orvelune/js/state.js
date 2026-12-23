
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
        if (this.ctx && ['suspended','interrupted'].includes(this.ctx.state)) this.ctx.resume().catch(()=>{});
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
    const coastPreview = typeof location!=="undefined" && typeof document!=="undefined" && document.getElementById?.("btnTopCheat") && new Map([["1",1],["boss",10]]).get(new URLSearchParams(location.search).get("coast")) || false
    const STORAGE_KEY = (coastPreview===10?'orvelune_regent_preview_':coastPreview?'orvelune_coast_preview_':'orvelune_v1_')+account;
    const PREV_STORAGE_KEY = 'waifu_gacha_tma_v13_part2';

    function defaultState() {
      return {
        coins: 200, favorite:null, lobbyPins:[], lobbyAscending:false,
        starsSpent: 0,
        xp: 0,
        level: 1,
        settings: { tone:0, vibration:true, heroAvatar:false, light:false, packAnimation: true, packSounds: true, uiSounds: true, battleSounds: true, music:true, musicVolume:48 },
        owned: {}, souls:restoreSouls(),
        cardLevels: {},
        squadOrder: [],
        packInventory: { F: 5, E: 0, D: 0, C: 0, A: 0, S: 0, SS: 0, SSS: 0, UR: 0, SP: 0 },
        rift:restoreRift(),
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
        tower: { floor: 1, maxFloor: 0, giftChapter: 0, gift: 0, spring: 0 },
        battleSpeed: 1,
        claimedAchievements: {},
        stats: { packsOpened: 0, totalDrops: 0 }
      };
    }

function stopGearLoad(error){
 document.body.textContent='Не удалось безопасно загрузить профиль. Исходные данные сохранены. Освободите место или откройте последнюю версию игры.'
 throw error
}
function lobbyPreferences(profile){
 const pins=Array.isArray(profile.lobbyPins)?profile.lobbyPins:[]
 return {lobbyPins:[...new Set(pins.filter(id=>heroBy(id)&&profile.owned?.[id]>0))],lobbyAscending:profile.lobbyAscending===true}
}
// Only explicit tombstones are eligible. Never purge unknown future IDs.
function retireCards(p){
 if(p.kit&&p.kit.version!==1)throw Error('Неизвестная версия снаряжения')
 const retired=id=>id==='a4'
 let changed=false
 const drop=(obj,key)=>{if(obj&&Object.hasOwn(obj,key)){delete obj[key];changed=true}}
 const clear=(obj,key)=>{if(retired(obj?.[key])){obj[key]=null;changed=true}}
 for(const data of [p.owned,p.cardLevels,p.souls?.forms])drop(data,'a4')
 clear(p,'favorite');clear(p.kit,'preferred')
 for(const [obj,key] of [[p,'squadOrder'],[p,'lobbyPins'],[p.order,'raidTeam']]){
  if(Array.isArray(obj?.[key])&&obj[key].some(retired)){
   obj[key]=obj[key].filter(id=>!retired(id));changed=true
  }
 }
 for(const items of [p.weapons,p.kit?.items]){
  for(const item of Object.values(items||{})){
   clear(item,'equippedBy')
   if(Array.isArray(item?.extra))for(const copy of item.extra)clear(copy,'equippedBy')
  }
 }
 const saved=p.kit?.saved
 for(const [key,rows] of Object.entries(saved||{})){
  if(retired(key.split('/')[0])){drop(saved,key);continue}
  if(!Array.isArray(rows)||!rows.some(r=>retired(r?.hero)))continue
  const kept=rows.filter(r=>!retired(r?.hero))
  if(kept.length)saved[key]=kept
  else drop(saved,key)
  changed=true
 }
 return changed
}
function powerLookup(){
 const values=new Map()
 return c=>{
  if(!values.has(c.id))values.set(c.id,getCardPower(c))
  return values.get(c.id)
 }
}
    let lastProfile=null;
    let state = loadState();
    let isBusy = false;

    function loadState() {
      try {
        let raw = localStorage.getItem(STORAGE_KEY);
        if(!coastPreview && !raw && !localStorage.getItem('orvelune_migrated')){
          raw=localStorage.getItem(PREV_STORAGE_KEY)||localStorage.getItem('waifu_gacha_tma_v12_part1');
          if(raw){JSON.parse(raw);localStorage.setItem(STORAGE_KEY,raw);localStorage.setItem('orvelune_migrated',String(account))}
        }
        lastProfile=raw
        if (!raw && coastPreview) {
          const demo=defaultState()
          if(coastPreview===10)Object.assign(demo.tower,{floor:10,maxFloor:9,giftChapter:1,gift:2,coast:{floor:10,seed:10,trail:Array(9).fill(1),hp:100,attack:0,ward:0,key:false}})
          demo.activeTab='battle'
          demo.battleTab='tower'
          demo.squadOrder=['A','S','SS'].map(rank=>CARDS_DB.find(c=>c.rank===rank).id)
          for(const id of demo.squadOrder)demo.owned[id]=1
          return demo
        }
        if (!raw) return defaultState();
        const p = JSON.parse(raw), b = defaultState();
        const removed=retireCards(p)
        const backup=STORAGE_KEY+(p.kit?'_beforeRoster':'_beforeGear')
        if((removed||!p.kit)&&!localStorage.getItem(backup))localStorage.setItem(backup,raw)
        if(p.favorite==="c4")p.favorite=null
        if(Array.isArray(p.squadOrder))p.squadOrder=p.squadOrder.filter(id=>id!=="c4")
        const migratedTab = p.orvelune ? p.activeTab : 'home';
        return {
          ...b, ...p, rift:restoreRift(p.rift), ...lobbyPreferences(p), souls:restoreSouls(p.souls),
          activeTab: migratedTab,
          settings: { ...b.settings, music:p.settings?.uiSounds??true, battleSounds:p.settings?.uiSounds??true, ...(p.settings || {}) },
          packInventory: { ...b.packInventory, ...(p.packInventory || {}) },
          items: { ...b.items, ...(p.items || {}) },
          cardLevels: { ...(p.cardLevels || {}) },
          squadOrder: Array.isArray(p.squadOrder) ? p.squadOrder : [],
          roulette: { ...b.roulette, ...(p.roulette || {}) },
          arena: { ...b.arena, ...(p.arena || {}), claimedLeagues: { 0: true, ...(p.arena?.claimedLeagues || {}) } },
          tower: { ...b.tower, ...(p.tower || {}) },
          stats: { packsOpened:p.stats?.packsOpened??0, totalDrops:p.stats?.totalDrops??0 }
        };
      } catch(error){stopGearLoad(error)}
    }
    function saveState() {
      try {
        if((localStorage.getItem(STORAGE_KEY)||null)!==(lastProfile||null)){
          showToast('Профиль обновлён в другой вкладке. Перезагрузите игру')
          return false
        }
        const data=JSON.stringify({...state,orvelune:true})
        if(data===lastProfile)return true
        localStorage.setItem(STORAGE_KEY,data)
        lastProfile=data
        return true
      }
      catch { showToast('Не удалось сохранить игру на устройстве'); }
    }

    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    function haptic(type = 'light') {
      if (state.settings.vibration === false) return;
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
      const card = heroBy(cardId);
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

    function getUniqueCount() { return CARDS_DB.reduce((n,c)=>n+(state.owned[c.id]>0?1:0),0); }

    function getIncomePerHour() {
      let sum = 0, owned = 0;
      for (const card of CARDS_DB) {
        if (!(state.owned[card.id] > 0)) continue;
        owned++;
        sum += getCardIncomeHr(card);
      }
      if (sum === 0) return 0;
      return Math.round(sum * (1 + Math.floor(owned / 4) * 0.05 + (state.level - 1) * 0.01));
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
      return rateHr;
    }

    function getTopSquad() {
      const ownedCards = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0);
      if (!ownedCards.length) { state.squadOrder = []; return []; }
      const validCustom = (state.squadOrder || [])
        .filter((id, idx, arr) => arr.indexOf(id) === idx && (state.owned[id] || 0) > 0)
        .slice(0, 3);
      if (validCustom.length > 0) {
        state.squadOrder = validCustom;
        return validCustom.map(id => heroBy(id)).filter(Boolean);
      }
      const power=powerLookup()
      const best3 = ownedCards.sort((a, b) => power(b) - power(a)).slice(0, 3);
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

