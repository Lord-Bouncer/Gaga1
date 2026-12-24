// One wallet per account. Week starts on Monday at 00:00 UTC.
const shardCost = { F: 25, E: 25, D: 25, C: 25, A: 50, S: 50, SS: 75, SSS: 100 }
const pagesPer = { F: 1, E: 2, D: 3, C: 5, A: 8, S: 12, SS: 18, SSS: 25, UR: 35, SP: 40 }
const albumPrice = { F: 10, E: 18, D: 30, C: 50, A: 80, S: 120 }
const balanceSeason = (day) => Math.floor(weekOf(day) / 12)
const progress = () => state.progress
// Older boss jumps changed the floor but left the previous route attached.
// Preserve that route in the backup and detach it from the new floor.
function detachSkippedRoute(t) {
  if (t?.coast && t.floor % 10 === 0 && t.coast.floor < t.floor && t.maxFloor >= t.floor - 1) {
    t.skippedCoast = t.coast
    delete t.coast
    t.spring = 0
  }
}
function installBalance(p) {
  detachSkippedRoute(p.tower)
  detachSkippedRoute(p.progress?.practice)
  if (p.progress) {
    const q = p.progress
    validateWallet03(q, p)
    if (
      q.version !== 3 ||
      !q.codex ||
      !q.day ||
      !q.week ||
      !q.spend ||
      !q.shards ||
      !q.wish ||
      !q.paid ||
      !Array.isArray(q.slots) ||
      !Array.isArray(q.vouchers) ||
      ![q.train, q.pages, q.ur, q.week.id, q.day.id].every((x) => Number.isSafeInteger(x) && x >= 0) ||
      q.ur > 11
    )
      throw Error('Неизвестный формат баланса')
    return
  }
  const day = utcDay(),
    fresh = !!p.fresh03
  delete p.fresh03
  const q = (p.progress = {
    version: 3,
    origin: fresh ? 'new' : 'migrated',
    journal: [],
    catalog: 1,
    day: { id: day - 1, fights: 0, raids: 0, tower: 0 },
    week: { id: weekOf(day) - 1, fights: 0, raids: 0, paid: [0, 0, 0] },
    season: balanceSeason(day),
    seasonBadges: [],
    train: 0,
    pages: 0,
    ur: 0,
    wish: {},
    focus: {},
    shards: {},
    reserve: {},
    vouchers: [],
    spend: {},
    codex: {},
    slots: [],
    paid: {},
    oldPacks: {},
    starter: [],
    outfits: [],
    medals: {},
    raidMax: 1,
    raidTier: 1,
    tactic: 0,
    queue: [0, 0, 0],
    serial: 0,
  })
  if (fresh) {
    p.favorite = 'f1'
    p.coins = 3600
    p.owned = { f1: 1, f2: 1, f3: 1 }
    p.squadOrder = ['f1', 'f2', 'f3']
    p.packInventory.F = 0
  } else {
    q.oldPacks = { ...p.packInventory, SP: 0 }
    for (const c of CARDS_DB) {
      const l = p.cardLevels[c.id] || 1
      const goal =
        { F: 40, E: 45, D: 50, C: 55, A: 60, S: 65, SS: 75, SSS: 85, UR: 100, SP: 100 }[c.rank] || l
      if (l > 1 && oldRanks[c.rank])
        p.cardLevels[c.id] = Math.max(
          l,
          Math.round(((l - 1) * (goal - 1)) / (oldRanks[c.rank].maxLvl - 1)) + 1,
        )
    }
    p.xp = Math.min(
      getXpForNextLevel(p.level) - 1,
      Math.floor((p.xp * getXpForNextLevel(p.level)) / legacyXP(p.level)),
    )
    const convert = (t) => {
      const i = Math.max(
          0,
          oldLadder.findLastIndex((x) => x <= t),
        ),
        lo = ARENA_LEAGUES[i].min
      return i === 15
        ? lo
        : lo +
            Math.floor(
              ((ARENA_LEAGUES[i + 1].min - lo) * (t - oldLadder[i])) / (oldLadder[i + 1] - oldLadder[i]),
            )
    }
    q.peakBefore = p.arena.peakTrophies
    p.arena.trophies = convert(p.arena.trophies)
    p.arena.peakTrophies = convert(p.arena.peakTrophies)
    for (const w of arsenal) {
      const x = p.weapons[w.id]
      if (x.shards && needW[w.rank]) {
        p.kit.marks += Math.ceil((x.shards * kitPrices[w.rank]) / needW[w.rank])
        x.shards = 0
      }
    }
    const r = p.tower.coast
    if (p.order?.home)
      for (const m of p.order.home.members) {
        m.legacyScores = { week: m.week, today: m.today }
        m.today = m.week = m.days = 0
      }
    if (r) {
      r.legacySteps = r.trail.length
      r.legacy = true
      r.activity = r.trail.map(() => true)
      r.bonus = 0
    }
  }
  p.arena.maxEnergy = 6
}
function codexUpdate() {
  let q = progress()
  for (let c of CARDS_DB)
    if (state.owned[c.id]) {
      q.codex[c.id] = Math.max(q.codex[c.id] || 0, getCardLevel(c.id))
      if (q.focus[c.rank] === c.id) delete q.focus[c.rank]
      if (q.wish[c.rank]?.includes(c.id)) q.wish[c.rank] = q.wish[c.rank].filter((id) => id !== c.id)
      if (q.shards[c.id]) {
        q.reserve[c.rank] = (q.reserve[c.rank] || 0) + q.shards[c.id]
        delete q.shards[c.id]
      }
      if (q.target === c.id) q.target = null
    }
  q.points = Object.values(q.codex).reduce((a, l) => a + 1 + (l >= 30) + (l >= 60) + (l >= 100), 0)
}
function bankHours() {
  return 48 + 6 * [40, 80].filter((n) => progress().points >= n).length
}
function deliverVoucher() {
  const q = progress(),
    c = heroBy(q.target)
  if (!c || state.owned[c.id] || !shardCost[c.rank]) return
  const id = c.id
  let n = (q.reserve[c.rank] || 0) + (q.shards[id] || 0)
  q.reserve[c.rank] = 0
  while (n < shardCost[c.rank]) {
    let i = q.vouchers.findIndex((v) => (v.version ?? v) >= (c.releaseVersion || 1))
    if (i < 0) break
    q.vouchers.splice(i, 1)
    n += 25
  }
  if (n >= shardCost[c.rank]) {
    state.owned[id] = 1
    n -= shardCost[c.rank]
  }
  q.shards[id] = n
  codexUpdate()
}
function cycle(day = utcDay()) {
  const q = progress(),
    wk = weekOf(day)
  if (day <= q.day.id) return
  if (balanceSeason(day) > q.season) {
    q.seasonBadges.push(Math.max(q.seasonBest || 0, state.arena.trophies))
    state.arena.trophies -= Math.ceil(Math.max(0, state.arena.trophies - 2500) / 2)
    q.seasonBest = state.arena.trophies
    q.season = balanceSeason(day)
  }
  if (q.week.id === wk && q.week.reserveEnabled) {
    const skipped = day - q.day.id - (q.day.done ? 1 : 0)
    q.week.missed = Math.min(3 - (q.week.recovered || 0), (q.week.missed || 0) + skipped)
  }
  if (q.week.id < wk) {
    q.theme = null
    q.week = { id: wk, fights: 0, raids: 0, paid: [0, 0, 0] }
    payTrail([0, 0, 0])
  }
  q.day = { id: day, fights: 0, raids: order().day === day ? order().attempts : 0, tower: 0 }
  state.arena.maxEnergy = state.arena.energy = 6
  state.packInventory.F++
  currentArenaOpps = []
  codexUpdate()
}
function payTrail(values) {
  const p = progress(),
    w = p.week
  const give = values.map((n, i) => {
    p.queue[i] += n
    const x = Math.min(p.queue[i], [11440, 26, 120][i] - w.paid[i])
    p.queue[i] -= x
    w.paid[i] += x
    return x
  })
  state.coins += give[0]
  state.kit.marks += give[1]
  if (give[2]) addXP(give[2])
  return give
}
function activity(mode) {
  cycle()
  const q = progress(),
    d = q.day,
    w = q.week,
    raid = mode === 'raid',
    tower = mode === 'tower'
  if (raid ? d.raids >= 2 : d.fights >= 6 || (tower && d.tower >= 3)) return 'Дневные выплаты получены'
  if (tower) d.tower++
  const k = raid ? 'raids' : 'fights'
  d[k]++
  w[k]++
  mission(raid ? 'first' : 'arena')
  let gold = raid ? 400 : 300,
    xp = raid ? 15 : 10,
    train = raid ? 6 : 4,
    marks = raid ? 3 : 1,
    frag = raid ? 6 : 2
  let msg = ''
  if (!d.done && d.fights >= 3 && d.raids >= 1) {
    d.done = true
    gold += 1000
    xp += 30
    marks += 2
    train += 24
    msg += ' · Цель дня'
  }
  if (!w.done && w.fights >= 24 && w.raids >= 8) {
    w.done = true
    gold += 4900
    xp += 140
    marks += 42
    train += 70
    state.packInventory.D++
    q.vouchers.push({ version: q.catalog, day: d.id })
    deliverVoucher()
    msg += ' · Неделя + D и 25 осколков героя'
  }
  state.coins += gold
  state.kit.marks += marks
  q.train += train
  w.earned = (w.earned || 0) + train
  addXP(xp)
  state.rift.shards += frag
  if (state.rift.shards >= 100) {
    state.rift.shards -= 100
    state.packInventory.SP++
    msg += ' · Пак SP'
  }
  logEntry03({ mode, source: 'activity', gold, train, marks, frag, xp })
  return (
    '+' + gold + ' монет · +' + train + ' трен. · +' + marks + ' ✧ · +' + frag + ' SP · +' + xp + ' XP' + msg
  )
}
function atomic03(fn) {
  const backup = structuredClone(state)
  try {
    if (fn() === false || !saveState()) {
      state = backup
      return false
    }
    return true
  } catch (e) {
    state = backup
    console.error(e)
    showToast('Операция отменена')
    return false
  }
}
function untrain(id) {
  const q = progress(),
    x = q.spend[id]
  if (!x || q.week.reset) return
  state.cardLevels[id] = x.base
  state.coins += Math.floor(x.coins * 0.9)
  q.train += x.xp
  delete q.spend[id]
  q.week.reset = true
}
function validateCatalog03() {
  if (cardsById.size !== CARDS_DB.length || kitBy.size !== kitAll.length) throw Error('Повтор ID')
  for (const c of CARDS_DB) {
    if (
      !/^[a-z0-9_]+$/.test(c.id) ||
      !RANKS[c.rank] ||
      !ELEMENTS[c.element] ||
      !roleStats[c.combatRole] ||
      !talentNames[c.talentId]
    )
      throw Error('Карточка ' + c.id)
    c.releaseVersion ??= 1
    c.status ??= 'active'
    c.raceId ??= c.race
    c.formIds = soulForms.has(c.id) ? ['base', 'mirror'] : ['base']
  }
  for (const p of PACKS)
    for (const rank of Object.keys(p.weights)) {
      if (!CARDS_DB.some((c) => c.rank === rank && c.status === 'active')) throw Error('Пустой ранг ' + rank)
    }
}
function validateWallet03(q, p) {
  const natural = (n) => Number.isSafeInteger(n) && n >= 0
  const vector = (x) => Array.isArray(x) && x.length === 3 && x.every(natural)
  const known = (id) => !!heroBy(id)
  const ids = (arr) =>
    Array.isArray(arr) && arr.every(known) && arr.length <= 3 && new Set(arr).size === arr.length
  const check = (b) => {
    if (!b) throw Error('Несовместимый профиль. Сохранение не изменено.')
  }
  check(
    q.catalog === 1 &&
      q.version === 3 &&
      natural(q.season) &&
      Array.isArray(q.seasonBadges) &&
      q.seasonBadges.every(natural),
  )
  check(
    [
      q.day.fights,
      q.day.raids,
      q.day.tower,
      q.week.fights,
      q.week.raids,
      q.tactic,
      q.raidTier,
      q.raidMax,
    ].every(natural),
  )
  check(
    q.day.fights <= 6 &&
      q.day.raids <= 2 &&
      q.day.tower <= 3 &&
      q.raidTier >= 1 &&
      q.raidTier <= q.raidMax &&
      q.raidMax <= 6 &&
      q.tactic <= 3,
  )
  check(vector(q.queue) && vector(q.week.paid) && q.week.paid.every((n, i) => n <= [11440, 26, 120][i]))
  check(
    q.slots.every((row) => !row || ids(row)) &&
      q.starter.every((id) => armBy(id)?.rank === 1) &&
      q.outfits.every((n) => natural(n) && n < 4),
  )
  check(q.week.shop?.every(known) ?? true)
  check(
    Object.values(q.wish).every(ids) && Object.values(q.focus).every(known) && (!q.target || known(q.target)),
  )
  check(q.vouchers.every((v) => natural(v.version ?? v)))
  for (const bag of [q.codex, q.shards, q.reserve, q.oldPacks, q.raidAwards || {}])
    check(Object.values(bag).every(natural))
  check(
    Object.values(q.spend).every(
      (x) => natural(x.coins) && natural(x.xp) && natural(x.base) && x.base > 0 && x.base <= 100,
    ),
  )
  check(q.medals && q.week && q.day)
  check(
    !q.journal ||
      (Array.isArray(q.journal) && q.journal.length <= 24 && q.journal.every((x) => x && natural(x.seq))),
  )
  check(!q.week.earned || (natural(q.week.earned) && q.week.earned <= 490))
  for (const t of [p.tower, q.practice].filter(Boolean)) {
    check(natural(t.floor) && t.floor >= 1 && natural(t.maxFloor))
    const r = t.coast
    if (!r) continue
    check(
      natural(r.seed) &&
        r.floor === t.floor &&
        r.hp > 0 &&
        r.hp <= 100 &&
        [r.hp, r.attack, r.ward].every(Number.isFinite),
    )
    check(r.trail.length <= 9 && r.trail.every((l, j) => coastValid({ trail: r.trail.slice(0, j) }, l)))
    check(!r.bonus || natural(r.bonus))
  }
  if (q.pending) {
    const { ids: team, cfg } = q.pending
    check(
      ids(team) &&
        team.length > 0 &&
        team.every((id) => p.owned[id]) &&
        cfg.mode === 'arena' &&
        !cfg.practice,
    )
    check(cfg.rolls.length === 72 && cfg.rolls.every((x) => Number.isFinite(x) && x >= 0 && x < 1))
    const lg = getLeagueByTrophies(cfg.opp.trophies)
    check(natural(cfg.opp.matchedPower))
    const opp = PvPAdapter.getOpponents(cfg.opp.matchedPower, lg).find((o) => o.id === cfg.opp.id)
    check(!!opp)
    opp.trophies = cfg.opp.trophies
    q.pending.cfg = {
      mode: 'arena',
      opp,
      rolls: cfg.rolls,
      biomeIdx: lg.biome,
      enemyName: opp.name,
      enemyLeague: lg,
      enemyTrophies: opp.trophies,
      enemySquad: opp.squad,
    }
  }
}

// Bounded, profile-local records. No player names, external IDs or network writes.
function logEntry03(data) {
  const q = progress()
  q.serial = (q.serial || 0) + 1
  const list = (q.journal ??= [])
  list.unshift({ seq: q.serial, day: q.day.id, version: q.version, catalog: q.catalog, ...data })
  list.length = Math.min(24, list.length)
}
function logCombat03(b, result) {
  const team = b.mySquad.map((f) => ({
    id: f.id,
    level: f.lvl,
    role: f.k,
    damage: Math.round(f.damage),
    fell: f.fell || null,
    gear: kitLoad(f.id)
      .filter(Boolean)
      .map((key) => [key, kitCopy(key).stars]),
  }))
  logEntry03({
    source: 'battle',
    mode: b.raid ? 'raid' : b.cfg.mode,
    team,
    result,
    rounds: b.trace.length,
    tactic: progress().tactic,
    floor: b.cfg.td?.floor,
    opponent: b.cfg.opp?.id,
    boss: b.raid?.type,
    tier: b.raid ? progress().raidTier : undefined,
  })
}
