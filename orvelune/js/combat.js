    function startBattleClock() {
      clearInterval(battleClockInt);
      battleClockInt = setInterval(() => {
        if (!battle || battle.finished || battlePaused) return;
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
        return `БАШНЯ • ЭТАЖ ${battle.cfg.td.floor} • РАУНД ${battle.round} • ${m}:${s}`;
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
      if (btn) btn.classList.toggle('is-on', battleAuto);
      if (battleAuto && battle.waitingManual && !battlePaused) {
        battle.waitingManual = false;
        scheduleNextTurn(200);
      }
      updateBattleUI();
    }

    function toggleBattlePause() {
      if (!battle || battle.finished) return;
      battlePaused = !battlePaused;
      SoundFX.click();
      const ov = document.getElementById('bPauseOverlay');
      if (ov) ov.classList.toggle('show', battlePaused);
      if (!battlePaused && !battle.waitingManual) {
        scheduleNextTurn(450);
      }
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
      const myAvSvg = renderCharacterArt(myLead);
      const firstEnemy = b.enemySquad[0];
      const enAvSvg = firstEnemy.card ? renderCharacterArt(enLeadCard) : beastArt(firstEnemy.boss || firstEnemy.mob);




      const myTotalPow = b.mySquad.reduce((s, f) => s + f.power, 0);
      const enTotalPow = b.enemySquad.reduce((s, f) => s + f.power, 0);
      const vsImg = isTower ? 'tower_vs.webp' : 'arena_vs.webp';

      document.getElementById('battleModalContent').innerHTML = `
        <div class="arena-fs-stage ${isTower ? 'mode-tower' : 'mode-arena'}" id="bStageEl">
          <div class="arena-top-ribbon" id="bTopRibbon">${formatBattleRibbon()}</div>

          <div class="arena-opp-hud">
            <div class="arena-opp-left">
              <div class="arena-opp-profile">
                <div class="arena-av-circle">${enAvSvg}</div>
                <div style="min-width:0;">
                  <div class="arena-opp-name">${b.cfg.enemyName}</div>
                  <div class="arena-opp-pow">${ico('swords', 12, '#f5cf70')} ${formatCompact(enTotalPow)}</div>
                </div>
                ${!isTower ? `
                  <div class="arena-opp-rank-wrap">
                    ${renderRankBadgeImg(enLg.id, 42, enLg.color)}
                    <span class="arena-opp-rank-pill">${enLg.name}</span>
                  </div>` : ''}
              </div>
              <div class="arena-enemy-pots" id="bEnemyPots"></div>
            </div>

            <div class="arena-ctrl-btns">
              <button class="arena-ctrl-btn ${state.battleSpeed === 2 ? 'is-on' : ''}" id="bSpeedBtn" onclick="toggleBattleSpeed()">x${state.battleSpeed}</button>
              <button class="arena-ctrl-btn ${battleAuto ? 'is-on' : ''}" id="bAutoBtn" onclick="toggleBattleAuto()">AUTO</button>
              <button class="arena-ctrl-btn" id="bPauseBtn" onclick="toggleBattlePause()">⏸</button>
            </div>
          </div>

          <div class="arena-cards-row ${b.enemySquad.length === 2 ? 'cols-2' : ''} ${b.enemySquad.length === 1 && b.enemySquad[0].isBoss ? 'boss-solo' : ''}" id="bEnemyRow"></div>

          <div class="arena-center-zone">
            <div class="arena-vs-emblem">
              <img src="${vsImg}" alt="VS" onerror="if(!this.dataset.fb && this.src.indexOf('tower_vs')!==-1){this.dataset.fb=1;this.src='arena_vs.webp';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}" />
              <div class="arena-vs-fb">VS</div>
            </div>
            <div class="arena-turn-banner" id="bTurnBanner">ВАШ ХОД • ХОД ИГРОКА</div>
            <div class="arena-action-log" id="bActionLog">${b.actionText}</div>
          </div>

          <div class="arena-cards-row ${b.mySquad.length === 2 ? 'cols-2' : ''}" id="bMyRow"></div>

          <div class="arena-bottom-hud">
            <div class="arena-player-box">
              <div class="arena-player-av-wrap">
                <div class="arena-av-circle" style="width:48px;height:48px;border-color:#fbe08b;">${myAvSvg}</div>
                <span class="arena-player-rank-pill">${myLg.name}</span>
              </div>
              <div class="arena-player-info">
                <div style="font-size:11.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${getMyDisplayName()}</div>
                <div class="arena-opp-pow" style="font-size:11px;">${ico('swords', 11, '#f5cf70')} ${formatCompact(myTotalPow)}</div>
              </div>
            </div>

            <div class="arena-potions-dock" id="bPotionBar"></div>
          </div>

          <!-- Pause Overlay -->
          <div class="arena-sub-overlay" id="bPauseOverlay">
            <div class="arena-overlay-box ornate-md">
              ${ornCornersHTML()}
              <div style="font-size:17px;font-weight:900;color:var(--gold-bright);">ПАУЗА</div>
              <div style="font-size:11.5px;color:var(--text-dim);">Бой поставлен на паузу</div>
              <button class="btn btn-primary" style="width:100%;" onclick="toggleBattlePause()">Продолжить бой</button>
              <button class="btn btn-danger" style="width:100%;" onclick="surrenderBattle()">Сдаться и выйти</button>
            </div>
          </div>

          <!-- End Result Overlay -->
          <div class="arena-sub-overlay" id="bEndOverlay">
            <div class="arena-overlay-box ornate-md" id="bEndPanel"></div>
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
            <div class="arena-mini-pot" data-potion="${k}">
              ${renderPotionIconImg(k, 14)}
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
                <div class="arena-hp-wrap">
                  <span class="arena-el-dot" style="--el-c:${el.color};">${ico(el.icon, 10, el.color)}</span>
                  <div class="arena-hp-track"><div class="arena-hp-fill enemy" style="width:100%;"></div></div>
                </div>
                <div class="arena-card-box" id="bEnCard_${i}" onclick="manualAttackEnemy(${i})">
                  ${renderEnemyUnitCard(f, 'sm')}
                </div>
              </div>`;
          }).join('');
        }
        b.enemySquad.forEach((f, i) => {
          const card = document.getElementById(`bEnCard_${i}`);
          const slot = document.getElementById(`bEnSlot_${i}`);
          if (!card || !slot) return;
          const hpFill = slot.querySelector('.arena-hp-fill');
          if(hpFill)hpFill.parentElement.dataset.hp=formatCompact(f.hp)+' / '+formatCompact(f.maxHp);
          if (hpFill) hpFill.style.width = `${Math.max(0, Math.round((f.hp / f.maxHp) * 100))}%`;
          const targetable = b.waitingManual && b.turn === 'my' && !f.dead;
          card.className = `arena-card-box ${f.dead ? 'is-dead' : ''} ${targetable ? 'is-targetable' : ''} ${f.ult >= 100 && !f.dead ? 'ult-ready' : ''}`;
        });
      }

      // Player cards: same keyed update strategy; card artwork is not recreated every turn.
      const myRow = document.getElementById('bMyRow');
      if (myRow) {
        const needsBuild = myRow.children.length !== b.mySquad.length ||
          (b.mySquad.length && !document.getElementById('bMyCard_0'));
        if (needsBuild) {
          myRow.innerHTML = b.mySquad.map((f, i) => `
            <div class="arena-slot" id="bMySlot_${i}">
              <div class="arena-card-box" id="bMyCard_${i}" onclick="selectAllyCard(${i})">
                ${renderFramedCard(f.card, { size: 'sm', forceUnlocked: true })}
              </div>
              <div class="arena-hp-wrap">
                <div class="arena-hp-track"><div class="arena-hp-fill ally" style="width:100%;"></div></div>
              </div>
              <div class="arena-ult-mini"><div class="arena-ult-mini-fill" style="width:0%;"></div></div>
            </div>`).join('');
        }
        b.mySquad.forEach((f, i) => {
          const card = document.getElementById(`bMyCard_${i}`);
          const slot = document.getElementById(`bMySlot_${i}`);
          if (!card || !slot) return;
          const hpFill = slot.querySelector('.arena-hp-fill');
          const ultFill = slot.querySelector('.arena-ult-mini-fill');
          if(hpFill)hpFill.parentElement.dataset.hp=formatCompact(f.hp)+' / '+formatCompact(f.maxHp);
          if (hpFill) hpFill.style.width = `${Math.max(0, Math.round((f.hp / f.maxHp) * 100))}%`;
          if (ultFill) ultFill.style.width = `${Math.min(100, f.ult)}%`;
          const isSel = i === b.selectedAllyIdx && !f.dead;
          card.className = `arena-card-box ${f.dead ? 'is-dead' : ''} ${isSel ? 'is-selected' : ''} ${f.shield ? 'shield-active' : ''} ${f.furyHits > 0 ? 'fury-active' : ''} ${f.ult >= 100 && !f.dead ? 'ult-ready' : ''}`;
        });
      }

      // Turn banner & action log
      const tb = document.getElementById('bTurnBanner');
      if (tb) {
        if (b.turn === 'my') {
          tb.className = 'arena-turn-banner';
          tb.textContent = b.waitingManual ? 'ВАШ ХОД • ВЫБЕРИ ЦЕЛЬ' : 'ВАШ ХОД • ХОД ИГРОКА';
        } else {
          tb.className = 'arena-turn-banner enemy-turn';
          tb.textContent = 'ХОД СОПЕРНИКА';
        }
      }
      const logEl = document.getElementById('bActionLog');
      if (logEl) logEl.textContent = b.actionText;

      // Potion buttons: preserve image nodes and update only counters/availability.
      const potBar = document.getElementById('bPotionBar');
      const targetAlly = b.mySquad[b.selectedAllyIdx];
      const hasDead = b.mySquad.some(f => f.dead);
      if (potBar) {
        if (potBar.children.length !== ITEM_KEYS.length) {
          potBar.innerHTML = ITEM_KEYS.map(k => {
            const it = ITEMS_DB[k];
            return `
              <button class="arena-pot-btn" data-potion="${k}" style="--p-col:${it.color};" onclick="useBattlePotion('${k}')" title="${it.name}">
                ${renderPotionIconImg(k, 18)}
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
          const counter = btn.querySelector('.arena-pot-cnt');
          if (counter) counter.textContent = `x${inv}`;
        });
      }
    }

    function spawnArenaFloat(slotId, text, color) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const el = document.createElement('div');
      el.className = 'arena-dmg-float';
      el.style.color = color;
      el.innerHTML = text;
      slot.appendChild(el);
      setTimeout(() => el.remove(), 860);
    }

    function useBattlePotion(key) {
      if (!battle || battle.finished) return;
      const it = ITEMS_DB[key];
      if ((state.items[key] || 0) <= 0 || battle.usedItems[key] >= it.limit) return;

      if (key === 'revive') {
        const deadIdx = battle.mySquad.findIndex(f => f.dead);
        if (deadIdx === -1) return;
        const deadF = battle.mySquad[deadIdx];
        deadF.dead = false;
        deadF.hp = Math.round(deadF.maxHp * 0.65);
        deadF.ult = 35;
        battle.selectedAllyIdx = deadIdx;
        battle.actionText = `${deadF.name} возвращается в бой!`;
        spawnArenaFloat(`bMySlot_${deadIdx}`, 'ВОСКРЕШЕНИЕ!', '#e879f9');
      } else {
        const idx = battle.selectedAllyIdx;
        const myF = battle.mySquad[idx];
        if (!myF || myF.dead) return;
        if (key === 'heal') {
          const amt = Math.round(myF.maxHp * 0.42);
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

      state.items[key] -= 1;
      battle.usedItems[key] += 1;
      SoundFX.heal(); haptic('medium');
      saveState(); updateBattleUI();
    }

    function scheduleNextTurn(delayMs) {
      clearTimeout(battleTimer);
      if (!battle || battle.finished || battlePaused) return;
      battleTimer = setTimeout(() => {
        if (!battle || battle.finished || battlePaused) return;
        if (battle.turn === 'my' && !battleAuto) {
          battle.waitingManual = true;
          const actorIdx = getNextAliveIdx(battle.mySquad, battle.myActorCursor);
          if (actorIdx !== -1) {
            battle.selectedAllyIdx = actorIdx;
            battle.actionText = `${battle.mySquad[actorIdx].name} готова! Тапни по врагу.`;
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
      }

      const atkCardEl = document.getElementById(isMyTurn ? `bMyCard_${atkIdx}` : `bEnCard_${atkIdx}`);
      const defCardEl = document.getElementById(isMyTurn ? `bEnCard_${defIdx}` : `bMyCard_${defIdx}`);
      const defSlotId = isMyTurn ? `bEnSlot_${defIdx}` : `bMySlot_${defIdx}`;

      if (atkCardEl) atkCardEl.classList.add(isMyTurn ? 'lunge-up' : 'lunge-down');

      setTimeout(() => {
        if (battle!==b || b.finished) return;
        if (atkCardEl) atkCardEl.classList.remove('lunge-up', 'lunge-down');

        if (defF.shield) {
          defF.shield = false;
          SoundFX.click();
          b.actionText = `${defF.name} полностью блокирует удар щитом!`;
          spawnArenaFloat(defSlotId, 'БЛОК!', '#38bdf8');
          advanceBattleTurn();
          return;
        }

        const isUlt = atkF.ult >= 100;
        const elMult = getElementMult(atkF.element, defF.element);
        const critChance = 0.17 + (atkF.furyHits > 0 ? 0.40 : 0);
        const isCrit = Math.random() < critChance;
        let dmg = atkF.atk * (0.90 + Math.random() * 0.20) * elMult;
        if (atkF.furyHits > 0) { dmg *= 1.35; atkF.furyHits -= 1; }
        if (isUlt) {
          dmg *= 1.75;
          atkF.ult = 0;
          SoundFX.ult();
          b.actionText = `${atkF.name} применяет ульту по ${defF.name}!`;
        } else {
          atkF.ult = Math.min(100, atkF.ult + 34);
          SoundFX.hit();
          b.actionText = `${atkF.name} атакует ${defF.name}${elMult > 1 ? ' (Стихия +25%)' : ''}!`;
        }
        if (isCrit) dmg *= 1.45;
        dmg = Math.max(12, Math.round(dmg));

        defF.hp = Math.max(0, defF.hp - dmg);
        defF.ult = Math.min(100, defF.ult + 22);

        if (defCardEl) {
          defCardEl.classList.add('hit-flash');
          setTimeout(() => defCardEl.classList.remove('hit-flash'), 180);
        }
        const stage = document.getElementById('bStageEl');
        if ((isUlt || isCrit) && stage) {
          stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
          haptic('medium');
        }

        let tag = `-${formatNum(dmg)}`;
        let col = '#ffffff';
        if (isUlt && isCrit) { tag = `-${formatNum(dmg)}<br><span style="font-size:11px;color:#fde047;">УЛЬТА +CRIT!</span>`; col = '#fb7185'; }
        else if (isUlt) { tag = `-${formatNum(dmg)}<br><span style="font-size:11px;">УЛЬТА!</span>`; col = '#fde047'; }
        else if (isCrit) { tag = `-${formatNum(dmg)}<br><span style="font-size:11px;color:#fde047;">+CRIT!</span>`; col = '#fb7185'; }
        else if (elMult > 1) { tag = `-${formatNum(dmg)}<br><span style="font-size:10px;">+25%</span>`; col = ELEMENTS[atkF.element].color; }

        spawnArenaFloat(defSlotId, tag, col);

        if (defF.hp <= 0) {
          defF.dead = true;
          b.actionText = `${defF.name} повержена!`;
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

    function finishBattle() {
      if (!battle || battle.finished) return;
      battle.finished = true;
      clearTimeout(battleTimer);
      clearInterval(battleClockInt);

      const isWin = battle.enemySquad.every(f => f.dead);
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
            leagueBonus = `<div style="color:var(--gold-bright);font-size:12px;font-weight:800;margin-top:4px;">НОВАЯ ЛИГА: ${newLg.name}! Награда зачислена!</div>`;
          }
          SoundFX.win(); haptic('success');
          summaryHtml = `
            ${ornCornersHTML()}
            <div style="font-size:20px;font-weight:900;color:#34d399;text-shadow:0 0 14px rgba(52,211,153,0.5);">ПОБЕДА НА АРЕНЕ!</div>
            <div style="font-size:12.5px;color:#fbe08b;font-weight:800;">+${oldLg.winCup} кубков • +${formatNum(cfg.opp.rewardCoins)} монет • +${cfg.opp.rewardXp} XP</div>
            ${leagueBonus}
            <button class="btn btn-primary" style="width:100%;margin-top:4px;" onclick="closeBattleModal()">Продолжить</button>`;
          currentArenaOpps = PvPAdapter.getOpponents(getSquadPower(), getLeagueByTrophies());
        } else {
          state.arena.losses += 1;
          state.arena.trophies = Math.max(0, state.arena.trophies - oldLg.loseCup);
          addXP(12);
          SoundFX.lose(); haptic('error');
          summaryHtml = `
            ${ornCornersHTML()}
            <div style="font-size:20px;font-weight:900;color:#fb7185;">ПОРАЖЕНИЕ</div>
            <div style="font-size:12px;color:#cbd5e1;">-${oldLg.loseCup} кубков • +12 XP. Попробуй сменить отряд или прожать зелья!</div>
            <button class="btn btn-primary" style="width:100%;margin-top:4px;" onclick="closeBattleModal()">Продолжить</button>`;
        }
      } else {
        const td = cfg.td;
        if (isWin) {
          state.tower.maxFloor = Math.max(state.tower.maxFloor, td.floor);
          state.tower.floor = td.floor + 1;
          state.coins += td.rewardCoins;
          addXP(td.rewardXp);
          if (td.rewardPack) state.packInventory[td.rewardPack] = (state.packInventory[td.rewardPack] || 0) + 1;
          if (td.rewardItem) state.items[td.rewardItem] = (state.items[td.rewardItem] || 0) + 1;
          SoundFX.win(); haptic('success');
          summaryHtml = `
            ${ornCornersHTML()}
            <div style="font-size:20px;font-weight:900;color:#34d399;">ЭТАЖ ${td.floor} ПРОЙДЕН!</div>
            <div style="font-size:12.5px;color:#fbe08b;font-weight:800;">+${formatNum(td.rewardCoins)} монет • +${formatNum(td.rewardXp)} XP${td.rewardPack ? ` • Пак ${td.rewardPack}` : ''}${td.rewardItem ? ` • ${ITEMS_DB[td.rewardItem].name}` : ''}</div>
            <button class="btn btn-primary" style="width:100%;margin-top:4px;" onclick="closeBattleModal()">Продолжить</button>`;
        } else {
          if (!battle.surrendered) addXP(15);
          SoundFX.lose(); haptic('error');
          summaryHtml = `
            ${ornCornersHTML()}
            <div style="font-size:20px;font-weight:900;color:#fb7185;">ЭТАЖ ${td.floor} НЕ ПРОЙДЕН</div>
            <div style="font-size:12px;color:#cbd5e1;">${battle.surrendered ? 'Без награды.' : '+15 XP.'} Подбери стихии против врагов или возьми зелья!</div>
            <button class="btn btn-primary" style="width:100%;margin-top:4px;" onclick="closeBattleModal()">Продолжить</button>`;
        }
      }

      const endP = document.getElementById('bEndPanel');
      const endOv = document.getElementById('bEndOverlay');
      if (endP) endP.innerHTML = summaryHtml;
      if (endOv) endOv.classList.add('show');
      saveState();
    }

    function closeBattleModal() {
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
      const chosenSquad = (state.squadOrder || [])
        .filter(id => (state.owned[id] || 0) > 0)
        .slice(0, 3)
        .map(id => CARDS_DB.find(c => c.id === id))
        .filter(Boolean);
      if (!chosenSquad.length) { showToast('Выбери хотя бы 1 героиню!'); return; }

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
          id: c.id, card: c, name: c.name, element: c.element, rank: c.rank,
          power: pow, maxHp: Math.round(pow * 4.4), hp: Math.round(pow * 4.4),
          atk: Math.round(pow * 0.72), ult: 0, dead: false, shield: false, furyHits: 0
        };
      });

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
        actionText: 'Бой начался! Выбери зелье или смотри сражение.',
        usedItems: { heal: 0, shield: 0, fury: 0, ult: 0, revive: 0 },
        enemyPots: { heal: cfg.mode === 'arena' ? 1 : 0, shield: 0, fury: cfg.mode === 'arena' ? 1 : 0 },
        finished: false
      };

      renderBattleModalShell();
      document.getElementById('battleModal').classList.add('open');
      startBattleClock();
      scheduleNextTurn(700);
    }
