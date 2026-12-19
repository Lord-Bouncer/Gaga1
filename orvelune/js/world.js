const regions=[
 ['Лазурное побережье','Рифик','Тритон','Мимик','Рыцарь рифа','Таласс','water'],
 ['Изумрудный лес','Боровик','Шип','Сильфа','Леший','Элдар','nature'],
 ['Пепельная кальдера','Искра','Крылан','Гончая','Ронин','Феникс','fire'],
 ['Ледяная цитадель','Сова','Йети','Гадюка','Мамонт','Борея','water'],
 ['Некрополь','Тень','Ворон','Волк','Страж могил','Мортис','dark'],
 ['Небесные острова','Карп','Тигр','Грифон','Часовой','Громокрыл','light'],
 ['Янтарные дюны','Кобра','Скарабей','Акула','Анубис','Солярис','fire'],
 ['Бездна','Медуза','Морок','Зрачок','Жнец','Кракен','dark'],
 ['Храм созвездий','Мотылёк','Гримуар','Лис','Латы','Око вечности','nature'],
 ['Престол богов','Змей','Овен','Цилинь','Паладин','Арбитр','light']
]
const creatures=regions.map(([zone,...row],i)=>{
 BIOMES[i].name=zone
 return row.slice(0,5).map((name,k)=>({id:i+'-'+k,name,element:k===1?'water':k===2?'fire':row[5],zone:i,k}))
})
const BOSSES_DB=creatures.map(row=>row[4])
function beastArt(m){
 return `<span class="creature" style="background-image:url(art/beasts${Math.floor(m.zone/5)}.webp);background-position:${m.k*25}% ${m.zone%5*25}%"></span>`
}
function renderTowerMobCard(m,power){
 return `<div class="monster tier${m.k}">${beastArt(m)}<b>${m.name}</b><small>${ico(ELEMENTS[m.element].icon,12)} ${formatCompact(power)}</small></div>`
}
function renderBossVisual(m,floor,power){
 return `<div class="bt-boss-card" role="img" aria-label="${m.name}, этаж ${floor}">
   <span class="bt-boss-card-art">${beastArt(m)}</span>
   <span class="bt-boss-card-crown">${ico('crown',12,'#f5cf70')}</span>
   <span class="bt-boss-card-name">${m.name}</span>
   <span class="bt-boss-card-floor">Этаж ${floor}</span>
   <span class="bt-boss-card-pow">${ico('swords',9)} ${formatCompact(power)}</span>
 </div>`;
}
function towerBonus(cfg){
 return cfg.mode==='tower'?1+Math.max(0,cfg.td.floor-100)*0.018:1
}
const TOWER_NODE_POS=[[50,88],[30,71],[52,55],[72,37],[57,19]]
const TOWER_PATH='M50 105.6 C40 101 24 94 30 85.2 C36 76 46 74 52 66 C58 58 68 52 72 44.4 C76 37 63 29 57 22.8'
function renderTowerSub(box){
 const f=state.tower.floor,t=getTowerFloorData(f),i=t.biomeIdx,boss=BOSSES_DB[i],last=Math.ceil(f/10)*10
 const zoneStart=last-9,zoneEnd=last
 const anchor=Math.min(zoneEnd-4,Math.max(zoneStart,f-2))
 const nodes=Array.from({length:5},(_,k)=>anchor+k).filter(n=>n>=zoneStart&&n<=zoneEnd)
 box.innerHTML=`<div class="bt-tower">
  <header class="bt-tower-head">
    <div class="bt-tower-title"><span class="bt-kicker">Локация</span><h3>${regions[i][0]}</h3></div>
    <div class="bt-tower-cycle"><span>Цикл ${Math.ceil(f/100)}</span><span>Рекорд ${state.tower.maxFloor}</span></div>
  </header>
  <div class="bt-map">
    <div class="bt-map-art" style="background-position:${i%5*25}% ${i<5?0:100}%"></div>
    <div class="bt-map-veil"></div>
    <svg class="bt-map-path" viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
      <path class="bt-path-line" d="${TOWER_PATH}"/>
      <path class="bt-path-spark" d="${TOWER_PATH}"/>
    </svg>
    <div class="bt-nodes">${nodes.map((n,k)=>{
      const pos=TOWER_NODE_POS[k]||[50,50]
      const cls=n===f?'is-current':n<f?'is-done':'is-future'
      return `<span class="bt-node ${cls} ${n%10===0?'summit':n%5===0?'elite':''}" style="--x:${pos[0]}%;--y:${pos[1]}%" aria-label="Этаж ${n}${n===f?', текущий':''}"><b>${n}</b>${n%5===0?'<i>'+ico(n%10===0?'crown':'swords',15)+'</i>':''}</span>`
    }).join('')}</div>
    <div class="bt-boss-preview">
      <span class="bt-boss-label">Босс зоны</span>
      <div class="bt-boss-portrait">${beastArt(boss)}</div>
      <div class="bt-boss-caption"><b>${boss.name}</b><span>Этаж ${last}</span></div>
    </div>
  </div>
  <footer class="bt-tower-foot">
    <div class="bt-floor-info">
      <div class="bt-floor-line"><span class="bt-floor-tag">${t.isBoss?'Босс':f%5===0?'Элита':'Этаж'}</span><strong>${f}</strong></div>
      <div class="bt-floor-stats">
        <span>${ico('swords',11)} ${formatNum(t.totalPow)}</span>
        <span>${ico('coin',11)} +${formatNum(t.rewardCoins)}</span>
        <span>${ico('xp',11)} +${t.rewardXp}</span>
        ${t.rewardPack?`<span class="bt-floor-pack">Пак ${t.rewardPack}</span>`:''}
        ${t.rewardItem?`<span class="bt-floor-item">${renderPotionIconImg(t.rewardItem,18)}</span>`:''}
      </div>
    </div>
    <button class="bt-cta bt-cta-lg" onclick="openBattlePrep('tower',${f})">В бой</button>
  </footer>
 </div>`
}
