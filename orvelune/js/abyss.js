const chapter03 = [
  [123, 250, 'water'],
  [144, 300, 'fire'],
  [166, 350, 'nature'],
  [186, 400, 'fire'],
  [205, 600, 'light'],
  [228, 500, 'dark'],
  [252, 550, 'water'],
  [277, 600, 'fire'],
  [303, 650, 'dark'],
  [330, 1000, 'water'],
]
const threat = [1, 1.1, 1.18]
// Chapters may supply different lengths and reward curves. Later legacy floors
// reuse the economy only. Map geometry remains in the current ascent adapter.
const chapterRules03 = [
  { id: 'abyss', start: 1, rows: chapter03 },
  {
    id: 'legacy_02',
    start: 11,
    rows: chapter03.map(([, budget, element], i) => [
      [320, 330, 340, 350, 360, 365, 370, 375, 380, 390][i],
      budget,
      element,
    ]),
  },
]
function floor03(f) {
  const chapter = chapterRules03.find((x) => f >= x.start && f < x.start + x.rows.length)
  const i = chapter ? f - chapter.start : (f - 1) % chapter03.length
  const [base, B, element] = (chapter?.rows || chapter03)[i]
  return {
    chapter: chapter?.id || 'legacy',
    P: chapter ? base : 390,
    B,
    element,
    xp: i % 5 === 4 ? 20 : 10,
    marks: i === 9 ? 6 : i === 4 ? 4 : 2,
  }
}
function roadMean(trail, scale) {
  return trail.reduce((a, l) => a + scale[l], 0) / Math.max(1, trail.length)
}
function routeBudget(r) {
  const B = floor03(r.floor).B,
    C = Math.round(B * roadMean(r.trail, coastRates)),
    fixed = Math.round(C * 0.8)
  const parts = [0, 3, 6].map((k) => Math.round(B * 0.1 * coastRates[r.trail[k] ?? 0]))
  return { C, parts, gate: fixed - parts.reduce((a, b) => a + b, 0) + Math.min(C - fixed, r.bonus || 0) }
}
function tuneEnemies(td, r, l, k, kind) {
  const { P, element } = floor03(td.floor),
    elite = kind === 1
  const Q = Math.round(P * (k === 9 && r ? roadMean(r.trail, threat) : threat[l]))
  td.squad.forEach((s, i) => {
    s.Q = Q
    if (r?.legacy) {
      // Finish a map already in progress with its previous enemy budget.
      const base = Math.round(180 * 1.084 ** ((td.floor === 10 && k < 9 ? 9 : td.floor) - 1))
      const pow = Math.round(
        Math.round(base * (s.isBoss ? 1.14 : 0.31 + i * 0.03)) * [1, 1.25, 1.6][l] * (elite ? 1.18 : 1),
      )
      s.maxHp = Math.round(pow * (s.isBoss ? 6.4 : 4.3))
      s.atk = Math.round(pow * (s.isBoss ? 0.78 : 0.7))
      s.power = pow
      return
    }
    if (s.isBoss) {
      s.element = element
      s.regent = true
      s.maxHp = 22 * Q
      s.atk = Math.round(0.69 * Q)
      s.power = 3 * Q
      return
    }
    if (r) s.element = elite && i === 1 ? element : [element, 'water', 'fire'][(i + k) % 3]
    s.elite = elite && i === 1
    const endurance =
      k === 6 && l < 2 ? 1 + (l === 0 ? 0.1 : 0.05) * Math.min(4, Math.max(0, td.floor - 5)) : 1
    s.maxHp = Math.round(
      Q * [4.8, 4.6, 4.4][i] * (elite ? 1.12 : 1) * (k === 9 && elite ? 1.05 : 1) * endurance,
    )
    s.atk = Math.round(Q * [0.62, 0.66, 0.7][i] * (elite ? 1.1 : 1))
    s.power = Math.round(Q * (elite ? 1.11 : 1) * Math.sqrt(endurance))
  })
  td.totalPow = td.squad.reduce((v, s) => v + s.power, 0)
  return td
}
function recordStep(r, l) {
  r.trail.push(l)
  r.fails = 0
  const n = r.trail.length
  if (n % 3 || progress().practice) return 0
  const i = n / 3 - 1
  r.paid ??= {}
  if (r.paid[i] || n <= r.legacySteps) return 0
  const share = Math.min(3, n - (r.legacySteps || 0)) / 3
  const pay = Math.floor(routeBudget(r).parts[i] * share)
  r.paid[i] = l + 1
  state.coins += pay
  return pay
}
function completeTowerFloor(td) {
  const t = state.tower,
    r = t.coast,
    q = progress(),
    practice = q.practice
  const { B, xp, marks } = floor03(t.floor)
  let coins = r ? routeBudget(r).gate : B
  if (!practice && r && r.trail.every((l) => l === 2) && !r.help) t.crimsonCrest = true
  if (practice) {
    const badges = (q.medals[t.floor] ??= {})
    if (!r.help) badges.clean = true
    if (!r.help && r.trail.every((l) => l === 2)) badges.red = true
    if (new Set(getTopSquad().map((c) => c.element)).size === 3) badges.rainbow = true
    state.tower = practice
    delete q.practice
    ascentPage = 'home'
    return { marks: 0, lootArm: 'Тренировка · медали обновлены' }
  }
  let actual = [0, 0, 0]
  if (t.floor > t.maxFloor) {
    if (t.floor <= 10) {
      state.coins += coins
      state.kit.marks += marks
      addXP(xp)
      actual = [coins, marks, xp]
    } else actual = payTrail([coins, marks, xp])
  }
  t.maxFloor = Math.max(t.maxFloor, t.floor)
  t.floor++
  delete t.coast
  ascentWon(td)
  return {
    marks: actual[1],
    lootArm: '+' + actual[0] + ' монет · +' + actual[1] + ' ✧ · +' + actual[2] + ' XP',
  }
}
function coastWin(td, team) {
  const r = state.tower.coast
  const gain = recordStep(r, td.route.l)
  const ratio = team.reduce((v, f) => v + f.hp, 0) / team.reduce((v, f) => v + f.maxHp, 0)
  r.hp = Math.min(100, Math.max(35, Math.round(ratio * 100) + 15))
  r.ward = 0
  state.tower.spring = 0
  return 'Этаж ' + r.floor + ' · HP ' + r.hp + '%' + (gain ? ' · +' + gain + ' монет' : '')
}
function replay03(f) {
  if (isBusy) return
  const p = progress()
  if (f && (!Number.isInteger(f) || f > 10 || f < 1 || f > state.tower.maxFloor || p.practice)) return
  if (!f && !p.practice) return
  atomic03(() => {
    if (!f) {
      state.tower = p.practice
      delete p.practice
    } else {
      p.practice = state.tower
      state.tower = { floor: f, maxFloor: p.practice.maxFloor, gift: 0, giftChapter: 0, spring: 0 }
    }
  })
  box35.close()
  ascentPage = 'map'
  state.battleTab = 'tower'
  switchTab('battle')
}
function gatePreview() {
  const f = 10,
    r = { floor: f, trail: Array(9).fill(1), seed: 0 }
  const td = coastEncounter(r, 1, 9, 9)
  box35.close()
  openBattlePrep('tower', 10, td)
  pendingBattleConfig.practice = true
  pendingBattleConfig.previewRounds = 4
  renderPrepModal()
}
function rest03(restart) {
  const r = coastRun()
  if (!restart && (r.help || !(r.fails >= 2) || r.hp >= 65)) return
  atomic03(() => {
    if (restart) {
      if (!r.locked || r.trail.length > r.locked.length) r.locked = r.trail.slice()
      r.trail = []
      r.hp = 100
      r.attack = r.floor % 3 === 1 ? 6 : 0
      r.ward = r.floor % 3 === 2 ? 12 : 0
      r.key = false
      r.bonus = 0
      r.fails = 0
    } else {
      r.help = true
      r.hp = 65
    }
  })
  box35.close()
  ascentGo('map')
}
function scout03() {
  const r = coastRun(),
    k = r.trail.length
  const paths = coastLanes
    .map((name, l) => {
      if (!coastValid(r, l)) return ''
      const sim = {
        ...r,
        trail: [...r.trail, ...Array.from({ length: 9 - k }, (_, i) => r.locked?.[k + i] ?? l)],
      }
      const look =
        k === 9
          ? coastTitles[coastKind(r, l, k)]
          : Array.from(
              { length: Math.min(3, 9 - k) },
              (_, j) => coastTitles[coastKind(r, sim.trail[k + j], k + j)],
            ).join(' → ')
      const { C } = routeBudget(sim)
      return (
        '<article><b>' +
        name +
        ' · ×' +
        coastRates[l] +
        '</b><p>' +
        look +
        '</p>Если держать путь до ворот · ' +
        Math.round(0.8 * C) +
        '–' +
        C +
        ' монет · сила ×' +
        roadMean(sim.trail, threat).toFixed(2) +
        '</article>'
      )
    })
    .join('')
  kgSheet(
    'Разведка · этаж ' + r.floor,
    `<p>Пройдено событий на этаже · ${k} из 9</p><p>${[0,3,6].filter(i=>i<k).map(i=>coastLanes[r.trail[i]]).join(" → ")}</p><p>${coastMod(r.floor)} · HP ${r.hp}% · урон +${r.attack}% · щит +${r.ward}% · резерв ${r.bonus || 0}</p><p>${r.key ? 'Ключ открывает разлом на восьмом событии. ' : ''}${ascentGift() ? gifts[ascentGift()][2] : ''}</p>${progress().practice ? 'Тренировка · наград нет' : paths}${r.fails >= 2 && !r.help && r.hp < 65 ? kgBtn('Привал до 65% · без багровой рамки', 'rest03(false)') : ''}${r.floor >= 8 ? kgBtn('Репетиция Регента · 4 раунда', 'gatePreview()') : ''}${kgBtn('Начать заново · сохранить путь и выборы', 'confirmRestart03()')}${kgBtn('Медали и повторы', "journey('tower')")}`,
  )
}
async function confirmRestart03() {
  if (await gameQuestionBox('Вернуться к началу этажа с тем же маршрутом до текущей точки?')) rest03(true)
}
