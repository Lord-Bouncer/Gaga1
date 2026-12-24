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
          tb.lastElementChild.textContent = b.waitingManual?'Коснись врага':'Раунд '+b.round;
        } else {
          tb.className = 'arena-turn-banner enemy-turn';
          tb.lastElementChild.textContent = 'Ход соперника';
        }
      }
      const logEl = document.getElementById('bActionLog');
      if (logEl) logEl.innerHTML = `<span class="bt-log-label">${b.actionSide === 'ally' ? 'Вы' : b.actionSide === 'enemy' ? 'Враг' : ''}</span><span class="bt-log-text">${b.actionText}</span>`;

      const bar=byId('bPotionBar')
 if(bar)bar.textContent=b.cfg.practice?'Тренировка · без наград':'Раунд '+b.round+' / 12 · одновременный ход'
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
            battle.actionText = battle.cfg.mode==='tower' ? `${battle.mySquad[actorIdx].name} · продолжить раунд` : `${battle.mySquad[actorIdx].name} · продолжить раунд`;
          }
          updateBattleUI();
          return;
        }
        executeBattleTurn(null);
      }, Math.round(delayMs / state.battleSpeed));
    }

    function executeBattleTurn(){
 const b=battle
 if(!b||b.finished||battlePaused)return
 const hits=runRound03(b,()=>b.rolls[b.cursor++]??.5)
 const A=alive03(b.mySquad),B=alive03(b.enemySquad)
 for(const [team,key] of [[b.mySquad,'bMySlot_'],[b.enemySquad,'bEnSlot_']]){
  team.forEach((f,i)=>{
   const hit=hits.find(x=>x.d===f)
   if(hit){spawnElementImpact(key+i,hit.a.element,hit.crit);spawnArenaFloat(key+i,'−'+f.loss,hit.crit?'#ffd66c':'#fff')}
   if(!f.hp&&!f.fell)f.fell=b.round
  })
 }
 const incoming=hits.filter(h=>b.mySquad.includes(h.d)).reduce((n,h)=>n+h.amount,0),out=hits.filter(h=>b.enemySquad.includes(h.d)).reduce((n,h)=>n+h.amount,0)
 b.actionText='Урон '+out+' · Входящий '+incoming
 if(b.cfg.td?.isBoss&&b.round%3===2)b.actionText='Далее · волна по всей группе'
 if(b.cfg.td?.isBoss&&b.round===3)b.actionText='Далее · щит босса'
 Steel.play(hits.some(h=>h.crit)?'crit':'hit')
 updateBattleUI()
 if(!A.length||!B.length||b.round>=12||b.cfg.previewRounds===b.round)return finishBattle()
 b.round++
 scheduleNextTurn(1180)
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

    function finishBattle(){
 const b=battle
 if(!b||b.finished)return
 b.finished=true
 clearTimeout(battleTimer);clearInterval(battleClockInt)
 const cfg=b.cfg,tower=cfg.mode==='tower',td=cfg.td
 const score=g=>g.reduce((n,x)=>n+frac03(x),0)
 const diff=score(b.mySquad)-score(b.enemySquad)
 const draw=!tower&&!b.surrendered&&Math.abs(diff)<1e-8
 const win=!b.surrendered&&!draw&&(tower?!alive03(b.enemySquad).length&&alive03(b.mySquad).length>0:diff>0)
 const log=b.mySquad.map(f=>f.name+' · '+Math.round(f.damage)+(f.fell?' (пал в '+f.fell+' р.)':'')).join(' / ')
 const prizes=[]
 let note=b.surrendered?'Вы вышли из боя':log
 const rehearsal=cfg.practice
 if(!rehearsal){
 const ok=atomic03(()=>{
  cycle()
  if(!(tower&&progress().practice))logCombat03(b,b.surrendered?'Выход':win?'Победа':draw?'Ничья':'Поражение')
  if(!tower){
   const a=state.arena
   if(!progress().pending)return false
   delete progress().pending
   let delta=win?cfg.opp.win:draw?0:-Math.min(a.trophies,cfg.opp.lose)
   a.trophies+=delta
   a.peakTrophies=Math.max(a.trophies,a.peakTrophies)
   progress().seasonBest=Math.max(progress().seasonBest||0,a.trophies)
   if(!draw)a[win?'wins':'losses']++
   prizes.push((delta>0?'+':'')+delta+' куб.')
   if(!b.surrendered)prizes.push(activity('arena'))
   currentArenaOpps=[]
  }else if(!coastReady(td))return false
  else{
   const r=state.tower.coast
   if(win){
    if(!progress().practice&&!r?.activity?.[td.route?.k]){
     prizes.push(activity('tower'))
     if(r)(r.activity??=[])[td.route.k]=true
    }
    if(td.route?.k<9)prizes.push(coastWin(td,b.mySquad))
    else{
     const result=completeTowerFloor(td)
     prizes.push(result.lootArm)
    }
   }else if(r&&!b.surrendered){
    r.fails=(r.fails||0)+1
    if(r.fails>=2&&!r.help)note+=' · В разделе «Путь» доступен привал.'
   }
  }
 })
 if(!ok){prizes.length=0;note='Состояние не сохранено. Перезагрузите игру.'}
 }
 Steel.play(win?'win':'lose')
 let more=''
 if(b.trace?.length)more='<button class="path03" onclick="roundReport03(battle.trace)">По раундам</button>'
 if(!b.surrendered&&!win){note+=lesson03(b);more+='<button class="path03" onclick="retryLesson()">Повтор с заменой · без наград</button>'}
 byId('bEndPanel').innerHTML=battleResultHTML(win,rehearsal?'Тренировка':tower?'Башня · '+td.floor:'Арена',draw?'Ничья':win?'Победа':b.surrendered?'Выход':cfg.previewRounds?'Разбор':'Поражение',prizes,note,more)
 focusBattlePanel(byId('bEndOverlay'),true)
}
function lesson03(b){
 const fallen=b.mySquad.filter(f=>f.fell).sort((a,b)=>a.fell-b.fell)[0]||b.mySquad.at(-1)
 const threat=b.enemySquad.slice().sort((a,b)=>b.damage-a.damage)[0]
 const score=c=>getCardPower(c)*getElementMult(c.element,threat.element)/getElementMult(threat.element,c.element)
 const alt=kitOwn().filter(c=>!b.mySquad.some(x=>x.id===c.id)).sort((a,b)=>score(b)-score(a))[0]
 const tip=b.cfg.td?.isBoss?' · Волна каждые 3 раунда, щит в 4-м.':''
 const cause=fallen.fell?' · '+fallen.name+' выбыл в раунде '+fallen.fell:''
 if(!alt)return cause+tip+' · Попробуй переставить героев.'
 b.swap={from:fallen.id,to:alt.id}
 return cause+tip+' · Проверь замену '+fallen.name+' → '+alt.name+' против '+threat.name+' с теми же бросками.'
}
function retryLesson(){
 const ids=battle.mySquad.map(f=>f.id===battle.swap?.from?battle.swap.to:f.id)
 if(!battle.swap&&ids.length>1)ids.unshift(ids.pop())
 const cfg={...battle.cfg,trialIds:ids,practice:true,rolls:battle.rolls}
 closeBattleModal();pendingBattleConfig=cfg;launchEliminationBattle()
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
    function resumeArena(){
 const pending=progress().pending
 if(pending){
  pendingBattleConfig=pending.cfg
  launchEliminationBattle(true)
 }
}
function launchEliminationBattle(resume=false){
 if(isBusy||!pendingBattleConfig)return
 cycle()
 const cfg=pendingBattleConfig
 const tower=cfg.mode==='tower'
 if(tower&&!cfg.practice&&!coastReady(cfg.td))return showToast('Обнови маршрут')
 const team=(resume?progress().pending.ids:cfg.trialIds||state.squadOrder).map(heroBy).filter(c=>c&&state.owned[c.id])
 if(!team.length||team.length>3||new Set(team).size!==team.length)return showToast('Выбери отряд')
 if(!cfg.rolls){
  const route=cfg.td?.route
  cfg.rolls=Array.from({length:72},(_,i)=>route&&!cfg.practice?seedRoll(route.seed+cfg.td.floor*100000,route.k*100+i):Math.random())
 }
 if(!tower&&!cfg.practice&&!resume){
  if(progress().pending||state.arena.energy<=0||cfg.opp.matchedPower!==arenaRating())return showToast('Обнови список Арены')
  if(!atomic03(()=>{state.arena.energy--;progress().pending={cfg,ids:team.map(c=>c.id)}}))return
 }
 const mySquad=team.map(c=>fighter03(c,cfg.mentor?.[c.id]||getCardLevel(c.id))),enemySquad=cfg.enemySquad.map(enemy03)
 setupTeam03(mySquad,progress().tactic);if(!tower)setupTeam03(enemySquad)
 if(tower&&!cfg.previewRounds)ascentStart(cfg,mySquad)
 hideModal('prepModal')
 Steel.play('block',0,.82)
 battleAuto=true;battlePaused=false;isBusy=true
 battle={trace:[],cfg,mySquad,enemySquad,turn:'my',round:1,myActorCursor:0,enActorCursor:0,turnCount:0,selectedAllyIdx:0,waitingManual:false,elapsedSec:0,actionText:'Бой начался',actionSide:null,usedItems:{},enemyPots:{},rolls:cfg.rolls,cursor:0,buff:cfg.buff||0,finished:false}
 renderBattleModalShell()
 byId('battleModal').classList.add('open')
 startBattleClock();scheduleNextTurn(800)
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

