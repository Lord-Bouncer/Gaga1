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
        { id: 'guild', icon: 'shield', label: 'Гильдия', dot: true }
      ];
      document.getElementById('bottomNav').innerHTML = navItems.map(n => `
        <button class="nav-btn ${n.id === 'packs' ? 'active' : ''}" data-tab="${n.id}" onclick="navTo('${n.id}')">
          ${navigationEmblem(n.id)}
          <span>${n.label}</span>
          ${n.dot ? '<span class="dot-badge" id="guildNavDot" style="top:5px;right:14px;"></span>' : ''}
        </button>`).join('');

      document.getElementById('profileSubTabs').innerHTML = `
        <button class="sub-tab-btn active" id="profTabMain" onclick="switchProfileTab('main')">${ico('user', 13)} Профиль</button>
        <button class="sub-tab-btn" id="profTabHof" onclick="switchProfileTab('hof')">${ico('crown', 13)} Топы</button>
        <button class="sub-tab-btn" id="profTabAch" onclick="switchProfileTab('ach')">${ico('trophy', 13)} Награды</button>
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
          <img loading="lazy" decoding="async" src="rank_${num}.webp" alt="Rank ${num}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
          <div class="rank-emblem-fb" style="width:${Math.round(size * 0.82)}px;height:${Math.round(size * 0.82)}px;">
            ${ico('trophy', Math.round(size * 0.44), color)}
          </div>
        </div>`;
    }

Object.assign(SVG_PATHS,{
 coin:'<circle cx="12" cy="12" r="11" fill="#ffdd69" stroke="#b65c19"/><circle cx="12" cy="12" r="8" fill="#da8520" stroke="#fff4b1"/><path d="M12 4L14 10L20 12L14 14L12 20L10 14L4 12L10 10Z" fill="#fff9ba"/>',
 xp:'<path d="M12 1L22 9L12 23L2 9Z" fill="#b46bff" stroke="#f6cbff"/><path d="M2 9H22L12 23Z" fill="#7f46f1"/><path d="M12 1L16 9L12 23L8 9Z" fill="#efceff"/>',
 energy:'<path d="M13 1L3 14H11L9 23L21 9H13Z" fill="#ffcc39" stroke="#fff6a9"/>',
 income:'<path d="M2 6V18C2 23 22 23 22 18V6Z" fill="#e58516" stroke="#ffd971"/><path d="M2 10Q12 16 22 10M2 14Q12 20 22 14" stroke="#fff493" fill="none"/><ellipse cx="12" cy="6" rx="10" ry="4" fill="#ffda54" stroke="#fff8b6"/>',
 heart:SVG_PATHS.heart.replace('currentColor','#ff557a'),
 swords:SVG_PATHS.swords.replaceAll('currentColor','#ff957e')
})
SVG_PATHS.bolt=SVG_PATHS.energy

