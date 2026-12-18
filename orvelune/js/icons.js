    // =========================================================================
    // 1. ВЕКТОРНЫЕ SVG-ИКОНКИ И 5 СТИХИЙ
    // =========================================================================
    const SVG_PATHS = {
      coin: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v10M9.5 9.5C9.5 8.4 10.6 8 12 8s2.5.4 2.5 1.5S13.4 11 12 11s-2.5.5-2.5 1.7S10.6 14.5 12 14.5s2.5-.5 2.5-1.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      bolt: '<path d="M13 2L4.5 13h6.5L10 22l9.5-11.5H13L13 2z" fill="currentColor"/>',
      swords: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5L18 3h3v3l-8.5 8.5M5 19l6-6M4 20l4-4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      crown: '<path d="M3 18h18l-1.5-11-4.5 4.5L12 5l-3 6.5L4.5 7 3 18zM4 21h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>',
      roulette: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>',
      wrench: '<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      gear: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
      pack: '<rect x="5" y="2.5" width="14" height="19" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M5 7h14M5 17h14M12 9.5l2.2 2.5L12 14.5 9.8 12 12 9.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
      cards: '<rect x="4" y="5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M9 5V4a2 2 0 012-2h7a2 2 0 012 2v13a2 2 0 01-2 2h-1" fill="none" stroke="currentColor" stroke-width="1.9"/>',
      wheel: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6" stroke="currentColor" stroke-width="1.6"/>',
      user: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
      trophy: '<path d="M6 4h12v5a6 6 0 01-12 0V4zM6 6H3v2a3 3 0 003 3M18 6h3v2a3 3 0 01-3 3M12 15v4M8 20h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      star: '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
      check: '<path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
      arrowRight: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
      arrowUp: '<path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
      spark: '<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" fill="currentColor"/>',
      el_fire: '<path d="M12 2c1.5 3.2 5 5.4 5 10a5 5 0 01-10 0c0-2.5 1.2-4.6 2.5-6.2.2 1.6 1 2.7 1.9 3.2C11 6.5 11.2 4 12 2z" fill="currentColor"/>',
      el_water: '<path d="M12 2.5C12 2.5 5.5 9.8 5.5 14.5a6.5 6.5 0 0013 0C18.5 9.8 12 2.5 12 2.5z" fill="currentColor"/>',
      el_nature: '<path d="M19 4C11 4 5 8.5 5 16c0 1.4.4 2.7 1 3.8 1.5-2.6 4.4-5.2 8.5-7.3-3.2 2.5-5.4 5-6.6 7.5 1.1.3 2.2.5 3.4.5 5.4 0 8.7-4.5 8.7-12.5 0-1.4-.3-2.8-1-4z" fill="currentColor"/>',
      el_light: '<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      el_dark: '<path d="M19.5 14.5A7.5 7.5 0 019.5 4.5a7.5 7.5 0 1010 10z" fill="currentColor"/>',
      tower: '<path d="M6 21V7l2-2V3h2v2h4V3h2v2l2 2v14H6zM10 21v-5a2 2 0 014 0v5M9 10h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      potion: '<path d="M9 3h6M10 3v4.5L5.5 15a4 4 0 003.4 6h6.2a4 4 0 003.4-6L14 7.5V3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      heart: '<path d="M12 20.5s-7.5-4.8-9-9.2C1.8 7.8 4.4 4.5 7.8 4.5c2 0 3.4 1.1 4.2 2.4.8-1.3 2.2-2.4 4.2-2.4 3.4 0 6 3.3 4.8 6.8-1.5 4.4-9 9.2-9 9.2z" fill="currentColor"/>',
      shield: '<path d="M12 3l8 3.5v5.5c0 5-3.4 8.2-8 9.5-4.6-1.3-8-4.5-8-9.5V6.5L12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      phoenix: '<path d="M12 3c2 3 5 4 7 3-1 3-3 5-5 6 2 1 4 3 4 6-3-1-5-2-6-4-1 2-3 3-6 4 0-3 2-5 4-6-2-1-4-3-5-6 2 1 5 0 7-3z" fill="currentColor"/>'
    };

    function ico(name, size = 15, color = 'currentColor') {
      return `<span class="ico-svg" style="width:${size}px;height:${size}px;color:${color};"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${SVG_PATHS[name] || ''}</svg></span>`;
    }

    const ELEMENTS = {
      fire:   { id: 'fire',   name: 'Огонь',   color: '#f97316', icon: 'el_fire',   beats: 'nature' },
      nature: { id: 'nature', name: 'Природа', color: '#10b981', icon: 'el_nature', beats: 'water'  },
      water:  { id: 'water',  name: 'Вода',    color: '#38bdf8', icon: 'el_water',  beats: 'fire'   },
      light:  { id: 'light',  name: 'Свет',    color: '#fde047', icon: 'el_light',  beats: 'dark'   },
      dark:   { id: 'dark',   name: 'Тьма',    color: '#c084fc', icon: 'el_dark',   beats: 'light'  }
    };
    const ELEMENT_KEYS = Object.keys(ELEMENTS);

    function getElementMult(atkEl, defEl) {
      if (ELEMENTS[atkEl]?.beats === defEl) return 1.25;
      if (ELEMENTS[defEl]?.beats === atkEl && atkEl !== 'light' && atkEl !== 'dark') return 0.85;
      return 1.0;
    }

    function initStaticIcons() {
      document.getElementById('btnTopHof').innerHTML = ico('crown', 15, 'var(--gold)');
      document.getElementById('rouletteBtn').innerHTML = ico('roulette', 15, 'var(--text-main)') + '<span class="dot-badge" id="rouletteDot"></span>';
      document.getElementById('btnTopCheat').innerHTML = ico('wrench', 14, 'var(--gold)');
      document.getElementById('btnTopSettings').innerHTML = ico('gear', 15, 'var(--text-main)');

      document.getElementById('idleTitleRow').innerHTML = ico('spark', 13, 'var(--gold)') + ' Пассивный доход';
      document.getElementById('dockTitleRow').innerHTML = ico('pack', 14, 'var(--gold)') + ' Твои паки';
      document.getElementById('upgArrowIcon').innerHTML = ico('arrowRight', 21, 'var(--gold)');
      document.getElementById('upgTitleHead').innerHTML = ico('wheel', 17, 'var(--gold)') + ' Апгрейдер карт';

      const navItems = [
        { id: 'home', icon: 'tower', label: 'Дом' },
        { id: 'inventory', icon: 'cards', label: 'Карты' },
        { id:'packs', icon:'spark', label:'Призыв' },
        { id: 'battle', icon: 'swords', label: 'Бой' },
        { id: 'profile', icon: 'user', label: 'Профиль', dot: true }
      ];
      document.getElementById('bottomNav').innerHTML = navItems.map(n => `
        <button class="nav-btn ${n.id === 'packs' ? 'active' : ''}" data-tab="${n.id}" onclick="switchTab('${n.id}')">
          ${ico(n.icon, 24)}
          <span>${n.label}</span>
          ${n.dot ? '<span class="dot-badge" id="profNavDot" style="top:5px;right:14px;"></span>' : ''}
        </button>`).join('');

      document.getElementById('profileSubTabs').innerHTML = `
        <button class="sub-tab-btn active" id="profTabMain" onclick="switchProfileTab('main')">${ico('user', 13)} Профиль</button>
        <button class="sub-tab-btn" id="profTabHof" onclick="switchProfileTab('hof')">${ico('crown', 13)} Топы</button>
        <button class="sub-tab-btn" id="profTabAch" onclick="switchProfileTab('ach')">${ico('trophy', 13)} Ачивки</button>
        <button class="sub-tab-btn" id="profTabStars" disabled onclick="switchProfileTab('stars')">${ico('star', 13)} Stars</button>
      `;
    }

    function ensureOrnateCorners(el, sizeCls = 'ornate-md') {
      if (!el) return;
      el.classList.add(sizeCls);
      if (el.querySelector(':scope > .orn-c')) return;
      ['c-tl', 'c-tr', 'c-bl', 'c-br'].forEach(pos => {
        const s = document.createElement('span');
        s.className = `orn-c ${pos}`;
        s.setAttribute('aria-hidden', 'true');
        el.appendChild(s);
      });
    }

    function initOrnateCorners() {
      ensureOrnateCorners(document.querySelector('.topbar'), 'ornate-md');
      ensureOrnateCorners(document.querySelector('.idle-card'), 'ornate-md');
      ensureOrnateCorners(document.getElementById('stageBox'), 'ornate-lg');
      ensureOrnateCorners(document.querySelector('.pack-dock'), 'ornate-md');
      ensureOrnateCorners(document.getElementById('stageOpenBtn'), 'ornate-btn');
      ensureOrnateCorners(document.getElementById('stageBuyBtn'), 'ornate-btn');
      ensureOrnateCorners(document.getElementById('claimBtn'), 'ornate-btn-sm');
      ensureOrnateCorners(document.getElementById('openX5Btn'), 'ornate-btn-sm');
      ensureOrnateCorners(document.getElementById('openX10Btn'), 'ornate-btn-sm');
      ensureOrnateCorners(document.getElementById('buyX5Btn'), 'ornate-btn-sm');
    }
    function ornCornersHTML() {
      return '<span class="orn-c c-tl"></span><span class="orn-c c-tr"></span><span class="orn-c c-bl"></span><span class="orn-c c-br"></span>';
    }

    function renderRankBadgeImg(leagueId, size = 64, color = '#e5b94c') {
      const num = leagueId + 1;
      return `
        <div class="rank-emblem-box" style="width:${size}px;height:${size}px;--rk-col:${color};">
          <img src="rank_${num}.webp" alt="Rank ${num}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
          <div class="rank-emblem-fb" style="width:${Math.round(size * 0.82)}px;height:${Math.round(size * 0.82)}px;">
            ${ico('trophy', Math.round(size * 0.44), color)}
          </div>
        </div>`;
    }

