const riftLimit = 20
function restoreRift(src) {
  const count = (n, max) => (Number.isSafeInteger(n) && n >= 0 ? Math.min(n, max) : 0)
  return { shards: count(src?.shards, 99), misses: count(src?.misses, 19) }
}
function currentRift() {
  return state.rift
}
const urGroup = (p) => p.pityGroup === 'ur'
function actualWeights(p) {
  if (progress().oldPacks[p.id] > 0) return oldOdds[p.id]
  if (urGroup(p) && progress().ur === 11) return { UR: 100 }
  return p.id === 'SP' && state.rift.misses === 19 ? { SP: 100 } : p.weights
}
function pullGroup(p, rank) {
  let all = CARDS_DB.filter((c) => c.rank === rank && c.status !== 'inactive').sort((a, b) =>
    a.id.localeCompare(b.id, 'en'),
  )
  let pool = all.filter((c) => !state.owned[c.id])
  if (!pool.length) pool = all
  const q = progress(),
    old = q.oldPacks[p.id] > 0
  const goal = pool.find((c) => c.id === q.focus[rank] && !state.owned[c.id])
  if (!old && goal && ((p.id === rank && rank === 'SP') || (rank === 'UR' && urGroup(p))))
    return [{ card: goal, chance: 1 }]
  if (!old && p.id === 'S' && q.theme) {
    const [key, value] = q.theme.split('|')
    const theme = pool.filter((c) => String(key === 'race' ? c.raceId : c[key]) === value)
    if (theme.length) pool = theme
  }
  const wanted = old ? [] : pool.filter((c) => q.wish[rank]?.includes(c.id))
  return pool.map((card) => ({
    card,
    chance: wanted.length
      ? 0.5 / pool.length + (wanted.includes(card) ? 0.5 / wanted.length : 0)
      : 1 / pool.length,
  }))
}
function drawPackCard(p) {
  const rank = rollRank(actualWeights(p)),
    pool = pullGroup(p, rank)
  if (!pool.length) throw Error('Пустой ранг ' + rank)
  const q = progress()
  if (q.oldPacks[p.id] > 0) q.oldPacks[p.id]--
  else if (urGroup(p)) q.ur = rank === 'UR' ? 0 : q.ur + 1
  if (p.id === 'SP') state.rift.misses = rank === 'SP' ? 0 : state.rift.misses + 1
  let x = Math.random()
  return (pool.find((a) => (x -= a.chance) < 0) || pool.at(-1)).card
}
function riftDetails() {
  journey('wish')
}
