    function startBattleClock() {
      clearInterval(battleClockInt);
      battleClockInt = setInterval(() => {
        if (!battle || battle.finished || battlePaused || document.hidden) return;
        battle.elapsedSec += 1;
        const rb = document.getElementById('bTopRibbon');
        if (rb) rb.textContent = formatBattleRibbon();
      }, 1000);
    }

    function formatBattleRibbon() {
      if (!battle) return '';
      const m = String(Math.floor(battle.elapsedSec / 60)).padStart(2, '0');
      const s = String(battle.elapsedSec % 60).padStart(2, '0');
      if (battle.cfg.mode === 'tower') {
        return `Этаж ${battle.cfg.td.floor}  ·  Раунд ${battle.round}  ·  ${m}:${s}`;
      }
      return `АРЕНА • РАУНД ${battle.round} • ${m}:${s}`;
    }

    function getNextAliveIdx(squad, startCursor) {
      for (let step = 0; step < squad.length; step++) {
        const idx = (startCursor + step) % squad.length;
        if (!squad[idx].dead) return idx;
      }
      return -1;
    }

    function toggleBattleSpeed() {
      state.battleSpeed = state.battleSpeed === 1 ? 2 : 1;
      SoundFX.click(); saveState();
      const btn = document.getElementById('bSpeedBtn');
      if (btn) {
        btn.textContent = `x${state.battleSpeed}`;
        btn.classList.toggle('is-on', state.battleSpeed === 2);
      }
    }

    function toggleBattleAuto() {
      if (!battle || battle.finished) return;
      battleAuto = !battleAuto;
      SoundFX.click();
      const btn = document.getElementById('bAutoBtn');
      if (btn) {btn.classList.toggle('is-on', battleAuto);btn.setAttribute('aria-pressed',String(battleAuto))}
      if (battleAuto && battle.waitingManual && !battlePaused) {
        battle.waitingManual = false;
        scheduleNextTurn(200);
      }
      updateBattleUI();
    }

    function focusBattlePanel(panel,open){
      if(!panel)return;
      for(const sibling of panel.parentElement.children) sibling.inert=open && sibling!==panel;
      panel.classList.toggle('show',open);
      (open?panel.querySelector('button'):document.getElementById('bPauseBtn'))?.focus({preventScroll:true});
    }
    function toggleBattlePause() {
      if (!battle || battle.finished) return;
      battlePaused = !battlePaused;
      SoundFX.click();
      const ov = document.getElementById('bPauseOverlay');
      focusBattlePanel(ov,battlePaused);
      if (!battlePaused && !battle.waitingManual) {
        scheduleNextTurn(450);
      }
    }

    async function askSurrender(){
      if(!battle || battle.finished || battlePaused)return
      const current=battle
      battlePaused=true
      const accepted=await gameQuestionBox('Сдаться и засчитать поражение?')
      if(current!==battle || current.finished)return
      battlePaused=false
      if(accepted)surrenderBattle()
      else if(!current.waitingManual)scheduleNextTurn(450)
    }

    function surrenderBattle() {
      if (!battle || battle.finished) return;
      battle.surrendered = true; battlePaused = false;
      document.getElementById('bPauseOverlay')?.classList.remove('show');
      battle.mySquad.forEach(f => { f.hp = 0; f.dead = true; });
      finishBattle();
    }

    function selectAllyCard(idx) {
      if (!battle || battle.finished) return;
      if (battle.mySquad[idx]?.dead) return;
      battle.selectedAllyIdx = idx;
      SoundFX.click();
      updateBattleUI();
    }

    function manualAttackEnemy(enIdx) {
      if (!battle || battle.finished || battlePaused) return;
      if (!battle.waitingManual || battle.turn !== 'my') return;
      if (battle.enemySquad[enIdx]?.dead) return;
      battle.waitingManual = false;
      executeBattleTurn(enIdx);
    }

    function renderBattleModalShell() {
      const b = battle;
      const isTower = b.cfg.mode === 'tower';
      const myLg = getLeagueByTrophies();
      const enLg = b.cfg.enemyLeague || myLg;
      const myLead = b.mySquad[0]?.card || CARDS_DB[0];
      const enLeadCard = b.enemySquad[0]?.card || CARDS_DB[0];
      const myAvSvg = accountPortrait();
      const firstEnemy = b.enemySquad[0];
      const enAvSvg = firstEnemy.card ? renderCharacterArt(enLeadCard) : beastArt(firstEnemy.boss || firstEnemy.mob);

      const myTotalPow = b.mySquad.reduce((s, f) => s + f.power, 0);
      const enTotalPow = b.enemySquad.reduce((s, f) => s + f.power, 0);


      document.getElementById('battleModalContent').innerHTML = `
        <div class="${isTower ? 'spireStage mode-tower' : 'arena-fs-stage mode-arena'}" id="bStageEl">
          ${isTower ? spireBattle(b) : `
          <div class="arena-top-ribbon" id="bTopRibbon">${formatBattleRibbon()}</div>

          ${battleParticipant(enAvSvg, b.cfg.enemyName, enTotalPow, isTower ? null : enLg, 'is-enemy', '<div class="arena-enemy-pots" id="bEnemyPots"></div>')}
          <div class="arena-cards-row ${b.enemySquad.length === 2 ? 'cols-2' : ''} ${b.enemySquad.length === 1 && b.enemySquad[0].isBoss ? 'boss-solo' : ''}" id="bEnemyRow"></div>

          <div class="arena-center-zone">
            <div class="arena-vs-emblem" aria-hidden="true"></div>
            <div class="arena-turn-banner" id="bTurnBanner">${navigationEmblem("battle")}<span>Твой ход</span></div>
            <div class="arena-action-log" id="bActionLog">${b.actionText}</div>
          </div>

          <div class="arena-cards-row ${b.mySquad.length === 2 ? 'cols-2' : ''}" id="bMyRow"></div>

          ${battleParticipant(myAvSvg, getMyDisplayName(), myTotalPow, isTower ? null : myLg, 'is-ally', '<div class="arena-potions-dock" id="bPotionBar"></div>')}
          <div class="actions controls bt-controls">
            <button class="arena-ctrl-btn danger" onclick="askSurrender()" aria-label="Сдаться">Сдаться</button>
            <button class="arena-ctrl-btn ${state.battleSpeed === 2 ? 'is-on' : ''}" id="bSpeedBtn" onclick="toggleBattleSpeed()" aria-label="Скорость боя">x${state.battleSpeed}</button>
            <button class="arena-ctrl-btn ${battleAuto ? 'is-on' : ''}" id="bAutoBtn" aria-pressed="${battleAuto}" onclick="toggleBattleAuto()" aria-label="Автобой">Авто</button>
          </div>
          `}
          <!-- Pause Overlay -->
          <div class="arena-sub-overlay" role="dialog" aria-modal="true" aria-label="Пауза" id="bPauseOverlay">
            <div class="arena-overlay-box">
              <div class="restSeal" aria-hidden="true"><i></i><i></i></div><div class="restTitle">Пауза</div>
              <div style="font-size:11.5px;color:var(--text-dim);">Бой поставлен на паузу</div>
              <button class="btn btn-primary" style="width:100%;" onclick="toggleBattlePause()">Продолжить бой</button>
              <button class="btn btn-danger" style="width:100%;" onclick="surrenderBattle()">Сдаться и выйти</button>
            </div>
          </div>

          <!-- End Result Overlay -->
          <div class="arena-sub-overlay" role="dialog" aria-modal="true" aria-label="Итог боя" id="bEndOverlay">
            <div class="arena-overlay-box" id="bEndPanel"></div>
          </div>
        </div>`;

      updateBattleUI();
    }

    function updateBattleUI() {
      if (!battle) return;
      const b = battle;
      const activeMyIdx = getNextAliveIdx(b.mySquad, b.myActorCursor);
      if (b.mySquad[b.selectedAllyIdx]?.dead && activeMyIdx !== -1) {
        b.selectedAllyIdx = activeMyIdx;
      }

      // Enemy mini potions: build once, then only update their counters/states.
      const epEl = document.getElementById('bEnemyPots');
      if (epEl) {
        if (epEl.children.length !== 3) {
          epEl.innerHTML = ['heal', 'shield', 'fury'].map(k => `
            <div class="arena-mini-pot" data-potion="${k}" aria-label="${ITEMS_DB[k].name}">
              ${renderPotionIconImg(k, 24)}
              <span class="arena-mini-pot-cnt">x0</span>
            </div>`).join('');
        }
        ['heal', 'shield', 'fury'].forEach(k => {
          const item = epEl.querySelector(`[data-potion="${k}"]`);
          if (!item) return;
          const count = b.enemyPots[k] || 0;
          item.classList.toggle('empty', count <= 0);
          const counter = item.querySelector('.arena-mini-pot-cnt');
          if (counter) counter.textContent = `x${count}`;
        });
      }

      // Enemy cards: keep existing image/SVG nodes between turns to prevent flashing.
      const enRow = document.getElementById('bEnemyRow');
      if (enRow) {
        const needsBuild = enRow.children.length !== b.enemySquad.length ||
          (b.enemySquad.length && !document.getElementById('bEnCard_0'));
        if (needsBuild) {
          enRow.innerHTML = b.enemySquad.map((f, i) => {
            const el = ELEMENTS[f.element] || ELEMENTS.dark;
            return `
            <div class="arena-slot" id="bEnSlot_${i}">
              <div class="arena-card-box" id="bEnCard_${i}" onclick="manualAttackEnemy(${i})">
                ${b.cfg.mode==='tower'?spirePortrait(f):renderEnemyUnitCard(f, 'sm')}
              </div>
              <div class="arena-hp-wrap">
                <span class="bt-el-dot" style="--el-c:${el.color}" title="${el.name}"></span>${ico('heart', 9)}<div class="arena-hp-track" data-hp=""><i class="arena-hp-lag"></i><i class="arena-hp-fill enemy"></i></div>
              </div>
              <span class="bt-dead-mark">${b.cfg.mode==='tower'?'НОКАУТ':'ПОВЕРЖЕНА'}</span>
            </div>`;
          }).join('');
        }
        b.enemySquad.forEach((f, i) => {
          const card = document.getElementById(`bEnCard_${i}`);
          const slot = document.getElementById(`bEnSlot_${i}`);
          if (!card || !slot) return;
          setBattleHpBar(slot, f);
          const targetable = b.waitingManual && b.turn === 'my' && !f.dead;
          card.className = `arena-card-box ${f.dead ? 'is-dead' : ''} ${targetable ? 'is-targetable' : ''} ${f.ult >= 100 && !f.dead ? 'ult-ready' : ''}`;
          slot.classList.toggle('is-dead', f.dead);
        });
      }

      // Player cards: same keyed update strategy; card artwork is not recreated every turn.
      const myRow = document.getElementById('bMyRow');
      if (myRow) {
        const needsBuild = myRow.children.length !== b.mySquad.length ||
          (b.mySquad.length && !document.getElementById('bMyCard_0'));
        if (needsBuild) {
          myRow.innerHTML = b.mySquad.map((f, i) => {
            const el = ELEMENTS[f.element] || ELEMENTS.light;
            return `
            <div class="arena-slot" id="bMySlot_${i}">
              <div class="arena-card-box" id="bMyCard_${i}" onclick="selectAllyCard(${i})">
                ${b.cfg.mode==='tower'?spirePortrait(f):renderFramedCard(f.card, { size: 'sm', forceUnlocked: true })}
              </div>
              <div class="arena-hp-wrap">
                <span class="bt-el-dot" style="--el-c:${el.color}" title="${el.name}"></span>${ico('heart', 9)}<div class="arena-hp-track" data-hp=""><i class="arena-hp-lag"></i><i class="arena-hp-fill ally"></i></div>
              </div>
              <div class="arena-ult-mini" title="Шкала ульты">${ico('bolt', 8, '#fde047')}<div class="arena-ult-track"><i class="arena-ult-mini-fill" style="width:0%"></i></div></div>
              <span class="bt-turn-marker">ХОД</span>
              <span class="bt-dead-mark">${b.cfg.mode==='tower'?'НОКАУТ':'ПОВЕРЖЕНА'}</span>
            </div>`;
          }).join('');
        }
        b.mySquad.forEach((f, i) => {
          const card = document.getElementById(`bMyCard_${i}`);
          const slot = document.getElementById(`bMySlot_${i}`);
          if (!card || !slot) return;
          setBattleHpBar(slot, f);
          const ultFill = slot.querySelector('.arena-ult-mini-fill');
          if (ultFill) {
            ultFill.style.width = `${Math.min(100, f.ult)}%`;
            ultFill.parentElement.dataset.charge = Math.round(f.ult)+'%';
          }
          const isSel = i === b.selectedAllyIdx && !f.dead && b.turn === 'my';
          card.className = `arena-card-box ${f.dead ? 'is-dead' : ''} ${isSel ? 'is-selected' : ''} ${f.shield ? 'shield-active' : ''} ${f.furyHits > 0 ? 'fury-active' : ''} ${f.ult >= 100 && !f.dead ? 'ult-ready' : ''}`;
          slot.classList.toggle('is-active', isSel);
          slot.classList.toggle('is-dead', f.dead);
        });
      }

      // Turn banner & action log
      const tb = document.getElementById('bTurnBanner');
      if (tb) {
        if (b.turn === 'my') {
          tb.className = 'arena-turn-banner';
          tb.lastElementChild.textContent = b.waitingManual ? 'Выбери цель' : b.cfg.mode==='tower'?'Ваш ход':'Твой ход';
        } else {
          tb.className = 'arena-turn-banner enemy-turn';
          tb.lastElementChild.textContent = 'Ход соперника';
        }
      }
      const logEl = document.getElementById('bActionLog');
      if (logEl) logEl.innerHTML = `<span class="bt-log-label">${b.actionSide === 'ally' ? 'Вы' : b.actionSide === 'enemy' ? 'Враг' : ''}</span><span class="bt-log-text">${b.actionText}</span>`;

      // Potion buttons: preserve image nodes and update only counters/availability.
      const potBar = document.getElementById('bPotionBar');
      const targetAlly = b.mySquad[b.selectedAllyIdx];
      const hasDead = b.mySquad.some(f => f.dead);
      if (potBar) {
        if (potBar.children.length !== ITEM_KEYS.length) {
          potBar.innerHTML = ITEM_KEYS.map(k => {
            const it = ITEMS_DB[k];
            return `
              <button class="arena-pot-btn" data-potion="${k}" style="--p-col:${it.color};" onclick="useBattlePotion('${k}')" title="${it.name}" aria-label="${it.name}">
                ${renderPotionIconImg(k, 28)}
                <span class="arena-pot-cnt">x0</span>
              </button>`;
          }).join('');
        }
        ITEM_KEYS.forEach(k => {
          const it = ITEMS_DB[k];
          const btn = potBar.querySelector(`[data-potion="${k}"]`);
          if (!btn) return;
          const inv = state.items[k] || 0;
          const left = it.limit - (b.usedItems[k] || 0);
          let canUse = !b.finished && inv > 0 && left > 0 && targetAlly && !targetAlly.dead;
          if (k === 'revive') canUse = !b.finished && inv > 0 && left > 0 && hasDead;
          if (k === 'heal' && targetAlly && targetAlly.hp >= targetAlly.maxHp) canUse = false;
          if (k === 'ult' && targetAlly && targetAlly.ult >= 100) canUse = false;
          btn.disabled = !canUse;
          const reason=canUse?'':b.finished?'Бой окончен':!inv?'Нет в запасе':left<=0?'Лимит в бою':k==='revive'?'Нет поверженных':!targetAlly||targetAlly.dead?'Выбери персонажа':k==='heal'?'Полное здоровье':'Ульта готова';
          btn.title=reason?it.name+' · '+reason:it.name;
          btn.setAttribute('aria-label',btn.title+' × '+inv);
          const counter = btn.querySelector('.arena-pot-cnt');
          if (counter) counter.textContent = `x${inv}`;
        });
      }
    }

    function setBattleHpBar(slot, f) {
      const track = slot.querySelector('.arena-hp-track');
      const fill = slot.querySelector('.arena-hp-fill');
      const lag = slot.querySelector('.arena-hp-lag');
      if (!track || !fill) return;
      const pct = Math.max(0, Math.min(100, Math.round((f.hp / f.maxHp) * 100)));
      const prev = Number(track.dataset.pct ?? 100);
      track.dataset.hp = `${formatCompact(f.hp)} / ${formatCompact(f.maxHp)}`;
      track.classList.toggle('is-low', pct <= 25);
      if (lag) {
        if (pct < prev) {
          lag.style.transition = 'none';
          lag.style.width = `${prev}%`;
          requestAnimationFrame(() => {
            lag.style.transition = 'width .35s ease .08s';
            lag.style.width = `${pct}%`;
          });
        } else {
          lag.style.width = `${pct}%`;
        }
      }
      fill.style.width = `${pct}%`;
      track.dataset.pct = pct;
    }

    function spawnArenaFloat(slotId, text, color) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const el = document.createElement('div');
      el.className = 'arena-dmg-float';
      if (/CRIT/i.test(String(text))) el.classList.add('is-crit');
      el.style.color = color;
      el.innerHTML = text;
      slot.appendChild(el);
      setTimeout(() => el.remove(), 860);
    }

    const IMPACT_CLASS = { fire: 'fx-fire', water: 'fx-water', nature: 'fx-nature', light: 'fx-light', dark: 'fx-dark' };
    function spawnElementImpact(slotId, element, crit = false) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const fx = document.createElement('span');
      fx.className = `bt-impact ${IMPACT_CLASS[element] || 'fx-light'}${crit ? ' is-crit' : ''}`;
      fx.setAttribute('aria-hidden', 'true');
      const count = crit ? 9 : 6;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('i');
        p.style.setProperty('--a', `${i * (360 / count) + Math.random() * 14}deg`);
        p.style.setProperty('--d', `${16 + Math.random() * 18}px`);
        fx.appendChild(p);
      }
      slot.appendChild(fx);
      setTimeout(() => fx.remove(), 620);
    }

    function spawnPotionFX(slotId, key) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const fx = document.createElement('span');
      fx.className = `bt-impact ${key === 'heal' ? 'fx-nature' : key === 'shield' ? 'fx-water' : key === 'fury' ? 'fx-fire' : key === 'ult' ? 'fx-light' : 'fx-dark'}`;
      fx.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 8; i++) {
        const p = document.createElement('i');
        p.style.setProperty('--a', `${i * 45 + Math.random() * 10}deg`);
        p.style.setProperty('--d', `${12 + Math.random() * 16}px`);
        fx.appendChild(p);
      }
      slot.appendChild(fx);
      setTimeout(() => fx.remove(), 620);
    }

    function useBattlePotion(key) {
      if (!battle || battle.finished || battlePaused) return;
      if (battle.lastPotion===key && performance.now()-battle.lastPotionAt<300) return;
      const it = ITEMS_DB[key];
      if ((state.items[key] || 0) <= 0 || battle.usedItems[key] >= it.limit) return;

      battle.actionSide = 'ally';
      let fxIdx = battle.selectedAllyIdx;
      if (key === 'revive') {
        const deadIdx = battle.mySquad.findIndex(f => f.dead);
        if (deadIdx === -1) return;
        const deadF = battle.mySquad[deadIdx];
        deadF.dead = false;
        deadF.hp = Math.round(deadF.maxHp * 0.65);
        deadF.ult = 35;
        battle.selectedAllyIdx = deadIdx;
        fxIdx = deadIdx;
        battle.actionText = `${deadF.name} возвращается в бой!`;
        spawnArenaFloat(`bMySlot_${deadIdx}`, 'ВОСКРЕШЕНИЕ!', '#e879f9');
      } else {
        const idx = battle.selectedAllyIdx;
        const myF = battle.mySquad[idx];
        if (!myF || myF.dead) return;
        if (key === 'heal') {
          const amt = Math.min(myF.maxHp - myF.hp, Math.round(myF.maxHp * 0.42));
          myF.hp = Math.min(myF.maxHp, myF.hp + amt);
          battle.actionText = `${myF.name} восстанавливает +${formatCompact(amt)} HP!`;
          spawnArenaFloat(`bMySlot_${idx}`, `+${formatCompact(amt)} HP`, '#34d399');
        } else if (key === 'shield') {
          myF.shield = true;
          battle.actionText = `${myF.name} активирует Щит Эгиды!`;
          spawnArenaFloat(`bMySlot_${idx}`, 'ЩИТ ЭГИДЫ!', '#38bdf8');
        } else if (key === 'fury') {
          myF.furyHits = 2;
          battle.actionText = `${myF.name} входит в Ярость (+35% урона)!`;
          spawnArenaFloat(`bMySlot_${idx}`, 'ЯРОСТЬ!', '#fb7185');
        } else if (key === 'ult') {
          myF.ult = 100;
          battle.actionText = `Ульта ${myF.name} полностью заряжена!`;
          spawnArenaFloat(`bMySlot_${idx}`, 'УЛЬТА 100%!', '#fde047');
        }
      }

      spawnPotionFX(`bMySlot_${fxIdx}`, key);
      battle.lastPotion=key; battle.lastPotionAt=performance.now();
      state.items[key] -= 1;
      battle.usedItems[key] += 1;
      Steel.play('heal'); haptic('medium');
      saveState(); updateBattleUI();
    }

    function scheduleNextTurn(delayMs) {
      clearTimeout(battleTimer);
      if (!battle || battle.finished || battlePaused) return;
      battleTimer = setTimeout(() => {
        if(document.hidden){suspendedFight=battle;return}
        if (!battle || battle.finished || battlePaused) return;
        if (battle.turn === 'my' && !battleAuto) {
          battle.waitingManual = true;
          const actorIdx = getNextAliveIdx(battle.mySquad, battle.myActorCursor);
          if (actorIdx !== -1) {
            battle.selectedAllyIdx = actorIdx;
            battle.actionSide = 'ally';
            battle.actionText = battle.cfg.mode==='tower' ? `${battle.mySquad[actorIdx].name} · коснитесь противника` : `${battle.mySquad[actorIdx].name} готова! Тапни по врагу.`;
          }
          updateBattleUI();
          return;
        }
        executeBattleTurn(null);
      }, Math.round(delayMs / state.battleSpeed));
    }

    function executeBattleTurn(manualTargetIdx = null) {
      if (!battle || battle.finished || battlePaused) return;
      const b = battle;
      const isMyTurn = b.turn === 'my';

      const atkSquad = isMyTurn ? b.mySquad : b.enemySquad;
      const defSquad = isMyTurn ? b.enemySquad : b.mySquad;

      let atkIdx = isMyTurn
        ? getNextAliveIdx(b.mySquad, b.myActorCursor)
        : getNextAliveIdx(b.enemySquad, b.enActorCursor);

      if (atkIdx === -1) return finishBattle();

      if (isMyTurn) {
        b.selectedAllyIdx = atkIdx;
        b.myActorCursor = (atkIdx + 1) % b.mySquad.length;
      } else {
        b.enActorCursor = (atkIdx + 1) % b.enemySquad.length;
      }

      const aliveDefs = defSquad.map((f, i) => ({ f, i })).filter(x => !x.f.dead);
      if (!aliveDefs.length) return finishBattle();

      let defIdx;
      if (isMyTurn && manualTargetIdx !== null && !defSquad[manualTargetIdx]?.dead) {
        defIdx = manualTargetIdx;
      } else {
        // Smart target: prefer elemental advantage or random alive
        const atkEl = atkSquad[atkIdx].element;
        const advantaged = aliveDefs.find(x => getElementMult(atkEl, x.f.element) > 1);
        defIdx = advantaged && Math.random() < 0.6
          ? advantaged.i
          : aliveDefs[Math.floor(Math.random() * aliveDefs.length)].i;
      }

      const atkF = atkSquad[atkIdx];
      const defF = defSquad[defIdx];

      // Enemy AI heal potion check (once, when low HP)
      if (!isMyTurn && b.enemyPots.heal > 0 && atkF.hp < atkF.maxHp * 0.35) {
        b.enemyPots.heal -= 1;
        const healAmt = Math.round(atkF.maxHp * 0.3);
        atkF.hp = Math.min(atkF.maxHp, atkF.hp + healAmt);
        spawnArenaFloat(`bEnSlot_${atkIdx}`, `+${formatCompact(healAmt)}`, '#34d399');
        spawnPotionFX(`bEnSlot_${atkIdx}`, 'heal');
      }

      const atkCardEl = document.getElementById(isMyTurn ? `bMyCard_${atkIdx}` : `bEnCard_${atkIdx}`);
      const defCardEl = document.getElementById(isMyTurn ? `bEnCard_${defIdx}` : `bMyCard_${defIdx}`);
      const defSlotId = isMyTurn ? `bEnSlot_${defIdx}` : `bMySlot_${defIdx}`;

      Steel.play('swing',0,Math.min(1.7,state.battleSpeed))
      if (atkCardEl) atkCardEl.classList.add(isMyTurn ? 'lunge-up' : 'lunge-down');

      setTimeout(() => {
        if (battle!==b || b.finished) return;
        if (atkCardEl) atkCardEl.classList.remove('lunge-up', 'lunge-down');

        kitBegin(atkF,b.round)
        if (defF.shield) {
          defF.shield = false;
          Steel.play('block');
          b.actionSide = isMyTurn ? 'enemy' : 'ally';
          b.actionText = `${defF.name} полностью блокирует удар щитом!`;
          spawnArenaFloat(defSlotId, 'БЛОК!', '#38bdf8');
          spawnPotionFX(defSlotId, 'shield');
          advanceBattleTurn();
          return;
        }

        const isUlt = atkF.ult >= 100;
        const elMult = getElementMult(atkF.element, defF.element);
        const critChance = kitCrit(atkF,atkSquad,b.round);
        const isCrit = Math.random() < critChance;
        let dmg = atkF.atk * (0.90 + Math.random() * 0.20) * elMult;
        if (atkF.furyHits > 0) { dmg *= 1.35; atkF.furyHits -= 1; }
        b.actionSide = isMyTurn ? 'ally' : 'enemy';
        if (isUlt) {
          dmg *= 1.75;
          atkF.ult = 0;
          Steel.play('ult');
        } else {
          atkF.ult = Math.min(100, atkF.ult + 34 + [0,6,16][kitFx(atkF).time||0]);
          Steel.play(atkF.isBoss?'boss':isCrit?'crit':'hit',0,b.cfg.mode==='tower'?.87:1);
        }
        dmg=armedHit(atkF,defF,Math.max(12,dmg),isCrit,atkSquad,isUlt);

        const lost = Math.min(defF.hp, dmg)
        if (b.cfg.mode === 'tower') {
          const move = isUlt ? 'ультимейт' : isCrit ? 'критический удар' : 'удар'
          b.actionText = `${atkF.name} · ${move} −${formatCompact(lost)}`
        }
        kitTake(defF,dmg);
        if(isMyTurn && b.cfg.gift===1)kitHeal(atkF,lost*.08,b.round)
        if(!defF.rose)defF.ult = Math.min(100, defF.ult + 22);

        if (defCardEl) {
          defCardEl.classList.add('hit-flash');
          setTimeout(() => defCardEl.classList.remove('hit-flash'), 180);
        }
        const stage = document.getElementById('bStageEl');
        if ((isUlt || isCrit) && stage) {
          stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
          haptic('medium');
        }

        let tag = `-${formatCompact(lost)}`;
        let col = '#ffffff';
        if (isUlt && isCrit) { tag = `-${formatCompact(lost)}<br><span style="font-size:11px;color:#fde047;">УЛЬТА КРИТ!</span>`; col = '#fb7185'; }
        else if (isUlt) { tag = `-${formatCompact(lost)}<br><span style="font-size:11px;">УЛЬТА!</span>`; col = '#fde047'; }
        else if (isCrit) { tag = `-${formatCompact(lost)}<br><span style="font-size:11px;color:#fde047;">КРИТ!</span>`; col = '#fb7185'; }
        else if (elMult > 1) { tag = `-${formatCompact(lost)}<br><span style="font-size:10px;">+25%</span>`; col = ELEMENTS[atkF.element].color; }

        spawnArenaFloat(defSlotId, defF.rose?'ФЕНИКС':tag, col);
        spawnElementImpact(defSlotId, atkF.element, isCrit || isUlt);

        if (defF.hp <= 0) {
          defF.dead = true;
          b.actionSide = isMyTurn ? 'enemy' : 'ally';
          b.actionText += " · Нокаут";
          if (defSquad.every(f => f.dead)) {
            updateBattleUI();
            setTimeout(()=>{if(battle===b)finishBattle()}, Math.round(580 / state.battleSpeed));
            return;
          }
        }

        advanceBattleTurn();
      }, Math.round(230 / state.battleSpeed));
    }

    function advanceBattleTurn() {
      if (!battle || battle.finished) return;
      battle.turnCount += 1;
      if (battle.turnCount % 4 === 0) {
        battle.round += 1;
        const rb = document.getElementById('bTopRibbon');
        if (rb) rb.textContent = formatBattleRibbon();
      }
      battle.turn = battle.turn === 'my' ? 'en' : 'my';
      updateBattleUI();
      scheduleNextTurn(720);
    }

    function battleResultHTML(win, kicker, title, rewards, note, bonus = '') {
      return `<div class="bt-result ${win ? 'is-win' : 'is-lose'}">
        <div class="bt-result-emblem">${relic(win ? 'crown' : 'star')}</div>
        <span class="bt-result-kicker">${kicker}</span>
        <h3>${title}</h3>
        <div class="bt-result-rewards">${rewards.map(r => `<span>${r}</span>`).join('')}</div>
        ${bonus ? `<div class="bt-result-bonus">${bonus}</div>` : ''}
        <p class="bt-result-note">${note}</p>
        <button class="btn btn-primary bt-result-btn" onclick="closeBattleModal()">Продолжить</button>
      </div>`;
    }

    function finishBattle() {
      if (!battle || battle.finished) return;
      battle.finished = true;
      clearTimeout(battleTimer);
      clearInterval(battleClockInt);

      mission(battle.cfg.mode);const isWin = battle.enemySquad.every(f => f.dead);
      const cfg = battle.cfg;
      let summaryHtml = '';

      if (cfg.mode === 'arena') {
        const oldLg = getLeagueByTrophies();
        if (isWin) {
          state.arena.wins += 1;
          state.arena.trophies += oldLg.winCup;
          state.arena.peakTrophies = Math.max(state.arena.peakTrophies, state.arena.trophies);
          state.coins += cfg.opp.rewardCoins;
          addXP(cfg.opp.rewardXp);
          let leagueBonus = '';
          const newLg = getLeagueByTrophies();
          if (!state.arena.claimedLeagues[newLg.id]) {
            state.arena.claimedLeagues[newLg.id] = true;
            if (newLg.reward.coins) state.coins += newLg.reward.coins;
            if (newLg.reward.pack) state.packInventory[newLg.reward.pack] = (state.packInventory[newLg.reward.pack] || 0) + 1;
            if (newLg.reward.item) state.items[newLg.reward.item] = (state.items[newLg.reward.item] || 0) + 1;
            leagueBonus = `НОВАЯ ЛИГА: ${newLg.name}! Награда зачислена!`;
          }
          Steel.play('win'); haptic('success');
          const marks=kitReward('arena')
          summaryHtml = battleResultHTML(true, 'Арена · победа', 'Победа на арене',
            [`${ico('trophy', 12)} +${oldLg.winCup}`, `${ico('coin', 12)} +${formatNum(cfg.opp.rewardCoins)}`, `${ico('xp', 12)} +${cfg.opp.rewardXp} XP`,...(marks?['+'+marks+' знаков']:[])],
            `Соперник ${cfg.enemyName} повержен.`, leagueBonus);
          currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), getLeagueByTrophies());
        } else {
          state.arena.losses += 1;
          state.arena.trophies = Math.max(0, state.arena.trophies - oldLg.loseCup);
          addXP(12);
          Steel.play('lose'); haptic('error');
          summaryHtml = battleResultHTML(false, 'Арена · поражение', 'Поражение',
            [`${ico('trophy', 12)} ${oldLg.loseCup ? '−' + oldLg.loseCup : '0'}`, `${ico('xp', 12)} +12 XP`],
            oldLg.loseCup ? 'Кубки частично потеряны. Смени отряд или используй зелья.' : 'Кубки защищены. Смени отряд или используй зелья.');
        }
      } else {
        const td = cfg.td;
        if (isWin && td.route?.k<9) {
          summaryHtml=coastWin(td,battle.mySquad)
          Steel.play('win'); haptic('success')
        } else if (isWin) {
          const {marks,lootArm}=completeTowerFloor(td)
          Steel.play('win'); haptic('success');
          summaryHtml = battleResultHTML(true, 'Башня · победа', `Этаж ${td.floor} пройден`,
            [`${ico('coin', 12)} +${formatNum(td.rewardCoins)}`, `${ico('xp', 12)} +${formatNum(td.rewardXp)} XP`,
             lootArm,...(marks?[' +'+marks+' знаков']:[]),...(td.rewardPack ? [`${ico('pack', 12)} Пак ${td.rewardPack}`] : []),
             ...(td.rewardItem ? [`${ico('potion', 12)} ${ITEMS_DB[td.rewardItem].name}`] : [])],
            'Следующий этаж уже открыт.');
        } else {
          if (!battle.surrendered) addXP(15);
          Steel.play('lose'); haptic('error');
          summaryHtml = battleResultHTML(false, 'Башня · поражение', `Этаж ${td.floor} не пройден`,
            battle.surrendered ? [] : [`${ico('xp', 12)} +15 XP`],
            'Подбери стихии против врагов или возьми зелья.');
        }
      }

      const endP = document.getElementById('bEndPanel');
      const endOv = document.getElementById('bEndOverlay');
      const riftReward=battle.surrendered?'':earnRift(cfg.mode);
      if (endP) endP.innerHTML = summaryHtml+(riftReward?`<small class="riftReward">${riftReward}</small>`:"");
      focusBattlePanel(endOv,true);
      saveState();
    }

    function closeBattleModal() {
      Steel.stop()
      clearTimeout(battleTimer);
      clearInterval(battleClockInt);
      hideModal('battleModal');
      battle = null;
      isBusy = false;
      battlePaused = false;
      renderActiveView();
    }
    function launchEliminationBattle() {
      if (isBusy || !pendingBattleConfig) return;
      if(pendingBattleConfig.mode==="tower"&&!coastReady(pendingBattleConfig.td))return showToast("Откройте маршрут заново")
      const chosenSquad = (state.squadOrder || [])
        .filter(id => (state.owned[id] || 0) > 0)
        .slice(0, 3)
        .map(id => heroBy(id))
        .filter(Boolean);
      if (!chosenSquad.length) { showToast('Выбери хотя бы одну карту!'); return; }

      Steel.play('block',0,.82)
      hideModal('prepModal');
      const cfg = pendingBattleConfig;
      if (cfg.mode === 'arena') {
        if (state.arena.energy <= 0) return;
        if(state.arena.energy===state.arena.maxEnergy) state.arena.lastEnergyAt=Date.now(); state.arena.energy -= 1;
        saveState();
      }

      isBusy = true;
      battleAuto = true;
      battlePaused = false;

      const mySquad = chosenSquad.map(c => {
        const pow = Math.round(getCardPower(c) * towerBonus(cfg));
        return {
          ...armFighter(c), id: c.id, card: c, name: c.name, element: c.element, rank: c.rank,
          power: pow, maxHp: Math.round(pow * 4.4), hp: Math.round(pow * 4.4),
          atk: Math.round(pow * 0.72), ult: 0, dead: false, shield: false, furyHits: 0
        };
      });

      kitStart(mySquad)
      if(cfg.mode==="tower")ascentStart(cfg,mySquad)
      const enemySquad = cfg.enemySquad.map((s, i) => {
        const pow = s.power;
        const hpMult = s.isBoss ? 6.4 : 4.3;
        return {
          id: s.isBoss ? `boss_${s.floor}` : (s.isMob ? `mob_${i}_${s.mob.id}` : `en_${i}_${s.card.id}`),
          isBoss: !!s.isBoss, boss: s.boss, floor: s.floor,
          isMob: !!s.isMob, mob: s.mob,
          card: s.card,
          name: s.isBoss || s.isMob ? s.name : s.card.name,
          element: s.isBoss || s.isMob ? s.element : s.card.element,
          rank: s.isBoss ? 'BOSS' : (s.isMob ? 'MOB' : s.card.rank),
          lvl: s.lvl || 1,
          power: pow, maxHp: Math.round(pow * hpMult), hp: Math.round(pow * hpMult),
          atk: Math.round(pow * (s.isBoss ? 0.78 : 0.70)), ult: 0, dead: false
        };
      });

      battle = {
        cfg, mySquad, enemySquad,
        myActorCursor: 0,
        enActorCursor: 0,
        selectedAllyIdx: 0,
        turn: 'my',
        round: 1,
        turnCount: 0,
        elapsedSec: 0,
        waitingManual: false,
        actionText: 'Бой начался',
        actionSide: null,
        usedItems: { heal: 0, shield: 0, fury: 0, ult: 0, revive: 0 },
        enemyPots: { heal: cfg.mode === 'arena' ? 1 : 0, shield: 0, fury: cfg.mode === 'arena' ? 1 : 0 },
        finished: false
      };

      renderBattleModalShell();
      document.getElementById('battleModal').classList.add('open');
      startBattleClock();
      scheduleNextTurn(700);
    }

