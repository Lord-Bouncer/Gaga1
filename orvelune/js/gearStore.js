const kitPrices = [0, 12, 24, 44, 72]
function kitShop() {
  box35.close()
  hideModal('cardModal')
  shopSection = 'kits'
  state.battleTab = 'shop'
  switchTab('battle')
}
function forgeItem(id) {
  const m = kitBy.get(id)
  if (!m) return
  const a = kitBook(m),
    free =
      !m.slot && m.rank === 1 && progress().starter.length < 3 && !progress().starter.includes(id) && !a.owned
  const cost = free ? 0 : kitPrices[m.rank]
  if (kitCopies(m).length >= 3 || cost > state.kit.marks) return
  atomic03(() => {
    state.kit.marks -= cost
    if (free) progress().starter.push(id)
    const data = { paid: cost, stars: 1, equippedBy: null }
    if (a.owned) a.extra.push(data)
    else Object.assign(a, data, { owned: true, extra: [] })
  })
  renderActiveView()
}
function kitStore(tabs, weapons) {
  return `<div class="bt-shop"><div class="stockTabs">${tabs}</div><div class="bt-shop-list"><p class="stockTime">Кузница · ${state.kit.marks} ✧ · ${3 - progress().starter.length} бесплатных оружия I</p>${(weapons
    ? arsenal
    : kitItems
  )
    .map((m) => {
      const n = kitCopies(m).length,
        free =
          !n && weapons && m.rank === 1 && progress().starter.length < 3 && !progress().starter.includes(m.id)
      return `<article class="stockRow">${weapons ? armArt(m, 'stockArt') : kitMini(m, null)}<div>${m.name}<small>${gradeW[m.rank]} · ${weapons ? m.effect : kitSets.find((s) => s[0] === m.set)[3]} · ${n}/3</small></div><button class="bt-buy" onclick="forgeItem('${m.id}')" ${n === 3 || (!free && state.kit.marks < kitPrices[m.rank]) ? 'disabled' : ''}>${n === 3 ? 'Лимит' : free ? 'Выбрать' : kitPrices[m.rank] + ' ✧'}</button></article>`
    })
    .join('')}</div></div>`
}
