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
function renderBossVisual(m,floor,power){return renderTowerMobCard(m,power)}
function towerBonus(cfg){
 return cfg.mode==='tower'?1+Math.max(0,cfg.td.floor-100)*0.018:1
}
function renderTowerSub(box){
 const f=state.tower.floor,t=getTowerFloorData(f),i=t.biomeIdx,boss=BOSSES_DB[i], last=Math.ceil(f/10)*10
 const nodes=Array.from({length:5},(_,k)=>Math.max(last-9,Math.min(f-2,last-4))+4-k)
 box.innerHTML=`<div class="path"><div class="land" style="background-position:${i%5*25}% ${i<5?0:100}%"></div>
 <header>${regions[i][0]}<small>Цикл ${Math.ceil(f/100)} · Рекорд ${state.tower.maxFloor}</small></header>
 <div class="guardian">${beastArt(boss)}<b>${boss.name} · ${last}</b></div>
 <div class="trail"><svg viewBox="0 0 300 300" preserveAspectRatio="none"><path d="M150 30 C250 30 277 83 220 90 S10 102 80 150 S295 170 215 210 S30 220 105 270" stroke="#f6daff" stroke-width="3" fill="none"/></svg>
 ${nodes.map((n,k)=>`<span class="${n===f?'here':n<f?'done':''}" style="left:${[50,73,27,72,35][k]}%;top:${10+k*20}%">${n}</span>`).join('')}</div>
 <footer><strong>${t.isBoss?'Босс · ':f%5===0?'Элита · ':''}Этаж ${f}</strong>
 <small>${stat('swords',formatNum(t.totalPow))} · ${stat('coin','+'+formatNum(t.rewardCoins))} · ${stat('xp','+'+t.rewardXp+' XP')}${t.rewardPack?' · Пак '+t.rewardPack:''}${t.rewardItem?renderPotionIconImg(t.rewardItem,22):''}</small>
 <button class="btn btn-primary" onclick="openBattlePrep('tower',${f})">В бой</button></footer></div>`
}
