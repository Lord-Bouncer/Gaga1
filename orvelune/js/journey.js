const costumes03 = [
  ['Лунный фон', 60],
  ['Рамка зари', 150],
  ['Фон затмения', 15000],
  ['Астральная рамка', 50000],
]
function style03() {
  const q = progress(),
    el = document.documentElement
  el.dataset.jframe = q.frame ?? ''
  el.dataset.jbg = q.bg ?? ''
  el.style.setProperty(
    '--season-frame',
    q.seasonBadges.length ? getLeagueByTrophies(q.seasonBadges.at(-1)).color : 'transparent',
  )
  el.style.setProperty('--codex-hue', ((Math.max(0, Math.floor(q.points / 50) - 2) * 53) % 360) + 'deg')
}
function buyStyle03(i) {
  const q = progress(),
    [name, price] = costumes03[i],
    key = i % 2 ? 'frame' : 'bg',
    wallet = i < 2 ? q : state,
    k = i < 2 ? 'pages' : 'coins'
  if (!q.outfits.includes(i) && wallet[k] < price) return
  atomic03(() => {
    if (!q.outfits.includes(i)) {
      q.outfits.push(i)
      wallet[k] -= price
    }
    q[key] = q[key] === i ? null : i
  })
  style03()
  journey('album')
}
function change03(fn, tab, id) {
  if (progress().day.id !== utcDay()) {
    cycle()
    journey(tab, id)
    return
  }
  atomic03(fn)
  renderActiveView()
  journey(tab, id)
}
function tactics03(ids) {
  const rows = [
    'Перестроение · щит 6% раненому в раунде 3',
    'Звёздный дозор · Фрея + Ида, щит 7% Фрее во 2-м',
    'Общее знамя · щит 3% своей фракции',
    'Совместный залп · Мио + Руна, урон +5% во 2-м',
  ]
  const active = [
    ids.length === 3,
    ['f1', 'f2'].every((id) => ids.includes(id)),
    ids.some(
      (id) =>
        heroBy(id).factionId && ids.some((x) => x !== id && heroBy(x).factionId === heroBy(id).factionId),
    ),
    ['f3', 'f4'].every((id) => ids.includes(id)),
  ]
  return (
    '<h3>Тактика</h3>' +
    rows
      .map(
        (n, i) =>
          '<label class="tactic03"><input name="plan03" type="radio" ' +
          (progress().tactic === i ? 'checked ' : '') +
          (active[i] ? '' : 'disabled ') +
          'onchange="atomic03(()=>{progress().tactic=' +
          i +
          '})"> ' +
          n +
          (!active[i] ? ' · недоступно' : '') +
          '</label>',
      )
      .join('')
  )
}
function showPlan03() {
  const cfg = pendingBattleConfig,
    ids = state.squadOrder
  const lines = ids.map((id) => {
    const c = heroBy(id),
      t = cfg.enemySquad.at(c.combatRole === 2 ? -1 : 0),
      e = t.card || t
    return `<p>${c.name} · ${roleNames[c.combatRole]} → ${e.name || ELEMENTS[e.element].name} ×${getElementMult(c.element, e.element).toFixed(2)}<br>${talentText[c.talentId]}</p>`
  })
  const n = new Set(ids.map((id) => heroBy(id).element)).size
  const td = cfg.td,
    info = td
      ? '<p>' +
        (td.isBoss ? 'Волна 3 / 6 / 9 / 12 · щит в 4-м' : 'Усиленный удар 4 / 8 / 12') +
        ' · Щит отряда ' +
        (state.tower.coast?.ward || 0) +
        '%</p>'
      : ''
  kgSheet(
    'Первый обмен',
    info +
      lines.join('') +
      '<p>' +
      (ids.length < 3
        ? 'Для резонанса нужны три героя'
        : ['', 'Урон +6% всем', 'Урон +5% паре', 'Стартовый щит 6% всем'][n]) +
      '</p>' +
      tactics03(ids),
  )
}
function theme03() {
  const rows = [
    ...Object.entries(ELEMENTS).map(([v, e]) => ['element|' + v, e.name]),
    ...roleNames.map((x, i) => ['combatRole|' + i, x]),
    ...new Set(CARDS_DB.map((c) => c.raceId).filter(Boolean)),
  ].map((x) => (typeof x === 'string' ? ['race|' + x, x] : x))
  return rows[progress().week.id % rows.length]
}
function want03(id, action) {
  const c = heroBy(id)
  if (!c || state.owned[id]) return
  change03(
    () => {
      const q = progress(),
        rank = c.rank
      if (action === 'wish') {
        const list = (q.wish[rank] ??= [])
        if (list.includes(id)) list.splice(list.indexOf(id), 1)
        else if (list.length < 3) list.push(id)
      } else if (shardCost[rank]) {
        q.target = q.target === id ? null : id
        deliverVoucher()
      } else q.focus[rank] = q.focus[rank] === id ? null : id
    },
    'wish',
    id,
  )
}
function wishes03(id) {
  const q = progress(),
    p = PACKS.find((x) => x.id === state.selectedPackId) || PACKS[0],
    pool = CARDS_DB.filter((c) => !state.owned[c.id]),
    c = pool.find((c) => c.id === id) || pool[0],
    r = c?.rank
  const [theme, label] = theme03(),
    weights = actualWeights(p)
  const total = Object.values(weights).reduce((a, b) => a + b, 0)
  const odds = Object.entries(weights)
    .map(
      ([rank, v]) =>
        `<details><summary>${rank} · ${(v * 100) / total}%</summary>${pullGroup(p, rank)
          .map(
            ({ card, chance }) =>
              card.name +
              ' · ' +
              (100 * chance).toFixed(2) +
              '% / ' +
              ((chance * v * 100) / total).toFixed(3) +
              '%',
          )
          .join('<br>')}</details>`,
    )
    .join('')
  return `<p>До гарантии UR · ${12 - q.ur} паков S–UR. SP · ${20 - state.rift.misses} паков Разлома. За каждый бой +2, за рейд +6. Осколки SP · ${state.rift.shards}/100.</p>
 <label><input type="checkbox" ${q.theme ? 'checked' : ''} onchange="change03(()=>{progress().theme=this.checked?theme03()[0]:null},'wish')"> Тема S · ${label} до понедельника</label>
 <p>Фокус · UR ${heroBy(q.focus.UR)?.name || '—'} / SP ${heroBy(q.focus.SP)?.name || '—'}<br>Личная цель · ${heroBy(q.target)?.name || '—'} · свободно ${q.vouchers.length} × 25</p>
 ${
   c
     ? `<select aria-label="Недостающий герой" onchange="journey('wish',this.value)">${kgOptions(
         pool.map((x) => [x.id, x.rank + ' · ' + x.name]),
         c.id,
       )}</select>
 <p>Желания ${r} · ${(q.wish[r] || []).map((x) => heroBy(x).name).join(', ') || '0 из 3'}</p>
 ${kgBtn(q.wish[r]?.includes(c.id) ? 'Убрать желание' : 'В желания · до 3 на ранг', `want03('${c.id}','wish')`, false, q.wish[r]?.includes(c.id) || !(q.wish[r]?.length >= 3))}
 ${kgBtn(shardCost[r] ? (q.target === c.id ? 'Снять цель' : 'Назначить цель') + ' · ' + (q.shards[c.id] || 0) + '/' + shardCost[r] + ' · резерв ' + (q.reserve[r] || 0) : q.focus[r] === c.id ? 'Снять фокус' : 'Фокус ' + r, `want03('${c.id}','goal')`, true)}`
     : 'Коллекция полна'
 }
 <h3>Следующий пак</h3><select aria-label="Пак" onchange="selectPack(this.value);journey('wish')">${kgOptions(
   PACKS.map((x) => [x.id, x.id]),
   p.id,
 )}</select>
 <p>${q.oldPacks[p.id] ? 'Архивный пак · без фокуса и счётчика UR. ' : ''}Раскрой ранг, чтобы увидеть шанс внутри ранга и общий шанс.</p>${odds}`
}
function rotate03() {
  const q = progress(),
    w = q.week
  if (w.shop) return
  q.offers ??= {}
  w.shop = []
  for (const rank of Object.keys(albumPrice)) {
    const pool = CARDS_DB.filter((c) => c.rank === rank && !state.owned[c.id])
    let seen = (q.offers[rank] ??= [])
    if (pool.every((c) => seen.includes(c.id))) seen = q.offers[rank] = []
    const c = pool.find((c) => !seen.includes(c.id))
    if (c) {
      w.shop.push(c.id)
      seen.push(c.id)
    }
  }
}
function pageBuy03(id) {
  const c = heroBy(id),
    q = progress()
  if (!c || state.owned[id] || q.week.purchase || !albumPrice[c.rank]) return
  const price = Math.ceil(albumPrice[c.rank] * (q.week.shop.includes(id) ? 0.8 : 1))
  if (q.pages < price) return
  change03(() => {
    q.pages -= price
    q.week.purchase = id
    state.owned[id] = 1
    codexUpdate()
  }, 'album')
}
function album03() {
  const q = progress(),
    pool = CARDS_DB.filter((c) => !state.owned[c.id] && albumPrice[c.rank])
  return `<p>Страницы · ${q.pages}　Монеты · ${state.coins}</p>
 <h3>Обмен дублей</h3>${
   kitOwn()
     .filter((c) => state.owned[c.id] > 1)
     .map((c) => kgBtn(c.name + ' ×' + (state.owned[c.id] - 1) + ' ›', `journey('card','${c.id}')`))
     .join('') || 'Нет лишних копий'
 }
 <h3>Один герой в неделю</h3>${q.week.purchase ? 'Получено · ' + heroBy(q.week.purchase)?.name : pool.length ? `<select id="album03" aria-label="Выбери героя">${kgOptions(pool.sort((x, y) => +q.week.shop.includes(y.id) - q.week.shop.includes(x.id)).map((c) => [c.id, c.rank + ' · ' + c.name + ' · ' + (q.week.shop.includes(c.id) ? Math.ceil(albumPrice[c.rank] * 0.8) + ' стр. (−20%)' : albumPrice[c.rank] + ' стр.')]))}</select>${kgBtn('Обменять страницы', "pageBuy03(byId('album03').value)", true)}` : 'Все герои F–S собраны'}
 <h3>Оформление</h3>${costumes03.map(([name, price], i) => kgBtn(name + ' · ' + (q.outfits.includes(i) ? ([q.frame, q.bg].includes(i) ? 'Снять' : 'Надеть') : price + (i < 2 ? ' стр.' : ' мон.')), `buyStyle03(${i})`, false, q.outfits.includes(i) || (i < 2 ? q.pages : state.coins) >= price)).join('')}`
}
function hero03(id) {
  const c = heroBy(id),
    f = fighter03(c),
    q = progress(),
    x = q.spend[id],
    n = state.owned[id] - 1
  return `<h3>${c.name} · ${roleNames[f.k]} · ${c.rank}</h3><p>HP ${f.hp} · ATK ${f.atk} · ур. ${f.lvl}</p><p>${talentNames[f.t]} · ${talentText[f.t]}</p>
 ${x && !q.week.reset ? kgBtn('Вернуть ' + x.xp + ' опыта и ' + Math.floor(0.9 * x.coins) + ' мон. · раз в неделю', `refund03('${id}')`) : ''}
 ${n > 0 ? kgBtn('Обменять ' + n + ' дубл. на ' + n * pagesPer[c.rank] + ' стр.', `exchange03('${id}')`) : ''}
 ${kgBtn('Призыв и цели', `journey('wish','${id}')`)}`
}
async function refund03(id) {
  if (!(await gameQuestionBox('Сбросить новые улучшения героя? Вернётся 90% монет и весь опыт.'))) return
  atomic03(() => untrain(id))
  box35.close()
  openCardModal(id)
  renderTopbarAndIdle()
}
async function exchange03(id) {
  const n = state.owned[id] - 1
  if (n <= 0 || !(await gameQuestionBox('Обменять все дубли? Основная карта останется.'))) return
  change03(() => {
    if (state.owned[id] !== n + 1) return false
    state.owned[id] = 1
    progress().pages += n * pagesPer[heroBy(id).rank]
  }, 'album')
}
function trial03() {
  const ids = getTopSquad().map((x) => x.id),
    cards = kitOwn()
  if (ids.length !== 3) return 'Сохрани тройку в подготовке к бою'
  const lvl = Math.min(...ids.map(getCardLevel))
  return `<p>Наставник · до двух замен получают уровень ${lvl} в этом бою. Основа и ресурсы сохранятся.</p>${ids
    .map(
      (id, i) =>
        `<select id="bench${i}" aria-label="Позиция ${i + 1}" onchange="benchCost03()">${kgOptions(
          cards.map((c) => [c.id, c.name + ' · ур. ' + getCardLevel(c.id)]),
          id,
        )}</select>`,
    )
    .join('')}<p id="trialCost"></p>${kgBtn('Пробный бой', 'startTrial03()', true)}`
}
function bench03() {
  const base = getTopSquad().map((c) => c.id),
    ids = base.map((_, i) => byId('bench' + i).value),
    changed = ids.filter((id) => !base.includes(id)),
    level = Math.min(...base.map(getCardLevel))
  return { ids, changed, level, valid: new Set(ids).size === 3 && changed.length <= 2 }
}
function benchCost03() {
  const { changed, level, valid } = bench03()
  let gold = 0,
    xp = 0
  for (const id of changed)
    for (let l = getCardLevel(id); l < level; l++) {
      const cost = getCardUpgradeCost(heroBy(id), l)
      gold += cost.coinsNeeded
      xp += cost.training
    }
  byId('trialCost').textContent = valid
    ? 'Для постоянного развития до уровня наставника · ' + gold + ' мон. и ' + xp + ' опыта'
    : 'Нужны три разных героя и не более двух замен'
}
function startTrial03() {
  const { ids, changed, level, valid } = bench03()
  if (!valid) return benchCost03()
  const lg = getLeagueByTrophies(),
    opp = PvPAdapter.getOpponents(arenaRating(), lg)[1]
  pendingBattleConfig = {
    mode: 'arena',
    practice: true,
    trialIds: ids,
    mentor: Object.fromEntries(changed.map((id) => [id, Math.max(level, getCardLevel(id))])),
    opp,
    enemyName: opp.name,
    enemySquad: opp.squad,
    enemyLeague: lg,
    enemyTrophies: opp.trophies,
    biomeIdx: lg.biome,
  }
  box35.close()
  launchEliminationBattle()
}
function squadSlot03(i, load) {
  const q = progress(),
    ids = getTopSquad().map((c) => c.id)
  if (load && q.slots[i]?.every((id) => state.owned[id])) state.squadOrder = q.slots[i].slice()
  else if (!load && ids.length === 3) q.slots[i] = ids
  saveState()
  journey()
}
function journey(tab = 'home', id) {
  if (isBusy) return
  cycle()
  rotate03()
  saveState()
  const q = progress(),
    d = q.day,
    w = q.week
  const pages = {
    log: () => journal03(),
    card: () => hero03(id),
    wish: () => wishes03(id),
    album: album03,
    train: trial03,
    tower: () =>
      q.practice
        ? kgBtn('Вернуться в основной поход', 'replay03(0)', true)
        : Array.from({ length: Math.min(10, state.tower.maxFloor) }, (_, j) => {
            const f = j + 1,
              m = q.medals[f] || {}
            return kgBtn(
              'Этаж ' +
                f +
                (m.clean ? ' · без привала' : '') +
                (m.red ? ' · багровый' : '') +
                (m.rainbow ? ' · три стихии' : ''),
              `replay03(${f})`,
            )
          }).join('') || 'Пройди первый этаж, чтобы открыть повторы без наград.',
  }
  const home =
    () => `<h3>Сегодня ${d.done ? '✓' : ''}</h3><p>Бои ${d.fights}/6 · из них Башня ${d.tower}/3　Рейды ${d.raids}/2<br>За 3 боя и 1 рейд · 1 000 монет, 24 опыта тренировки, 2 знака и 30 XP</p>
 <h3>Неделя ${w.done ? '✓' : ''}</h3><p>Бои ${w.fights}/24 · рейды ${w.raids}/8<br>4 900 монет, 70 опыта тренировки, 42 знака, 140 XP, пак D и 25 осколков цели. Сброс в понедельник, 00:00 UTC.</p>
 <div class="grid03">${kgBtn(raidNames[d.id % 5] + ' · рейд', 'raidPick()', true)}${kgBtn('Кузница · ' + state.kit.marks + ' ✧', 'armShop()')}${[
   ['wish', 'Цели призыва'],
   ['album', 'Лавка страниц'],
   ['train', 'Наставник'],
   ['tower', 'Повторы Башни'],
   ['log', 'Журнал'],
 ]
   .map(([k, n]) => kgBtn(n, `journey('${k}')`))
   .join('')}</div>
 ${typeof weekendPanel03 === 'function' ? weekendPanel03() : ''}
 <p>Рекорд рейда · ${q.raidBest || 0} · с зельем ${q.boostedBest || 0}<br>${Object.entries(q.raidAwards || {})
   .map(([k, v]) => k + ' · ' + ['—', 'Бронза', 'Серебро', 'Золото'][v])
   .join(' / ')}</p>
 <h3>Кодекс · ${q.points}</h3>${q.seasonBadges.length ? '<p>Рамка прошлого сезона · ' + getLeagueByTrophies(q.seasonBadges.at(-1)).name + '</p>' : ''}${q.queue.some(Boolean) ? '<p>В очереди пути · ' + q.queue[0] + ' монет, ' + q.queue[1] + ' ✧ и ' + q.queue[2] + ' XP</p>' : ''}<p>+1 за героя и уровни 30, 60 и 100. Резерв ${bankHours()} ч. Слоты троек за 10, 25, 50 и 100 очков.</p>
 ${[10, 25, 50, 100]
   .filter((n) => n <= q.points)
   .map(
     (_, i) =>
       kgBtn('Записать №' + (i + 1), `squadSlot03(${i},false)`) +
       kgBtn(
         q.slots[i]?.map((id) => heroBy(id)?.name).join(' · ') || 'Пусто',
         `squadSlot03(${i},true)`,
         false,
         !!q.slots[i],
       ),
   )
   .join('')}`
  kgSheet(
    'Путь героя · ' + q.train + ' опыта',
    `<section class="pathPanel03">${(pages[tab] || home)()}</section>`,
    tab === 'home' ? null : () => journey(),
  )
}
function roundReport03(trace, back) {
  kgSheet(
    'Урон до щитов и отсечения избытка',
    trace
      .map(
        (lines, i) =>
          '<details ' +
          (!i ? 'open' : '') +
          '><summary>Раунд ' +
          (i + 1) +
          '</summary>' +
          lines.map((x) => '<p>' + safeText(x) + '</p>').join('') +
          '</details>',
      )
      .join(''),
    back,
  )
}
function journal03() {
  const names = { arena: 'Арена', tower: 'Башня', raid: 'Рейд', reserve: 'Компенсация' }
  return (
    (progress().journal || [])
      .map((x) => {
        const label = names[x.mode] || 'Бой'
        const result =
          x.source === 'battle'
            ? x.result
            : '+' +
              x.gold +
              ' монет, ' +
              x.train +
              ' опыта, ' +
              x.marks +
              ' ✧, ' +
              x.frag +
              ' SP, ' +
              x.xp +
              ' XP'
        const title = '№' + x.seq + ' · ' + label + (x.floor ? ' · этаж ' + x.floor : '') + ' · ' + result
        if (!Array.isArray(x.team)) return '<p>' + safeText(title) + '</p>'
        return (
          '<details><summary>' +
          safeText(title) +
          '</summary>' +
          x.team
            .map(
              (f) =>
                '<p>' +
                safeText(
                  (heroBy(f.id)?.name || f.id) +
                    ' · ур. ' +
                    f.level +
                    ' · ' +
                    roleNames[f.role] +
                    ' · урон ' +
                    f.damage,
                ) +
                '<br>' +
                safeText(
                  (f.gear || []).map(([k, s]) => (kitModel(k)?.name || k) + ' ' + s + '★').join(', '),
                ) +
                '</p>',
            )
            .join('') +
          '</details>'
        )
      })
      .join('') || 'Здесь появятся последние 24 записи о боях и наградах за активность.'
  )
}
