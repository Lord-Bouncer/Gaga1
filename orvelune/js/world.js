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
 return guildBuff(cfg.mode)*(cfg.mode==='tower'?1+Math.max(0,cfg.td.floor-100)*0.018:1)
}