let suspendedFight=null
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&suspendedFight){
   if(battle===suspendedFight&&!battle.finished&&!battlePaused&&!battle.waitingManual)scheduleNextTurn(300)
   suspendedFight=null
 }
})
function battleParticipant(art,name,pow,lg,side,extra=''){
 return `<div class="bt-participant ${side}">
   <div class="bt-avatar">${art}${lg?`<span class="bt-avatar-rank">${renderRankBadgeImg(lg.id,22,lg.color)}</span>`:''}</div>
   <div class="bt-pinfo"><strong title="${name}">${name}</strong><span class="bt-pmeta">${ico('swords',11)} ${formatCompact(pow)}${lg?` · <span style="color:${lg.color}">${lg.name}</span>`:''}</span></div>
   ${extra}
 </div>`
}

function completeTowerFloor(td){
  const marks=td.floor>state.tower.maxFloor?kitReward('tower',td.floor):0
  state.tower.maxFloor = Math.max(state.tower.maxFloor, td.floor);
  state.tower.floor = td.floor + 1;const lootArm=armDrop(td.floor);
  if(td.route&&state.tower.coast.trail.every(l=>l===2))state.tower.crimsonCrest=true
  delete state.tower.coast
  ascentWon(td)
  state.coins += td.rewardCoins;
  addXP(td.rewardXp);
  if (td.rewardPack) state.packInventory[td.rewardPack] = (state.packInventory[td.rewardPack] || 0) + 1;
  if (td.rewardItem) state.items[td.rewardItem] = (state.items[td.rewardItem] || 0) + 1;
  return {marks,lootArm}
}
