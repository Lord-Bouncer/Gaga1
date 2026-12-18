    function openHallOfFameQuick() { state.profileTab = 'hof'; switchTab('profile'); }
    function switchProfileTab(tab) { SoundFX.click(); state.profileTab = tab; renderProfileView(); }
    function setHofCategory(cat) { SoundFX.click(); state.hofCategory = cat; renderProfileView(); }
    function getMyDisplayName() { const u = tg?.initDataUnsafe?.user; return u ? String([u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || 'Игрок').replace(/[<>]/g,'') : 'Ты (Игрок)'; }
    function getAchProgress(a) { return a.type === 'packs' ? state.stats.packsOpened : (a.type === 'wins' ? state.arena.wins : (a.type === 'tower' ? state.tower.maxFloor : state.stats.upgWins)); }
    function hasUnclaimedAch() { return ACHIEVEMENTS.some(a => !state.claimedAchievements[a.id] && getAchProgress(a) >= a.target); }
    function claimAch(id) {
      const a = ACHIEVEMENTS.find(x => x.id === id);
      if (!a || state.claimedAchievements[id] || getAchProgress(a) < a.target) return;
      state.claimedAchievements[id] = true; state.coins += a.coins;
      if (a.pack) state.packInventory[a.pack] = (state.packInventory[a.pack] || 0) + 1;
      SoundFX.win(); haptic('success'); showToast(`+${formatNum(a.coins)} монет${a.pack ? ` + Пак ${a.pack}` : ''}`);
      saveState(); renderActiveView();
    }
    function renderProfileView() {
      ['Main', 'Hof', 'Ach', 'Stars'].forEach(k => document.getElementById('profTab' + k).classList.toggle('active', k.toLowerCase() === state.profileTab));
      const box = document.getElementById('profileSubContent');

      if (state.profileTab === 'main') {
        const nextXp = getXpForNextLevel(state.level), pct = Math.min(100, Math.round((state.xp / nextXp) * 100)), name = getMyDisplayName();
        box.innerHTML = `
          <div class="profile-hero">
            <div style="display:flex;align-items:center;gap:11px;"><div class="avatar-circle">${renderCharacterArt(favorite())}</div><div><div style="font-size:15px;font-weight:900;">${name}</div><div style="font-size:12px;font-weight:800;color:var(--gold-bright);">LVL ${state.level} • ${getLevelTitle(state.level)}</div></div></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;"><span>Опыт до LVL ${Math.min(100, state.level + 1)}</span><span>${formatNum(state.xp)} / ${formatNum(nextXp)} XP</span></div>
            <div class="xp-bar-bg"><div class="xp-bar-fill" style="width:${pct}%;"></div></div>
          </div>
          <div class="league-profile">${renderRankBadgeImg(getLeagueByTrophies().id,64)} ${getLeagueByTrophies().name} · Этаж ${state.tower.floor}</div><div class="stats-grid" style="margin-top:10px;">
            <div class="stat-box"><span class="stat-box-label">Собрано героинь</span><span class="stat-box-val">${getUniqueCount()} / ${CARDS_DB.length}</span></div>
            <div class="stat-box"><span class="stat-box-label">Открыто паков</span><span class="stat-box-val">${formatNum(state.stats.packsOpened)}</span></div>
            <div class="stat-box"><span class="stat-box-label">Побед на Арене</span><span class="stat-box-val" style="color:var(--emerald);">${state.arena.wins}</span></div>
            <div class="stat-box"><span class="stat-box-label">Успешных апгрейдов</span><span class="stat-box-val" style="color:var(--gold-bright);">${state.stats.upgWins}</span></div>
          </div>
          <button class="btn btn-secondary" style="width:100%;margin-top:10px;" onclick="openSettingsModal()">${ico('gear', 15)} Настройки анимации и звуков</button>
          <button class="btn btn-danger" style="width:100%;margin-top:8px;" onclick="resetDemo()">Сбросить прогресс</button>`;
      } else if (state.profileTab === 'hof') {
        const cat = ['season','alltime','tower','power'].includes(state.hofCategory) ? state.hofCategory : 'season';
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
        const fmt = (it) => {
          if (cat === 'season') return `${ico('trophy', 13, 'var(--gold)')} ${formatNum(it.season)}`;
          if (cat === 'alltime') return `${ico('crown', 13, 'var(--gold-bright)')} ${formatNum(it.alltime)}`;
          if (cat === 'tower') return `${ico('tower', 13, 'var(--ice)')} Эт. ${it.tower}`;
          return `${ico('swords', 13, 'var(--crimson-glow)')} ${formatCompact(it.power)}`;
        };
        box.innerHTML = `
          <div class="section-head" style="margin-bottom:8px;">
            <div>
              <div class="section-title">${ico('crown', 17, 'var(--gold)')} Зал Славы</div>
              <div class="section-sub">Твоё место: <b style="color:var(--gold-bright);">#${myPlace}</b> ${cat==='season' ? '• Тестовый рейтинг' : ''}</div>
            </div>
          </div>
          <div class="hof-filters">
            <button class="btn btn-sm ${cat==='season'?'btn-primary':'btn-secondary'}" style="padding:7px 4px;font-size:10px;" onclick="setHofCategory('season')">Сезон</button>
            <button class="btn btn-sm ${cat==='alltime'?'btn-primary':'btn-secondary'}" style="padding:7px 4px;font-size:10px;" onclick="setHofCategory('alltime')">Рекорд</button>
            <button class="btn btn-sm ${cat==='tower'?'btn-primary':'btn-secondary'}" style="padding:7px 4px;font-size:10px;" onclick="setHofCategory('tower')">Башня</button>
            <button class="btn btn-sm ${cat==='power'?'btn-primary':'btn-secondary'}" style="padding:7px 4px;font-size:10px;" onclick="setHofCategory('power')">Сила</button>
          </div>
          <div class="podium">${[1,0,2].map(i=>`<div><div class="medal">${renderCharacterArt(list[i].isMe?favorite():CARDS_DB[(i*7+3)%27])}<b>${i+1}</b></div>${list[i].name}</div>`).join('')}</div><div class="hof-list">${list.map((p, i) => `<div class="hof-row ${p.isMe ? 'is-me' : ''} ${i === 0 ? 'top1' : ''}"><div class="hof-rank">#${i+1}</div><div class="hof-avatar">${renderCharacterArt(p.isMe ? favorite() : CARDS_DB[(i*7+3)%27])}</div><div style="flex:1;min-width:0;"><div style="font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name} ${p.isMe?'<span style="color:var(--gold-bright);font-size:10px;">(ВЫ)</span>':''}</div><div style="font-size:10px;color:var(--text-dim);">LVL ${p.level} • ${getLevelTitle(p.level)}</div></div><div style="font-size:12px;font-weight:900;color:var(--gold);display:inline-flex;align-items:center;gap:4px;">${fmt(p)}</div></div>`).join('')}</div>`;
      } else if (state.profileTab === 'ach') {
        box.innerHTML = `<div class="ach-list">${ACHIEVEMENTS.map(a => {
          const cur = Math.min(getAchProgress(a), a.target), done = !!state.claimedAchievements[a.id], ready = !done && cur >= a.target;
          return `<div class="ach-card ${done ? 'claimed' : ''} ${ready ? 'ready' : ''}"><div><div style="font-size:13px;font-weight:800;">${a.title}</div><div style="font-size:11px;color:var(--text-dim);">${a.desc} (${cur}/${a.target})</div><div style="font-size:11px;color:var(--gold);font-weight:800;">+${formatNum(a.coins)} монет${a.pack ? ` + Пак ${a.pack}` : ''}</div></div><button class="btn btn-sm ${ready ? 'btn-primary' : 'btn-secondary'}" ${ready ? '' : 'disabled'} onclick="claimAch('${a.id}')">${done ? ico('check', 14, 'var(--emerald)') : (ready ? 'Забрать' : `${Math.round(cur/a.target*100)}%`)}</button></div>`;
        }).join('')}</div>`;
      } else {
        box.textContent = 'Покупки пока отключены';
      }
    }
