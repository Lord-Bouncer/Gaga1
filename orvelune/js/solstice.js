// Arena presentation only. The existing matchmaker, payout transaction and
// simultaneous round engine remain the sole sources of truth.
let eclipsePick = 0
const eclipseTone = (id) =>
  ['bronze', 'silver', 'gold', 'platinum', 'diamond', 'astral'][
    id < 3 ? 0 : id < 6 ? 1 : id < 9 ? 2 : id < 11 ? 3 : id < 13 ? 4 : 5
  ]
function renderArenaSub(box) {
  const lg = getLeagueByTrophies(),
    next = getNextLeague(),
    a = state.arena
  const pct = next ? Math.max(0, Math.min(100, ((a.trophies - lg.min) * 100) / (next.min - lg.min))) : 100
  if (
    !currentArenaOpps.length ||
    currentArenaOpps[0].matchedPower !== arenaRating() ||
    currentArenaOpps[0].matchedTrophies !== a.trophies
  )
    currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), lg)
  getTopSquad()
  eclipsePick = Math.min(eclipsePick, currentArenaOpps.length - 1)
  const safe = currentArenaOpps.every((o) => !o.lose)
  box.innerHTML = `<section class="ecHall ${lowMotion() || state.settings.calm ? 'ecQuiet' : ''}" data-metal="${eclipseTone(lg.id)}">
 <header class="ecHero">
 <button class="ecMedal" onclick="switchBattleTab('ranks')" aria-label="${lg.name} · Все ранги">
 ${renderRankBadgeImg(lg.id, 100, lg.color)}
 <strong>${lg.name}</strong><span>${ico('trophy', 15, '#ffc460')} ${a.trophies}${next ? ' / ' + next.min : ''}</span>
 <i><b style="width:${pct}%"></b></i>
 <small>${safe ? ico('shield', 13) + ' Кубки защищены' : next ? 'До следующей лиги ' + (next.min - a.trophies) : 'Высшая лига'}</small>
 </button>
 <button class="ecEnergy" onclick="eclipseRules()">${ico('energy', 19, '#ffcb49')}<b id="meter">${a.energy}/${a.maxEnergy}</b></button>
 </header>
 <div class="ecTitle"><strong>Соперники <small>· боты</small></strong><button onclick="journey('train')">${ico('swords', 16)} Тренировка</button></div>
 <div class="ecList">${currentArenaOpps
   .map(
     (o, i) => `<article class="ecTicket" data-picked="${i === eclipsePick}">
 <button class="ecSelect" aria-pressed="${i === eclipsePick}" aria-label="Выбрать бота ${o.name}, ${o.guild}, ${getLeagueByTrophies(o.trophies).name}, ${o.trophies} кубков, сила ${o.totalPow}, за победу ${o.win} кубков" onclick="eclipseSelect(${i})">
 ${rivalPortrait(o)}
 <span class="rvIdentity"><b>${o.name}</b><em>${o.guild}</em><small>${getLeagueByTrophies(o.trophies).name} ${ico('trophy', 11, '#ffd880')} ${o.trophies}</small></span>
 <span class="rvStats"><b>${ico('swords', 14, '#ffb197')}${formatCompact(o.totalPow)}</b><em>${ico('trophy', 13, '#ffcf68')}+${o.win}</em>${o.lose ? '<small>−' + o.lose + '</small>' : ''}</span></button>
 <button class="ecFaces" aria-label="Разведка · ${o.name} · ${arenaStyle(o.squad)[0]}" onclick="eclipseSelect(${i});scoutArena03(currentArenaOpps[${i}])">${o.squad.map((u) => renderEnemyUnitCard(u)).join('')}</button>
 </article>`,
   )
   .join('')}</div>
 <div class="ecFoot"><div class="rvStrip"><button id="rvRead" onclick="scoutArena03(currentArenaOpps[eclipsePick])"></button><button class="ecPay" onclick="eclipseRules()" aria-label="Все награды и восстановление энергии"><span id="arenaNotice" role="status"></span><span id="ecIncome"></span></button></div>
 <button class="ecGold" id="ecReady" onclick="openBattlePrep('arena',eclipsePick)">Подготовка</button></div></section>`
  eclipseAvailability(getUniqueCount() > 0)
}
function eclipseAvailability(hasSquad) {
  const ready = byId('ecReady')
  if (!ready || !currentArenaOpps[eclipsePick]) return
  const empty = state.arena.energy <= 0
  ready.disabled = empty || !hasSquad
  byId('arenaNotice').textContent = !hasSquad
    ? 'Нужна карта в коллекции'
    : empty
      ? 'Энергия восстановится в ' + arenaRecovery()
      : ''
  const income = byId('ecIncome'),
    limited = progress().day.fights >= 6
  const stamp = [empty, hasSquad, limited, eclipsePick].join('/')
  if (income.dataset.stamp === stamp) return
  income.dataset.stamp = stamp
  const o = currentArenaOpps[eclipsePick]
  byId('rvRead').textContent = 'Тактика · ' + arenaStyle(o.squad)[0] + ' ›'
  income.innerHTML = ready.disabled
    ? ''
    : limited
      ? 'Дневные выплаты получены'
      : ico('coin', 18) + ' +' + o.rewardCoins + ' ' + ico('xp', 17) + ' +' + o.rewardXp + ' XP'
}
function eclipseSelect(i) {
  eclipsePick = i
  document.querySelectorAll('.ecTicket').forEach((el, k) => {
    el.dataset.picked = String(i === k)
    el.querySelector('.ecSelect').setAttribute('aria-pressed', String(i === k))
  })
  eclipseAvailability(getUniqueCount() > 0)
  haptic('light')
}
function eclipseRules() {
  kgSheet(
    'Правила Арены',
    `<article>Подготовка бесплатна. Бой стоит 1 энергию. Восстановление до ${state.arena.maxEnergy} ежедневно в ${arenaRecovery()}.</article>
 <article>Выплаты за бои сегодня · ${progress().day.fights}/6. Арена и Башня делят лимит. За обычный бой до лимита — 300 монет, 10 XP, 4 опыта тренировки, 1 знак и 2 осколка. При сдаче выплаты нет.</article>
 <article>Соперники — боты. Нажми на ник, чтобы выбрать соперника. Нажми на карты для разведки. Кубки рядом с лигой — рейтинг бота, а числа со знаком справа — изменение твоего рейтинга. Удары одновременные. Если после 12 раундов обе стороны в строю, побеждает отряд с большей суммой долей оставшегося здоровья.</article>`,
  )
}
function eclipsePrep(panel, cfg, team) {
  panel.querySelector('.bt-kicker').textContent = 'Арена · бот'
  const tip = team
    .map((c) => {
      const target = cfg.enemySquad.at(c.combatRole === 2 ? -1 : 0).card
      return { c, target, m: getElementMult(c.element, target.element) }
    })
    .sort((a, b) => Math.abs(b.m - 1) - Math.abs(a.m - 1))[0]
  const hints = panel.querySelector('.bt-affinity')
  const boost = tip ? Math.round((tip.m - 1) * 100) : 0
  hints.innerHTML =
    (tip
      ? `${tip.c.name} → ${tip.target.name} ${boost ? (boost > 0 ? '+' : '') + boost + '%' : ''} · `
      : '') + 'Тактика ›'
  panel.querySelector('.btn-challenge').textContent = team.length ? 'В бой · 1 энергия' : 'Выбери карту'
  panel
    .querySelector('.bt-prep-enemy')
    .insertAdjacentHTML(
      'beforebegin',
      `<button class="ecScout" onclick="eclipseScout()">${cfg.opp.guild} · ${arenaStyle(cfg.opp.squad)[0]} · Разведка ›</button>`,
    )
}
function rivalPortrait(opp) {
  const c = heroBy(opp.avatarId) || opp.squad[0].card
  return `<span class="rvAvatar"><img src="${cardImage(c, false)}" alt="" style="${faceStyle(c)}"></span>`
}
function eclipseProfile(opp) {
  const [style, hint] = arenaStyle(opp.squad)
  const lg = getLeagueByTrophies(opp.trophies)
  const team = opp.squad
    .map(
      ({ card: c, lvl, parts, power }, i) => `<article class="rvUnit">
 ${renderEnemyUnitCard(opp.squad[i])}
 <div><b>${c.name} · ${roleNames[c.combatRole]}</b>
 <small>${ELEMENTS[c.element].name} · Ур. ${lvl} · ${ico('swords', 12)} ${power}</small>
 <p>${talentText[c.talentId]}</p>
 ${parts.length ? '<details><summary>Экипировка</summary>' + parts.map(([x, s]) => x.name + ' ' + s + '★').join('<br>') + '</details>' : ''}</div></article>`,
    )
    .join('')
  kgSheet(
    'Разведка',
    `<div class="rvSheet">
 <div class="rvHead">${rivalPortrait(opp)}<div><b>${opp.name} <i>БОТ</i></b><small>Гильдия «${opp.guild}»</small><small>${lg.name}　${ico('trophy', 13, '#ffce70')} ${opp.trophies}　${ico('swords', 14, '#ffae8b')} ${opp.totalPow}</small></div>${renderRankBadgeImg(lg.id, 55)}</div>
 <section class="rvTactic"><b>Тактика · ${style}</b><p>${hint}</p></section>
 ${team}
 <div class="rvPrize">Победа +${opp.win}　·　${opp.lose ? 'Поражение −' + opp.lose : 'Кубки защищены'}</div>
 </div>`,
  )
}
function eclipseScout() {
  scoutArena03(pendingBattleConfig.opp)
}
function eclipseStage(b) {
  const parts = (side, team) =>
    `<div class="ecLine ec${side}" id="b${side}Row">${team
      .map(
        (f, i) => `<button id="b${side}Slot_${i}" class="ecUnit" onclick="eclipseInspect('${side}',${i})">
 ${renderFramedCard(f.card, { forceUnlocked: true, size: 'sm', customLvl: f.lvl })}
 <span class="ecHp"><i></i><b></b></span><span class="ecInfo"><span></span><span></span></span></button>`,
      )
      .join('')}</div>`
  const band = (name, team, side) =>
    `<div class="ecFlag ${side}">${safeText(name)} ${ico('swords', 16, '#ffe7a7')}${formatCompact(team.reduce((n, f) => n + f.power, 0))}</div>`
  const lg = b.cfg.enemyLeague?.id ?? getLeagueByTrophies().id
  return `<div class="ecField ${lowMotion() || state.settings.calm ? 'ecQuiet' : ''}" data-metal="${eclipseTone(lg)}">
 <header><b id="bTopRibbon"></b><button id="bPauseBtn" aria-label="Пауза" onclick="toggleBattlePause()">Ⅱ</button></header>
 ${band(b.cfg.enemyName.split(' · ')[0], b.enemySquad, 'red')}
 ${parts('En', b.enemySquad)}
 <div class="ecHeart"><div class="ecRing">${Array.from({ length: 12 }, (_, i) => `<i style="--step:${i * 30}deg"></i>`).join('')}</div>
 <span id="ecHint" role="status"></span>
 <button id="ecStep" onclick="eclipseStep()" hidden>Следующий раунд</button></div>
 ${parts('My', b.mySquad)}
 ${band(b.cfg.practice ? 'Тренировка' : 'Мой отряд', b.mySquad, 'blue')}
 <footer>
 <button id="bAutoBtn" aria-pressed="true" onclick="toggleBattleAuto()">⟳ Авто</button>
 <button id="bSpeedBtn" class="${state.battleSpeed === 2 ? 'is-on' : ''}" aria-label="Скорость боя" onclick="toggleBattleSpeed()">×${state.battleSpeed}</button>
 <button onclick="eclipseJournal()"><span aria-hidden="true">☷</span> Журнал</button></footer>
 <svg id="ecFx" aria-hidden="true"></svg></div>`
}
function eclipseStep() {
  if (!battle?.eclipse || battle.finished || battlePaused || battleAuto || !battle.waitingManual) return
  battle.waitingManual = false
  executeBattleTurn()
}
function eclipseInspect(side, i) {
  const b = battle
  if (!b?.eclipse || b.finished || battlePaused) return
  const slot = side + i
  b.eclipse.focus = b.eclipse.focus === slot ? null : slot
  eclipseUpdate(b)
}
function eclipseUpdate(b) {
  const e = b.eclipse,
    r = b.waitingManual ? b.round : Math.max(1, e.rounds.length)
  byId('bTopRibbon').textContent = 'Раунд ' + r + ' / 12'
  const field = document.querySelector('.ecField')
  field.style.setProperty('--stepAngle', (r - 1) * 30 + 'deg')
  field.classList.toggle('late', r > 9)
  field.querySelectorAll('.ecRing i').forEach((el, i) => el.classList.toggle('lit', i < r))
  let message = '',
    target = null
  const groups = [
    ['My', b.mySquad, b.enemySquad],
    ['En', b.enemySquad, b.mySquad],
  ]
  for (const [side, g, other] of groups)
    g.forEach((f, i) => {
      const el = byId('b' + side + 'Slot_' + i)
      const hp = f.hp + ' / ' + f.maxHp
      const charge = (e.rounds.length + (f.fx.time === 2 ? 1 : 0)) % 4
      el.disabled = f.dead
      el.classList.toggle('fallen', f.dead)
      el.classList.toggle('chosen', !f.dead && e.focus === side + i)
      el.classList.remove('aim')
      el.querySelector('.ecHp i').style.width = (100 * f.hp) / f.maxHp + '%'
      el.querySelector('.ecHp b').textContent = f.dead ? 'Выбыл' : hp
      const ward = el.querySelector('.ecInfo span')
      ward.innerHTML = f.dead
        ? ''
        : (f.weak ? '↓ ' : '') + (f.ward ? ico('shield', 10, '#98dfff') + f.ward : '')
      const gems = el.querySelector('.ecInfo > span:last-child')
      gems.textContent = f.dead ? '' : '◆'.repeat(charge) + '◇'.repeat(4 - charge)
      gems.classList.toggle('charged', charge === 3)
      el.setAttribute(
        'aria-label',
        f.name +
          ', ' +
          roleNames[f.k] +
          ', здоровье ' +
          hp +
          ', щит ' +
          f.ward +
          ', до ульты ' +
          (4 - charge),
      )
      if (!f.dead && e.focus === side + i) {
        const t = alive03(other).at(f.k === 2 ? -1 : 0)
        if (t) {
          target = byId('b' + (side === 'My' ? 'En' : 'My') + 'Slot_' + other.indexOf(t))
          const plus = Math.round((getElementMult(f.element, t.element) - 1) * 100)
          message = f.name + ' → ' + t.name + ' · ' + (plus > 0 ? '+' : '') + plus + '% · ' + roleNames[f.k]
        }
      }
    })
  target?.classList.add('aim')
  byId('ecHint').textContent = message
  byId('ecStep').hidden = !b.waitingManual || battleAuto || b.finished
}
function eclipseJournal() {
  const b = battle
  if (!b?.eclipse || battlePaused) return
  if (!b.finished) {
    battlePaused = true
    clearTimeout(battleTimer)
  }
  const rows = b.eclipse.rounds.map(
    (
      row,
      i,
    ) => `<details ${i === b.eclipse.rounds.length - 1 ? 'open' : ''}><summary>Раунд ${i + 1}</summary>${row.map((x) => `<p>${x.side === 'My' ? 'Вы' : 'Враг'} · ${x.name} · −${x.loss} HP · щит ${x.block} · +${x.gain} HP</p>`).join('')}
 <strong>Атаки до щитов</strong>${b.trace[i].map((x) => '<p>' + safeText(x) + '</p>').join('')}</details>`,
  )
  kgSheet(
    'Журнал боя',
    rows.reverse().join('') ||
      '<article>Первый обмен ещё не завершён. Коснись карты на поле, чтобы увидеть её цель.</article>',
  )
  if (b.finished) return
  box35.addEventListener(
    'close',
    () => {
      if (battle !== b || b.finished) return
      battlePaused = false
      if (!b.waitingManual) scheduleNextTurn(500)
    },
    { once: true },
  )
}
function eclipseResolve(b, hits) {
  const e = b.eclipse
  const row = [],
    slots = new Map()
  for (const [side, g] of [
    ['My', b.mySquad],
    ['En', b.enemySquad],
  ])
    g.forEach((f, i) => {
      slots.set(f, byId('b' + side + 'Slot_' + i))
      if (f.fell) return
      if (!f.hp) f.fell = b.round
      row.push({
        side,
        id: f.id,
        name: f.name,
        loss: f.lostNow,
        block: f.blockedNow,
        gain: Math.max(0, f.hp - f.from + f.lostNow),
      })
    })
  e.rounds.push(row)
  const terminal =
    !alive03(b.mySquad).length ||
    !alive03(b.enemySquad).length ||
    b.round >= 12 ||
    b.cfg.previewRounds === b.round
  if (!terminal) b.round++
  if (!battleAuto && !terminal) b.waitingManual = true
  eclipseUpdate(b)
  eclipseStrike(b, hits, slots)
  Steel.play(hits.some((h) => h.crit) ? 'crit' : 'hit')
  if (terminal) return finishBattle()
  if (!b.waitingManual) scheduleNextTurn(1180)
}
function eclipseStrike(b, hits, slots) {
  const fx = byId('ecFx'),
    field = fx.parentNode,
    quiet = field.classList.contains('ecQuiet')
  const base = fx.getBoundingClientRect()
  const pos = (el) => {
    const a = el.getBoundingClientRect()
    return [a.left - base.left + a.width / 2, a.top - base.top + a.height * 0.64]
  }
  const colors = { water: '#4acbff', fire: '#ff762e', nature: '#4bea92', dark: '#b97aff', light: '#ffdd78' }
  const heavy = hits.some((h) => h.details?.ult)
  const speed = state.battleSpeed
  fx.replaceChildren()
  field.querySelectorAll('.ecLoss,.ecSpell').forEach((el) => el.remove())
  field.style.setProperty('--tempo', 1 / speed)
  const impacts = new Map()
  for (const hit of hits) {
    const found = impacts.get(hit.d)
    if (!found || hit.amount > found.amount) impacts.set(hit.d, hit)
  }
  const events = [...impacts.values()]
  for (const { a, d, crit, details } of events) {
    const from = slots.get(a),
      to = slots.get(d),
      color = colors[a.element] || '#fff'
    if (!quiet && details?.ult) {
      const sigil = document.createElement('span')
      sigil.className = 'ecSpell'
      sigil.style.color = color
      sigil.textContent = '✦ Ульта'
      from.append(sigil)
      setTimeout(() => sigil.remove(), 650 / speed)
    }
    const pop = document.createElement('span')
    pop.className = 'ecLoss'
    pop.style.color = crit ? '#ffde87' : '#fff'
    pop.textContent = (d.lostNow ? '−' + d.lostNow : '') + (d.blockedNow ? ' 🛡' + d.blockedNow : '')
    to.append(pop)
    setTimeout(() => pop.remove(), Math.max(600, 1040 / speed))
    if (quiet || !base.width) continue
    const [x, y] = pos(from),
      [u, v] = pos(to),
      dir = y > v ? -1 : 1
    const bend = (x > base.width * 0.5 ? -1 : 1) * dir * Math.min(base.width * 0.15, 65)
    const sy = y + dir * from.clientHeight * 0.3,
      ty = v - dir * to.clientHeight * 0.24
    const shape = `M${x} ${sy} C${x + bend} ${sy + (ty - sy) * 0.38},${u - bend} ${sy + (ty - sy) * 0.6},${u} ${ty}`
    const pow = details?.ult ? 1.65 : 1
    // Echo the strongest incoming element per target, even on a combined hit.
    const magic =
      {
        water: [
          [-1, 0],
          [0.65, 0.03],
          [1, 0.06],
        ],
        fire: [
          [0.66, 0],
          [0.85, 0.04],
          [1.2, 0.06],
        ],
        light: [
          [0, 0],
          [0.18, 0.03],
          [-0.18, 0.06],
        ],
        nature: [
          [1, 0],
          [-0.8, 0.04],
        ],
        dark: [
          [-1, 0],
          [1, 0.07],
        ],
      }[a.element] || []
    for (const [scale, delay] of magic) {
      const ribbon = document.createElementNS(fx.namespaceURI, 'path')
      ribbon.setAttribute(
        'd',
        `M${x} ${sy} Q${x + bend * scale} ${sy + (ty - sy) * 0.25},${(x + u) / 2} ${(sy + ty) / 2} T${u} ${ty}`,
      )
      ribbon.setAttribute('stroke', delay ? color : '#fff8f1')
      ribbon.setAttribute('stroke-width', pow * (delay ? 2 : 1))
      ribbon.setAttribute('pathLength', 100)
      ribbon.setAttribute('fill', 'none')
      ribbon.style.animationDelay = delay / speed + 's'
      fx.append(ribbon)
    }
    for (const [width, ink, opacity] of [
      [11, color, 0.35],
      [5, color, 0.88],
      [1.8, '#fff', 1],
    ]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      for (const [k, val] of Object.entries({
        d: shape,
        fill: 'none',
        stroke: ink,
        'stroke-width': width * pow,
        opacity,
        pathLength: 100,
        'stroke-linecap': 'round',
      }))
        path.setAttribute(k, val)
      fx.append(path)
    }
    for (let j = 0; j < (crit || details?.ult ? 13 : 7); j++) {
      const shard = document.createElementNS(fx.namespaceURI, 'circle')
      shard.setAttribute('cx', u)
      shard.setAttribute('cy', ty)
      shard.setAttribute('r', (j % 3) + 1)
      shard.setAttribute('fill', j % 2 ? color : 'white')
      const r = pow * (18 + j * 2)
      shard.style.setProperty('--dx', Math.cos(j * 2.4) * r + 'px')
      shard.style.setProperty('--dy', Math.sin(j * 2.4) * r + 'px')
      fx.append(shard)
    }
    to.querySelector('.fcard').animate?.(
      [
        { filter: 'brightness(1.7)', transform: 'scale(.966)' },
        { filter: 'none', transform: 'none' },
      ],
      { duration: 280 / speed, delay: 260 / speed },
    )
  }
  if (!quiet) {
    field.style.setProperty('--flash', colors[events[0]?.a.element] || '#ffcb66')
    field
      .querySelector('.ecHeart')
      .animate?.(
        [
          { filter: 'brightness(1)' },
          { filter: heavy ? 'brightness(2.4)' : 'brightness(1.45)' },
          { filter: 'brightness(1)' },
        ],
        { duration: 760 / speed },
      )
  }
}
function eclipseResult(b, win) {
  const p = byId('bEndPanel'),
    lg = getLeagueByTrophies(),
    old = b.cfg.enemyLeague
  const promoted = win && !b.cfg.practice && old && lg.id > old.id
  const sorted = b.mySquad.slice().sort((a, b) => b.damage - a.damage)
  const stats = sorted
    .map((f, i) => {
      const rows = b.eclipse.rounds.flat().filter((x) => x.side === 'My' && x.id === f.id)
      const sum = (k) => rows.reduce((n, x) => n + x[k], 0)
      return `<div class="ecStat">${kitAvatar(f.card)}<span>${!i && f.damage > 0 ? '★ ' : ''}${f.name}<i style="--ratio:${(f.damage / Math.max(1, sorted[0].damage)) * 100}%"></i><small>Потеря HP ${sum('loss')} · Щит ${sum('block')} · +HP ${sum('gain')}</small></span><b>${Math.round(f.damage)}</b></div>`
    })
    .join('')
  p.querySelector('h3').insertAdjacentHTML(
    'afterend',
    `<div class="ecVerdict">${renderRankBadgeImg(lg.id, 48)}<div>${promoted ? 'Новая лига · ' : ''}${lg.name}<br>${state.arena.trophies} кубков</div></div>`,
  )
  p.querySelector('.bt-result-emblem')?.remove()
  p.querySelector('.bt-result-rewards').insertAdjacentHTML(
    'afterend',
    '<div class="ecScore"><strong>Урон отряда</strong>' + stats + '</div>',
  )
}
function eclipseCleanup() {
  byId('ecFx')?.replaceChildren()
}
