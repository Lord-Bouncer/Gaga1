// Plan every action against the same snapshot. Settle damage and healing once per unit.
function kitWard(f, n) {
  f.ward = Math.min(Math.round(f.maxHp * 0.25), (f.ward || 0) + Math.round(n))
}
const alive03 = (g) => g.filter((x) => x.hp > 0)
const frac03 = (f) => f.hp / f.maxHp
function heal03(f, n, r) {
  if (!f.hp) return 0
  if (f.healRound !== r) {
    f.healRound = r
    f.healed = 0
  }
  const want = Math.round(n * (1 + [0, 0.08, 0.12][f.fx.phoenix || 0]))
  const allow = Math.min(want, Math.round(f.maxHp * 0.15) - f.healed),
    gain = Math.min(f.maxHp - f.hp, allow)
  f.hp += gain
  f.healed += gain
  return allow - gain
}
function fighter03(c, l = getCardLevel(c.id), npc = null) {
  const b = baseCardPower(c, l),
    a = npc ? gearStats(c, b, npc) : kitStats(c, b),
    [h, d] = roleStats[c.combatRole]
  const hp = Math.round(6 * b * h * a.hpScale)
  return {
    card: c,
    name: c.name,
    id: c.id,
    rank: c.rank,
    element: c.element,
    lvl: l,
    power: a.power,
    maxHp: hp,
    hp,
    atk: Math.round(b * d * a.atkScale),
    k: c.combatRole,
    t: c.talentId,
    fx: a.fx,
    arm: a,
    w: a.id,
    ward: 0,
    ult: 0,
    streak: 0,
    hits: 0,
    damage: 0,
    dead: false,
  }
}
function enemy03(s) {
  if (s.card) return fighter03(s.card, s.lvl, s.parts || [])
  return { ...s, fx: {}, ward: 0, hp: s.maxHp, dead: false, damage: 0, ult: 0, streak: 0, hits: 0 }
}
function setupTeam03(g, tactic = 0) {
  const n = new Set(g.map((x) => x.element)).size
  for (const a of g) {
    const pair = g.some((x) => x !== a && a.element === x.element)
    a.res = g.length < 3 ? 0 : n === 1 ? 0.06 : n === 2 && pair ? 0.05 : 0
    a.tactic = g.length === 3 ? tactic : null
    let shield =
      (n === 3 ? 0.06 : 0) +
      (a.t === 0 ? 0.12 : a.t === 1 && g[0] === a ? 0.16 : 0) +
      [0, 0.06, 0.11][a.fx.barrier || 0]
    if (g.some((p) => p.fx.crown === 2)) shield += 0.03
    if (a.w === 'w1_light' || a.w === 'w2_light') shield += a.w === 'w1_light' ? 0.08 : 0.11
    if (
      a.tactic === 2 &&
      a.card?.factionId &&
      g.some((b) => a !== b && b.card?.factionId === a.card.factionId)
    )
      shield += 0.03
    kitWard(a, a.maxHp * shield)
  }
  if (g.some((x) => x.t === 14)) kitWard(g[0], g[0].maxHp * 0.09)
}
function reduce03(d, team) {
  return Math.min(
    0.3,
    (d.k === 0 ? 0.08 : 0) +
      (d !== team[0] && team[0].k === 0 ? 0.08 : 0) +
      (d.t === 2 && frac03(d) <= 0.5 ? 0.1 : 0) +
      [0, 0.04, 0.07][d.fx.guard || 0] +
      (d.w === 'w1_water' ? 0.04 : d.w === 'w3_light' ? 0.07 : 0),
  )
}
function runRound03(b, random = Math.random) {
  const r = b.round,
    A = alive03(b.mySquad),
    B = alive03(b.enemySquad),
    all = A.concat(B),
    hits = [],
    raid = b.raid
  function usePotion(key) {
    if (b.potion === key && !b.used) {
      b.used = true
      return true
    }
    return false
  }
  function low(team) {
    return team.reduce((x, y) => (frac03(x) <= frac03(y) ? x : y))
  }
  for (const a of all) {
    a.loss = a.healing = a.nextWeak = 0
    a.from = a.hp
    if (a.fx.grove) {
      const extra = heal03(a, a.maxHp * 0.015 * a.fx.grove, r)
      if (extra && a.fx.grove === 2) kitWard(a, Math.min(extra, 0.03 * a.maxHp))
    }
    if (a.fx.barrier === 2 && r === 4) kitWard(a, 0.05 * a.maxHp)
    if (a.regent && r === 4) kitWard(a, 1.6 * a.Q)
  }
  if (raid) {
    const t = b.mySquad[b.target]
    if (t?.hp && r === 4 && usePotion('shield')) kitWard(t, 0.1 * t.maxHp)
    const hurt = A.find((x) => frac03(x) < 0.5)
    if (hurt && usePotion('heal')) heal03(hurt, hurt.maxHp * 0.12, r)
    B[0].ward =
      raid.type === 3 && r % 2
        ? Math.round(0.55 * raid.P)
        : raid.type === 4 && [4, 8].includes(r)
          ? Math.round(1.1 * raid.P)
          : 0
  }
  for (const team of [A, B]) {
    const has = (id) => team.some((c) => c.id === id)
    if (team[0].tactic === 0 && r === 3) {
      let x = low(team)
      kitWard(x, 0.06 * x.maxHp)
    }
    if (team[0].tactic === 1 && r === 2 && has('f1') && has('f2')) {
      const x = team.find((c) => c.id === 'f1')
      kitWard(x, 0.07 * x.maxHp)
    }
  }
  function hit(a, d, n, crit = false, details = null) {
    const amount = Math.round(n)
    d.loss += amount
    hits.push({ a, d, amount, crit, details })
  }
  for (const [us, them] of [
    [A, B],
    [B, A],
  ]) {
    const lead = them[0],
      weakest = low(us)
    for (const a of us) {
      if (!a.card) {
        for (const d of raid || a.regent ? them : [lead]) {
          let raw = a.atk
          if (raid) {
            if (raid.type === 1 && [4, 8].includes(r)) raw = 0.9 * raid.P
            if (raid.type === 0 && r % 3 === 0 && d === them.at(-1)) raw += 0.45 * raid.P
            if (r >= 8) raw *= 1.35
          } else if (a.regent) raw *= (r % 3 ? 1 : 1.5) * (r >= 8 ? 1.15 : 1)
          else if (r % 4 === 0) raw *= 1.35
          hit(
            a,
            d,
            raw *
              getElementMult(a.element, d.element) *
              (1 - reduce03(d, them)) *
              (1 - Math.min(a.isBoss ? 0.1 : 0.25, a.weak || 0)),
          )
        }
        continue
      }
      const d = a.k === 2 ? them.at(-1) : lead,
        t = a.t,
        w = a.w,
        x = a.fx,
        ult = (r + (x.time === 2 ? 1 : 0)) % 4 === 0
      a.hits++
      a.ult = ((r + (x.time === 2 ? 1 : 0)) % 4) * 25
      if (a.k === 3)
        weakest.healing +=
          a.atk *
          (0.62 + (t === 9 ? 0.1 : t === 10 && ult ? 0.36 : t === 11 && frac03(weakest) < 0.45 ? 0.26 : 0))
      const aura = Math.max(...us.map((z) => (z === a ? 0 : [0, 0.03, 0.05][z.fx.dawn || 0])))
      let chance =
        0.1 +
        a.arm.crit +
        aura +
        (r <= 3 && us.some((z) => z.w === 'w4_chronos') ? 0.1 : r > 3 && w === 'w4_chronos' ? 0.05 : 0) +
        (x.rage === 2 && a.streak >= 2 ? 0.12 : 0)
      const crit = random() < Math.min(0.4, chance)
      a.streak = crit ? 0 : a.streak + 1
      let add =
        a.res +
        (us.some((z) => z.k === 4) ? 0.04 : 0) +
        (r <= 2 && us.some((z) => z.t === 12) ? 0.04 : 0) +
        (ult && us.some((z) => z.t === 13) ? 0.06 : 0) +
        Math.max(...us.map((z) => [0, 0.02, 0.04][z.fx.crown || 0]))
      if (us === A) {
        add += b.buff || 0
        if (b.cfg.gift === 3 && [1, 4].includes(r)) add += 0.22
        if (raid && a === b.mySquad[b.target]) {
          if ((r === 3 || r === 4) && b.potion === 'fury') {
            b.used = true
            add += 0.12
          }
          if (ult && usePotion('ult')) add += 0.2
        }
      }
      if (
        a.tactic === 3 &&
        r === 2 &&
        ['f3', 'f4'].includes(a.id) &&
        ['f3', 'f4'].every((id) => us.some((z) => z.id === id))
      )
        add += 0.05
      if (a.k === 5 && d.ward) add += 0.24
      if (t === 3 && r <= 2) add += 0.2
      if (t === 4 && frac03(d) <= 0.5) add += 0.16
      if (t === 5 && frac03(a) <= 0.65) add += 0.17
      if (t === 6 && r === 1) add += 0.42
      if (t === 7 && r % 3 === 0) add += 0.2
      if (t === 8 && us.length === 3) add += 0.09
      if (t === 15 && d.ward) add += 0.4
      if (t === 16 && (d.k === 0 || d.elite)) add += 0.19
      if (t === 17 && ult) add += 0.24
      if (w === 'w1_fire' && r === 1) add += 0.24
      if (w === 'w1_dark' && frac03(a) < 0.5) add += 0.12
      if (w === 'w2_fire' && !d.ward) add += 0.09
      if (w === 'w2_dark' && frac03(d) < 0.5) add += 0.15
      if (w === 'w3_fire' && crit) add += 0.12
      if (w === 'w4_astral') add += raid ? 0.12 : d.ward ? 0.06 : 0
      if (w === 'w4_eternity') {
        add += 0.04
        if (r % 2 === 0) a.healing += 0.04 * a.maxHp
      }
      if (x.abyss && frac03(a) < 0.5) add += x.abyss === 1 ? 0.07 : frac03(a) < 0.25 ? 0.21 : 0.13
      if (x.time && ult) add += x.time === 2 ? 0.1 : r === 4 ? 0.2 : 0
      if (raid && x.dragon) add += x.dragon === 1 ? 0.06 : 0.1 + (r % 3 === 0 ? 0.12 : 0)
      d.nextWeak = Math.max(
        d.nextWeak,
        w === 'w2_water' ? 0.09 : w === 'w3_water' && r % 2 === 0 ? 0.18 : 0,
        x.frost === 2 ? (crit ? 0.13 : 0.09) : x.frost ? 0.05 : 0,
      )
      if (x.dawn === 2 && crit && !a.sun) {
        a.sun = true
        for (const z of us) if (z !== a) z.healing += 0.03 * z.maxHp
      }
      if (x.blood === 2 && r === 5) a.healing += 0.05 * a.maxHp
      const D = Math.max(0, reduce03(d, them) - (w === 'w3_dark' ? 0.12 : 0))
      const cm = crit ? Math.min(1.75, a.arm.critMult + (w === 'w4_eclipse' && r % 3 === 0 ? 0.2 : 0)) : 1
      const amount =
        a.atk *
        getElementMult(a.element, d.element) *
        (ult ? 1.55 : 1) *
        cm *
        (1 + Math.min(0.65, Math.max(-0.25, add - (a.weak || 0)))) *
        (1 - D) *
        (raid?.type === 2 && r % 3 === 0 ? 0.75 : 1)
      hit(
        a,
        d,
        amount,
        crit,
        b.trace
          ? {
              atk: a.atk,
              element: getElementMult(a.element, d.element),
              ult,
              cm,
              outgoing: Math.min(0.65, Math.max(-0.25, add - (a.weak || 0))),
              D,
              surge: raid?.type === 2 && r % 3 === 0,
            }
          : null,
      )
      if (a.k === 2 && d !== lead && us.filter((z) => z.k === 2).length === 1)
        hit(a, lead, Math.round(amount) * 0.27, crit)
    }
  }
  for (const { a, d, amount } of hits) {
    let n = (amount * Math.min(d.hp, Math.max(0, d.loss - d.ward))) / Math.max(1, d.loss)
    a.damage += n
    a.healing +=
      n *
      ((a.w === 'w1_nature' ? 0.06 : a.w === 'w2_nature' ? 0.09 : 0) +
        0.05 * (a.fx.blood || 0) +
        (A.includes(a) && b.cfg.gift === 1 ? 0.08 : 0))
    if (a.w === 'w3_nature') for (const q of A.includes(a) ? A : B) q.healing += 0.04 * n
  }
  for (const a of all) {
    const block = Math.min(a.ward, a.loss)
    // Record actual losses before revival or post-hit healing for the arena recap.
    if (b.eclipse || b.cfg?.mode === 'tower') {
      a.blockedNow = block
      a.lostNow = Math.min(a.hp, a.loss - block)
    }
    a.ward -= block
    a.hp = Math.max(0, a.hp - a.loss + block)
    a.weak = a.nextWeak
    if (a.hp === 0 && !a.saved) {
      if (a.w === 'w4_valkyrie') {
        a.hp = 1
        kitWard(a, a.maxHp * 0.08)
      } else if (a.fx.phoenix === 2 || (raid && A.includes(a) && usePotion('revive'))) {
        a.hp = Math.round(a.maxHp * 0.12)
        a.healing = 0
      }
      if (a.hp) a.saved = true
    }
    if (a.hp && a.fx.guard === 2 && !a.guardUsed && frac03(a) < 0.35) {
      a.guardUsed = true
      kitWard(a, 0.06 * a.maxHp)
    }
    heal03(a, a.healing, r)
    a.dead = !a.hp
    a.shield = a.ward > 0
  }
  if (b.trace) {
    b.trace.push(
      hits.map(({ a, d, amount, details: h }) => {
        const pct = (x) => Math.round(x * 100) + '%'
        let caption = (a.name || 'Босс') + ' → ' + (d.name || 'Босс') + ' · ' + amount
        if (h)
          caption +=
            ' (ATK ' +
            h.atk +
            ' × стихия ' +
            h.element +
            (h.ult ? ' × ульта 1,55' : '') +
            (h.cm > 1 ? ' × крит ' + h.cm.toFixed(2) : '') +
            ' × усиление ' +
            pct(1 + h.outgoing) +
            ' × после защиты ' +
            pct(1 - h.D) +
            (h.surge ? ' × волна 0,75' : '') +
            ')'
        else if (a.card) caption += ' (дополнительный удар по фронту)'
        return caption
      }),
    )
  }
  return hits
}