// Enamel miniatures for the lobby. Shared gradients are defined once.
function relic(name){

 const paths={

 crown:'<path d="M9 19L21 30L32 12L43 30L55 19L50 44Q32 53 14 44Z"/><path d="M14 39Q32 48 50 39V46Q32 55 14 46Z"/><path d="M32 22L39 32L32 42L25 32Z" fill="#b10b51"/><circle cx="32" cy="12" r="4"/><circle cx="10" cy="18" r="3"/><circle cx="54" cy="18" r="3"/>',
 chest:'<path d="M10 28Q10 14 22 14H42Q54 14 54 28V46L48 51H16L10 46Z" fill="#96204a" stroke-width="3"/><path d="M8 27H56V33H8ZM16 16H21V49H16ZM43 16H48V49H43Z"/><path d="M32 20L40 31L32 42L24 31Z" fill="#35deff" stroke-width="3"/>',
 star:'<path d="M32 2L38 24L61 32L38 39L32 62L26 39L3 32L26 24Z"/><path d="M32 16L38 32L32 48L26 32Z" fill="#c498ff"/>'
 }
 return `<svg class="relic" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="url(#rim)"/><circle cx="32" cy="32" r="27" fill="url(#enamel)" stroke="#754622"/><g stroke="#ffe3a2" stroke-linejoin="round" fill="url(#rim)">${paths[name]}</g><path fill="#fff5" d="M8 31Q15 1 43 9L35 14Q17 16 8 31"/></svg>`
}
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="successBeam" x2="1" y2="1"><stop stop-color="#ffae41"/><stop offset=".48" stop-color="#ffffce"/><stop offset="1" stop-color="#ffb448"/></linearGradient><linearGradient id="leafGold" x2="0" y2="1"><stop stop-color="#fff5a8"/><stop offset=".35" stop-color="#fffefa"/><stop offset=".62" stop-color="#ebb45b"/><stop offset="1" stop-color="#fffbd0"/></linearGradient>
<radialGradient id="dieShade" cx=".46" cy=".2" r=".79"><stop stop-color="#0b0b22" stop-opacity=".18"/><stop offset=".84" stop-color="#0c0d26" stop-opacity=".94"/><stop offset="1" stop-color="#05081d" stop-opacity=".7"/></radialGradient>
<linearGradient id="rim" x2="0.35" y2="1"><stop stop-color="#fffdd5"/><stop offset=".23" stop-color="#eaa134"/><stop offset=".46" stop-color="#fff5b4"/><stop offset=".7" stop-color="#a44d16"/><stop offset="1" stop-color="#ffdc68"/></linearGradient>
<radialGradient id="enamel"><stop stop-color="#956bfb"/><stop offset=".72" stop-color="#2e2274"/><stop offset="1" stop-color="#060923"/></radialGradient></defs></svg>`)

function navigationEmblem(key){
 const symbols={
  home:'<path d="M4 55H60V59H4ZM8 52V29H20V52ZM44 52V29H56V52ZM21 52V22L32 4L43 22V52H37V43Q32 33 27 43V52Z"/><path d="M5 29L14 12L23 29ZM41 29L50 12L59 29ZM18 23L32 2L46 23Z"/><path fill="#161c39" d="M12 43V34L14 32L16 34V43ZM48 43V34L50 32L52 34V43ZM28 29L32 23L36 29L32 35Z"/><path d="M4 50H23V53H4ZM41 50H60V53H41Z"/>',
  inventory:[-19,19,0].map(a=>`<g transform="rotate(${a} 32 51)"><rect x="17" y="7" width="30" height="46" rx="3"/><path d="M20 11H44V49H20Z" fill="#111936"/><path d="M32 15L34 27L42 30L34 32L32 45L30 32L22 30L30 27Z"/></g>`).join(''),
  packs:'<g fill="none"><circle cx="32" cy="32" r="25" stroke-width="1.5"/><circle cx="32" cy="32" r="20" stroke-width=".7"/></g>'+[0,45,90,135,180,225,270,315].map(a=>`<g transform="rotate(${a} 32 32)"><path d="M32 ${a%90?11:1}L38 30L32 32L26 30Z"/><path d="M32 ${a%90?11:1}L38 30L32 32Z" fill="#9d5a26" stroke-width=".25"/></g>`).join('')+'<path d="M32 23L39 32L32 41L25 32Z" fill="#fff3ba"/>',
  battle:[-45,45].map(a=>`<g transform="rotate(${a} 32 32)"><path d="M32 -5L37 4L35 45H29L27 4Z"/><path fill="#995824" d="M32 0L35 6L34 43H32Z"/><path d="M19 48L20 41L26 44H38L44 41L45 48L35 47V59L37 62L32 67L27 62L29 59V47Z"/><path d="M32 40L37 45L32 50L27 45Z" fill="#844392"/></g>`).join(''),
  guild:'<path d="M32 3L58 13L54 37Q50 52 32 61Q14 52 10 37L6 13Z"/><path fill="#302150" d="M32 9L52 17L49 36Q46 47 32 55Q18 47 15 36L12 17Z"/><path d="M32 13L37 26L49 28L37 33L32 49L27 33L15 28L27 26Z"/>',
  profile:'<path d="M3 42Q-3 15 18 7M61 42Q67 15 46 7" fill="none" stroke-width="2"/><path d="M9 33Q1 28 2 20Q11 25 9 33M55 33Q63 28 62 20Q53 25 55 33M5 43L13 34L11 42ZM59 43L51 34L53 42Z"/><path d="M32 4Q13 4 17 26L21 32Q23 38 18 42Q4 47 4 57H60Q59 48 45 42Q40 38 43 32L47 26Q52 4 32 4Z"/><path d="M19 42L32 50L45 42L40 56H24Z" fill="#141736"/><path d="M29 52L32 48L35 52L32 56Z"/><path d="M19 21Q27 20 34 10Q38 18 45 20Q42 8 32 8Q22 8 19 21Z" fill="#925125"/>'
 }
 return `<svg viewBox="0 0 64 64" aria-hidden="true" class="nav-gold"><g fill="url(#rim)" stroke="#fff0bc" stroke-width="1.2" stroke-linejoin="round">${symbols[key]}</g></svg>`
}
