    function openHallOfFameQuick() { state.profileTab = 'hof'; switchTab('profile'); }
    function switchProfileTab(tab) { SoundFX.click(); state.profileTab = ['hof','ach'].includes(tab)?tab:'main'; renderProfileView(); saveState(); }
    function setHofCategory(cat) { SoundFX.click(); state.hofCategory = cat; renderProfileView(); saveState(); }
    function getMyDisplayName() { const u = tg?.initDataUnsafe?.user; return u ? String([u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || 'Игрок').replace(/[<>]/g,'') : 'Ты (Игрок)'; }
    function getAchProgress(a) {
      if(a.read)return a.read();switch(a.type){
       case 'packs':return state.stats.packsOpened
       case 'wins':return state.arena.wins
       case 'tower':return state.tower.maxFloor
       case 'upg':return state.stats.upgWins
       case 'unique':return getUniqueCount()
       case 'stars':return CARDS_DB.reduce((n,c)=>n+(state.owned[c.id]?starCount(c):0),0)
       case 'rare':return CARDS_DB.filter(c=>state.owned[c.id]&&c.rank===a.rank).length
       default:return 0
      }
    }
    function hasUnclaimedAch() { return ACHIEVEMENTS.some(a => !state.claimedAchievements[a.id] && getAchProgress(a) >= a.target); }
    function claimAch(id) {
      const a = ACHIEVEMENTS.find(x => x.id === id);
      if (!a || state.claimedAchievements[id] || getAchProgress(a) < a.target) return;
      state.claimedAchievements[id] = true; state.coins += a.coins;
      if (a.pack) state.packInventory[a.pack] = (state.packInventory[a.pack] || 0) + 1;
      SoundFX.win(); haptic('success'); showToast(`+${formatNum(a.coins)} монет${a.pack ? ` + Пак ${a.pack}` : ''}`);
      saveState(); renderActiveView();
      const confirmation=byId('awardNotice')
      if(confirmation)confirmation.textContent='Получено · '+a.title
    }
    function renderProfileView() {
      ['Main', 'Hof', 'Ach', 'Stars'].forEach(k => document.getElementById('profTab' + k).classList.toggle('active', k.toLowerCase() === state.profileTab));
      const box = document.getElementById('profileSubContent');

      const main=state.profileTab==='main',banner=byId('profileArt')
      const screen=[state.profileTab,state.hofCategory,achievementGroup].join('/')
      const offset=box.dataset.screen===screen?box.scrollTop:0
      box.dataset.screen=screen
      banner.dataset.tab=state.profileTab
      if(!banner.firstChild)banner.innerHTML=`<img class="coverArt" alt=""><img class="coverLogo" src="art/royal/wordmark.svg" alt="ORVELUNE"><button aria-label="Назад" onclick="routeBack()">‹</button>`
      const cover=banner.querySelector('.coverArt')
      if(cover)cover.src=state.profileTab==='hof'?'art/dawn/24.webp':'art/queen.webp'
      if (main) {
        const maxed=state.level>=100,cap=getXpForNextLevel(state.level)
        const lg=getLeagueByTrophies(),count=getUniqueCount()
        box.innerHTML=`<section class="passport"><button class="medal" aria-label="Изменить аватар" onclick="openSettingsModal()">${accountPortrait()}</button><div><strong title="${safeText(getMyDisplayName())}">${safeText(getMyDisplayName())}</strong>
        <div class="duelhead"><span>Ур. ${state.level}</span>${stat('xp',maxed?'MAX':formatNum(state.xp)+' / '+formatNum(cap)+' XP')}</div>
        <progress aria-label="Опыт уровня" value="${maxed?1:state.xp}" max="${maxed?1:cap}"></progress></div></section>
        <div class="records"><button onclick="switchTab('inventory')">${navigationEmblem("inventory")} Коллекция <b>${count} / ${CARDS_DB.length}</b></button>
        <button onclick="switchTab('battle');switchBattleTab('arena')">${navigationEmblem("battle")} Победы <b>${state.arena.wins}</b></button>
        <button onclick="switchTab('battle');switchBattleTab('tower')">${navigationEmblem("home")} Этаж <b>${state.tower.floor}</b></button></div>
        <button class="leagueSeal" onclick="passportLeague()">${renderRankBadgeImg(lg.id,92)}<span>${lg.name}　${stat('trophy',state.arena.trophies)}</span></button>
        <details class="profileMore"><summary>Подробнее</summary><div class="numbers">${metric('swords','Отряд',formatCompact(getSquadPower()))}${metric('pack','Открыто',state.stats.packsOpened)}${metric('star','Апгрейды',state.stats.upgWins)}${metric('income','В час',formatCompact(getIncomePerHour()))}</div>
        </details><div class="actions"><button class="btn" onclick="openSettingsModal()">${ico('gear')} Настройки</button><button class="btn" onclick="switchProfileTab('ach')">Награды ›</button></div>
        <details><summary>Управление прогрессом</summary><button class="btn btn-danger" onclick="resetDemo()">Сбросить прогресс</button></details>`
      } else if (state.profileTab === 'hof') {
        const tabs={unique:['Карты','Уникальные героини без дублей','cards'],season:['Сезон','Кубки арены в этом сезоне','trophy'],alltime:['Пик','Рекорд кубков арены за всё время','crown'],tower:['Башня','Высший пройденный этаж','tower'],power:['Сила','Сила текущего отряда','swords']}
        const cat=Object.hasOwn(tabs,state.hofCategory)?state.hofCategory:'unique'
        const list = [
          ...HOF_RIVALS.map(r => ({ ...r, isMe: false })),
          {
            name: getMyDisplayName(), tag: 'ВЫ', level: state.level,
            season: state.arena.trophies,
            alltime: Math.max(state.arena.peakTrophies, state.arena.trophies),
            tower: state.tower.maxFloor,
            power: getSquadPower(),
            unique: getUniqueCount(),
            isMe: true
          }
        ];
        list.sort((a, b) => b[cat] - a[cat]);
        const myPlace = list.findIndex(x => x.isMe) + 1;
        const fmt=it=>stat(tabs[cat][2],formatNum(it[cat]))
        box.innerHTML=`<h2>Зал славы</h2>
          <div class="hof-filters">${Object.entries(tabs).map(([id,t])=>`<button class="btn ${id===cat?'btn-primary':''}" onclick="setHofCategory('${id}')">${t[0]}</button>`).join('')}</div>
          <div class="scorebox">${tabs[cat][1]}<small>Твоё место #${myPlace} · Тестовый рейтинг</small></div>
          <div class="podium">${[1,0,2].filter(i=>list[i]).map(i=>{
            const player=list[i]
            return `<div class="place-${i+1} ${player.isMe?'mine':''}">
              ${i===0?relic('crown'):''}
              <div class="medal">${player.isMe?accountPortrait():renderCharacterArt(CARDS_DB[(i*7+3)%CARDS_DB.length])}<b>${i+1}</b></div>
              <strong>${player.isMe&&player.name!=='Ты (Игрок)'?'Вы · ':''}${safeText(player.name)}</strong>${fmt(player)}</div>`
          }).join('')}</div><div class="hof-list">${list.map((p, i) => i<3?"":`<div class="hof-row ${p.isMe ? 'is-me' : ''} ${i === 0 ? 'top1' : ''}"><div class="hof-rank">#${i+1}</div><div class="hof-avatar">${p.isMe ? accountPortrait() : renderCharacterArt(CARDS_DB[(i*7+3)%CARDS_DB.length])}</div><div style="flex:1;min-width:0;"><div style="font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${safeText(p.name)} ${p.isMe?'<span style="color:var(--gold-bright);font-size:10px;">(ВЫ)</span>':''}</div><div style="font-size:10px;color:var(--text-dim);">Ур. ${p.level}</div></div><div style="font-size:12px;font-weight:900;color:var(--gold);display:inline-flex;align-items:center;gap:4px;">${fmt(p)}</div></div>`).join('')}</div>`;
      } else if (state.profileTab === 'ach') {
        renderHonours(box)
      }
      box.scrollTop=offset
      box.querySelectorAll('.hof-filters button').forEach(btn=>btn.setAttribute('aria-pressed',btn.classList.contains('btn-primary')))
      document.querySelectorAll('#profileSubTabs button').forEach(btn=>btn.setAttribute('aria-pressed',btn.classList.contains('active')))
    }
let achievementGroup=''
function renderHonours(box){
 const records=ACHIEVEMENTS.map((a,i)=>{
   const done=!!state.claimedAchievements[a.id],cur=done?a.target:Math.min(getAchProgress(a),a.target)
   return {a,i,cur,done,ready:!done&&cur>=a.target}
 })
 const total=records.filter(r=>r.done||r.ready).length
 const entries=records.filter(r=>!achievementGroup||r.a.type===achievementGroup)
 entries.sort((a,b)=>b.ready-a.ready||a.done-b.done||a.a.target-b.a.target)
 box.innerHTML=`<div class="goals">${ico('trophy',40)}<span>Достижения</span><progress aria-label="Выполнено достижений" max="${records.length}" value="${total}"></progress>${total} / ${records.length}</div>
 <span role="status" id="awardNotice"></span><select class="groupChoice" aria-label="Категория достижений" onchange="achievementGroup=this.value;renderProfileView()"><option value="">Все достижения</option>${Object.entries(journeys).map(([k,[name]])=>`<option value="${k}" ${achievementGroup===k?'selected':''}>${name}</option>`).join('')}</select>
 <div class="ach-list">${entries.map(({a,i,cur,done,ready})=>`<article class="honour ${done?'complete':ready?'earned':''}">
 ${achievementMedal(i)}
 <section><strong>${a.title}</strong><small>${a.desc}</small><div class="track"><progress max="${a.target}" value="${cur}"></progress>${cur}/${a.target}</div>
 <div class="loot">${stat('coin','+'+formatNum(a.coins))} ${a.pack?`<span class="rewardPack">${renderPackVisual({id:a.pack})}</span> Пак ${a.pack}`:''}</div></section>
 ${done?'<span class="seal" aria-label="Получено">✓ <small>Получено</small></span>':ready?`<button class="btn btn-primary" onclick="claimAch('${a.id}')">Забрать</button>`:`<span>${Math.floor(cur/a.target*100)}%</span>`}</article>`).join('')}</div>`
}
// Bounding rectangles in the two 780px sprite sheets, including displaced rows.
const medalRects=[
 [20,7,123,144],[158,25,147,112],[328,22,125,121],[468,22,154,118],[634,5,132,146],
 [9,162,133,139],[170,172,126,129],[316,161,145,137],[479,160,133,142],[622,161,158,139],
 [6,334,143,115],[160,312,149,146],[318,316,138,136],[468,314,151,145],[628,322,145,131],
 [11,464,134,139],[158,473,151,120],[316,468,147,131],[475,461,143,147],[626,465,150,138],
 [9,613,139,153],[156,612,152,154],[312,611,158,151],[470,620,152,145],[628,607,144,157],
 [6,15,149,131],[171,4,128,143],[316,1,135,151],[468,10,151,135],[637,8,126,139],
 [3,167,148,126],[152,176,162,120],[318,165,144,135],[482,154,122,143],[623,162,149,134],
 [7,303,149,144],[168,305,137,139],[322,303,132,147],[472,308,134,140],[625,301,151,146],
 [9,465,150,117],[182,450,122,141],[312,452,151,138],[473,460,142,123],[623,457,157,128],
 [9,599,141,143],[161,594,150,148],[321,595,133,147],[469,606,144,122],[620,591,160,153]
]
function achievementMedal(i){
 if(i>=50)return armArt(arsenal[(i-50)%20],"insignia")
 const [x,y,w,h]=medalRects[i]||medalRects[0]
 return `<i class="insignia"><svg style="aspect-ratio:${w}/${h}" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><image href="art/medals${i<25?0:1}.webp" width="780" height="780"/></svg></i>`
}
