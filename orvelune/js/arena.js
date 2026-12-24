// Profiles are deterministic for the matched group, including after a saved battle resumes.
// The displayed bot score stays within its league and never enters combat or payout math.
const arenaBotRoster = [
 ['Akira','Алый рассвет','s1'],['Lunaris','Лунный сад','ur2'],['ShadowFox','Ночная стая','sp1'],
 ['Aster','Полярис','sss1'],['Kaede','Листопад','sss3'],['Vesper','Пепел луны','s3'],
 ['Nox','Эхо бездны','ur4'],['Iris','Лазурь','c3'],['Reina','Заря','ss1'],
 ['Atlas','Тихий гром','s4'],['Lyra','Белый лотос','ur3'],['Kitsune','Семь огней','sp3']
]
function arenaBotProfile(seed,lg,i){
 const day=Math.floor(seed/100), attempt=seed%100
 const slot=((day%4)*3+attempt*3+lg.id+i)%arenaBotRoster.length
 const [name,guild,avatarId]=arenaBotRoster[slot]
 const upper=ARENA_LEAGUES[lg.id+1]?.min??Math.max(state.arena.trophies,lg.min)+240
 const span=upper-lg.min
 const start=Math.max(lg.min,Math.min(upper-1,state.arena.trophies))
 const offset=Math.min(36,Math.floor(span*.35))
 const floor=Math.max(lg.min,Math.min(upper-1-offset,start-Math.floor(offset/2)))
 const trophies=floor+Math.floor(offset*([.1,.48,.87][i]+((seed+slot)%8)/100))
 return {name,guild,avatarId,trophies,matchedTrophies:state.arena.trophies,isBot:true}
}
function arenaStyle(squad){
 const roles=squad.map(({card})=>card.combatRole)
 const count=(...keys)=>roles.filter(k=>keys.includes(k)).length
 if(count(2)>=2)return ['Стрелы','Два стрелка бьют по последней живой карте. Поставь в тыл героя с запасом здоровья.']
 if(count(0)&&count(3))return ['Оплот','Страж защищает отряд, а целитель лечит раненых. Подбери против стража бойца с преимуществом стихии.']
 if(count(1,5)>=2)return ['Прорыв',count(5)?'Крушитель наносит больше урона по щиту. Поставь впереди героя с высоким запасом здоровья и выгодной стихией.':'Первый герой примет основной удар. Поставь впереди стража и поддержи его целителем.']
 if(count(3)>=2)return ['Исцеление','Несколько целителей восстанавливают здоровье отряда. Сосредоточь урон на одной цели.']
 if(count(2))return ['Обход','Стрелок атакует тыл, остальные бьют по фронту. Защити крайние позиции.']
 return ['Сумерки','Смешанный состав без стрелков. Основной урон придётся по первой живой карте.']
}
    const PvPAdapter={
 getOpponents(matchedPower,lg){
  const templates=lg.id<3?[['f1','e1','e2'],['d5','f3','d1'],['d2','c1','e3'],['f1','f2','f3']]:[['a3','e1','ss2'],['ur4','sss1','sp1'],['a1','d2','s2'],['ss1','d4','ur2']]
  const [rank,star,pieces]=[[0,0,0],[1,1,0],[1,1,2],[1,2,4],[2,2,4],[2,3,4],[3,3,4],[3,4,4],[4,4,4]][Math.ceil(lg.id/2)]
  return [-4,0,4].map((offset,i)=>{
   const j=(matchedPower+i)%4,lvl=Math.max(1,Math.min(100,seasonLevels[lg.id]+offset))
   const squad=templates[j].map((id,k)=>{
    const card=heroBy(id),parts=[]
    if(rank){
     const w=arsenal.find(x=>x.rank===rank&&(x.element===card.element||x.element==='all'))||arsenal[0]
     parts.push([w,star])
     const sets=kitSets.filter(x=>x[2]===rank&&x[0]!=='dragon')
     for(let slot=1;slot<=pieces;slot++){
      const n=k+(lg.id<=8&&slot>2?1:0)
      parts.push([kitBy.get(sets[n%sets.length][0]+slot),star])
     }
    }
    return {card,lvl,parts,power:gearStats(card,baseCardPower(card,lvl),parts).power}
   })
   return {matchedPower,id:'pvp_'+i,...arenaBotProfile(matchedPower,lg,i),squad,totalPow:squad.reduce((v,s)=>v+s.power,0),win:[10,18,26][i],lose:lg.id<3?0:[10,8,6][i],rewardCoins:300,rewardXp:10}
  })
 }
}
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
      if(shopSection!=='potions'){box.innerHTML=kitStore(tabs,weapons);return}
      box.innerHTML = `
        <div class="bt-shop">
          <div class="stockTabs">${tabs}</div>
          <header class="bt-shop-hero">
            <div class="bt-shop-scene ${weapons?'weaponShopScene':''}" aria-hidden="true"></div>
            <div class="bt-shop-copy"><h2>${weapons?'Лавка оружия':'Лавка зелий'}</h2></div>
          </header>
          <div class="bt-shop-list">
            ${ITEM_KEYS.map(k => {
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
                      <span class="bt-limit">1 на рейд</span>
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
      if(!atomic03(()=>{state.coins -= it.price;
      state.items[key] = (state.items[key] || 0) + 1;}))return
      SoundFX.coin(); haptic('medium');
      showToast(`Куплено: ${it.name}`);
      saveState(); renderActiveView();
    }
    const battlePositions = new Map();
    function renderBattleHub() {
      Steel.sync()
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

    function arenaRecovery(){return '00:00 UTC'}
function scoutArena03(opp){
 if(!opp)return
 eclipseProfile(opp)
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
              const rewardStr = rewards.length ? rewards.join(' • ') : 'Титул · '+l.name;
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
                  <div class="bt-rank-rules">Победа +10 / 18 / 26 · ${l.loseCup ? `Поражение −10 / 8 / 6` : 'Кубки защищены'}</div>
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
      prepQuery='';prepElement='';prepSort='power';new Image().src=mode==='arena'?'art/eclipse/coliseum.webp':'tower_vs.webp';renderPrepModal();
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
      panel.classList.toggle('eclipsePrep',cfg.mode==='arena');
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
      <button class="bt-affinity" onclick="showPlan03()">${cfg.practice?'Пробный бой · ':''}Цели и тактика › · +16% / −10% · Свет ↔ Тьма +12%</button>
      <div class="bt-finder">
        <input id="prepFind" aria-label="Поиск по имени" placeholder="Поиск…" oninput="prepQuery=this.value;prepList()">
        <select aria-label="Стихия" onchange="prepElement=this.value;prepList()"><option value="">Стихии</option>${ELEMENT_KEYS.map(k => `<option value="${k}" ${prepElement === k ? 'selected' : ''}>${ELEMENTS[k].name}</option>`).join('')}</select>
        <select aria-label="Сортировка" onchange="prepSort=this.value;prepList()"><option value="power">Сила</option><option value="name" ${prepSort === 'name' ? 'selected' : ''}>Имя</option></select>
      </div>
      <div id="choices" class="bt-shelf"></div>
      <div class="bt-prep-actions"><button class="btn" onclick="hideModal('prepModal')">Отмена</button><button class="btn-challenge" ${pickedCards.length ? '' : 'disabled'} onclick="launchEliminationBattle()">${pickedCards.length?'В бой · '+pickedCards.length:'Выбери карту'}</button></div>`;
      if(cfg.mode==='arena') eclipsePrep(panel,cfg,pickedCards)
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
