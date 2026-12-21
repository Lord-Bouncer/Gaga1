const qaData=new Map()
const qaStorage={getItem:k=>qaData.get(k)||null,setItem:(k,v)=>qaData.set(k,v)}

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
        { id: 'guild', icon: 'shield', label: 'Гильдия' }
      ];
      document.getElementById('bottomNav').innerHTML = navItems.map(n => `
        <button class="nav-btn ${n.id === 'packs' ? 'active' : ''}" data-tab="${n.id}" onclick="navTo('${n.id}')">
          ${navigationEmblem(n.id)}
          <span>${n.label}</span>
        </button>`).join('');

      document.getElementById('profileSubTabs').innerHTML = `
        <button class="sub-tab-btn active" id="profTabMain" onclick="switchProfileTab('main')">${ico('user', 13)} Профиль</button>
        <button class="sub-tab-btn" id="profTabHof" onclick="switchProfileTab('hof')">${ico('crown', 13)} Топы</button>
        <button class="sub-tab-btn" id="profTabAch" onclick="switchProfileTab('ach')">${ico('trophy', 13)} Награды</button>
        <button class="sub-tab-btn" id="profTabStars" disabled onclick="switchProfileTab('stars')">${ico('star', 13)} Stars</button>
      `;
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

;
    // =========================================================================
    // 2. РАНГИ, ПАКИ, РУЛЕТКА, УРОВНИ (100 ТИТУЛОВ) И БАЗА КАРТ
    // =========================================================================
    const RANK_KEYS = ['F', 'E', 'D', 'C', 'A', 'S', 'SS', 'SSS', 'UR'];
    const RANKS = {
      F:   { order: 1, color: '#94a3b8', palette: ['#94a3b8', '#bae6fd', '#ffffff'], maxLvl: 10,  basePower: 100,    maxPower: 220,     incomeHr: 12,    maxIncomeHr: 24,    value: 100,    animTier: 'low'  },
      E:   { order: 2, color: '#34d399', palette: ['#10b981', '#6ee7b7', '#fcd34d'], maxLvl: 15,  basePower: 260,    maxPower: 600,     incomeHr: 30,    maxIncomeHr: 60,    value: 300,    animTier: 'low'  },
      D:   { order: 3, color: '#fb923c', palette: ['#f97316', '#fbbf24', '#fef08a'], maxLvl: 20,  basePower: 650,    maxPower: 1560,    incomeHr: 75,    maxIncomeHr: 150,   value: 900,    animTier: 'low'  },
      C:   { order: 4, color: '#c084fc', palette: ['#a855f7', '#e879f9', '#fbbf24'], maxLvl: 30,  basePower: 1600,   maxPower: 4000,    incomeHr: 180,   maxIncomeHr: 360,   value: 2700,   animTier: 'mid'  },
      A:   { order: 5, color: '#3b82f6', palette: ['#2563eb', '#60a5fa', '#fbbf24'], maxLvl: 40,  basePower: 4200,   maxPower: 10500,   incomeHr: 420,   maxIncomeHr: 840,   value: 8000,   animTier: 'mid'  },
      S:   { order: 6, color: '#facc15', palette: ['#facc15', '#22d3ee', '#ffffff'], maxLvl: 50,  basePower: 11000,  maxPower: 28600,   incomeHr: 1000,  maxIncomeHr: 2000,  value: 24000,  animTier: 'high' },
      SS:  { order: 7, color: '#f472b6', palette: ['#ec4899', '#fbcfe8', '#fbbf24'], maxLvl: 60,  basePower: 30000,  maxPower: 81000,   incomeHr: 2400,  maxIncomeHr: 4800,  value: 70000,  animTier: 'high' },
      SSS: { order: 8, color: '#38bdf8', palette: ['#38bdf8', '#e0f2fe', '#c084fc'], maxLvl: 80,  basePower: 85000,  maxPower: 238000,  incomeHr: 5800,  maxIncomeHr: 11600, value: 200000, animTier: 'high' },
      UR:  { order: 9, color: '#22d3ee', palette: ['#22d3ee', '#fde047', '#f472b6', '#ffffff'], maxLvl: 100, basePower: 250000, maxPower: 750000, incomeHr: 15000, maxIncomeHr: 30000, value: 600000, animTier: 'ur' }
    };

    const PACKS = [
      { id: 'F',   series: 'BASE TIER',    name: 'Пак F',   price: 150,    xp: 12,   oddsLabel: 'F 70% • E 22% • D 7% • C 1%',            weights: { F:70, E:22, D:7, C:1 } },
      { id: 'E',   series: 'COMMON TIER',  name: 'Пак E',   price: 450,    xp: 28,   oddsLabel: 'F 22% • E 52% • D 20% • C 5% • A 1%',    weights: { F:22, E:52, D:20, C:5, A:1 } },
      { id: 'D',   series: 'RARE TIER',    name: 'Пак D',   price: 1350,   xp: 65,   oddsLabel: 'E 22% • D 50% • C 20% • A 7% • S 1%',    weights: { E:22, D:50, C:20, A:7, S:1 } },
      { id: 'C',   series: 'ELITE TIER',   name: 'Пак C',   price: 4000,   xp: 150,  oddsLabel: 'D 22% • C 50% • A 20% • S 7% • SS 1%',   weights: { D:22, C:50, A:20, S:7, SS:1 } },
      { id: 'A',   series: 'EPIC TIER',    name: 'Пак A',   price: 12000,  xp: 340,  oddsLabel: 'C 24% • A 48% • S 20% • SS 7% • SSS 1%', weights: { C:24, A:48, S:20, SS:7, SSS:1 } },
      { id: 'S',   series: 'LEGEND TIER',  name: 'Пак S',   price: 35000,  xp: 750,  oddsLabel: 'A 26% • S 48% • SS 19% • SSS 6% • UR 1%',weights: { A:26, S:48, SS:19, SSS:6, UR:1 } },
      { id: 'SS',  series: 'MYTHIC TIER',  name: 'Пак SS',  price: 100000, xp: 1600, oddsLabel: 'S 28% • SS 48% • SSS 20% • UR 4%',       weights: { S:28, SS:48, SSS:20, UR:4 } },
      { id: 'SSS', series: 'APEX TIER',    name: 'Пак SSS', price: 280000, xp: 3500, oddsLabel: 'SS 32% • SSS 52% • UR 16%',              weights: { SS:32, SSS:52, UR:16 } },
      { id: 'UR',  series: 'DIVINE TIER',  name: 'Пак UR',  price: 750000, xp: 8500, oddsLabel: 'SSS 35% • UR 65%',                       weights: { SSS:35, UR:65 } }
    ];

    // 10 боевых локаций (меняются каждые 10 этажей Башни и по лигам Арены)
    const BIOMES = [
      { name: 'Лазурное Побережье', bg: 'radial-gradient(circle at 50% 25%, rgba(56,189,248,0.34), #0c1b2e 65%, #070c14)' },
      { name: 'Изумрудный Лес',     bg: 'radial-gradient(circle at 50% 25%, rgba(16,185,129,0.32), #0a241b 65%, #06100c)' },
      { name: 'Огненные Водопады',  bg: 'radial-gradient(circle at 50% 25%, rgba(249,115,22,0.34), #2d140a 65%, #120704)' },
      { name: 'Ночной Квартал',     bg: 'radial-gradient(circle at 50% 25%, rgba(168,85,247,0.32), #1d1033 65%, #090612)' },
      { name: 'Фестиваль Салютов',  bg: 'radial-gradient(circle at 50% 25%, rgba(59,130,246,0.36), #111938 65%, #070a18)' },
      { name: 'Кибер-Мегаполис',    bg: 'radial-gradient(circle at 50% 25%, rgba(34,211,238,0.28), #161b26 65%, #080a0f)' },
      { name: 'Сад Лунной Сакуры',  bg: 'radial-gradient(circle at 50% 25%, rgba(244,114,182,0.32), #2d0d22 65%, #12050e)' },
      { name: 'Ледяная Цитадель',   bg: 'radial-gradient(circle at 50% 25%, rgba(125,211,252,0.34), #0e2438 65%, #06101a)' },
      { name: 'Астральный Разлом',  bg: 'radial-gradient(circle at 50% 25%, rgba(225,29,72,0.34), #240a1a 65%, #0b0409)' },
      { name: 'Небесный Чертог',    bg: 'radial-gradient(circle at 50% 25%, rgba(251,224,139,0.34), #2c220c 65%, #120e05)' }
    ];

    // 16 Лиг Арены
    const ARENA_LEAGUES = [
      { id: 0,  name: 'Бронза I',    min: 0,    color: '#cd7f32', winCup: 32, loseCup: 0,  reward: { coins: 0 }, biome: 0 },
      { id: 1,  name: 'Бронза II',   min: 100,  color: '#d48c46', winCup: 32, loseCup: 3,  reward: { coins: 250, pack: 'F' }, biome: 0 },
      { id: 2,  name: 'Бронза III',  min: 220,  color: '#df9c59', winCup: 30, loseCup: 5,  reward: { coins: 450, pack: 'F', item: 'heal' }, biome: 1 },
      { id: 3,  name: 'Серебро I',   min: 360,  color: '#94a3b8', winCup: 30, loseCup: 12, reward: { coins: 700, pack: 'E' }, biome: 1 },
      { id: 4,  name: 'Серебро II',  min: 520,  color: '#cbd5e1', winCup: 28, loseCup: 15, reward: { coins: 1100, pack: 'E', item: 'shield' }, biome: 2 },
      { id: 5,  name: 'Серебро III', min: 700,  color: '#e2e8f0', winCup: 28, loseCup: 17, reward: { coins: 1600, pack: 'D' }, biome: 2 },
      { id: 6,  name: 'Золото I',    min: 920,  color: '#eab308', winCup: 27, loseCup: 19, reward: { coins: 2400, pack: 'D', item: 'fury' }, biome: 3 },
      { id: 7,  name: 'Золото II',   min: 1160, color: '#facc15', winCup: 26, loseCup: 20, reward: { coins: 3500, pack: 'C' }, biome: 4 },
      { id: 8,  name: 'Золото III',  min: 1440, color: '#fde047', winCup: 26, loseCup: 22, reward: { coins: 5000, pack: 'C', item: 'ult' }, biome: 4 },
      { id: 9,  name: 'Платина I',   min: 1760, color: '#2dd4bf', winCup: 25, loseCup: 23, reward: { coins: 7500, pack: 'A' }, biome: 5 },
      { id: 10, name: 'Платина II',  min: 2120, color: '#5eead4', winCup: 25, loseCup: 24, reward: { coins: 11000, pack: 'A', item: 'ult' }, biome: 6 },
      { id: 11, name: 'Алмаз I',     min: 2550, color: '#38bdf8', winCup: 24, loseCup: 25, reward: { coins: 16000, pack: 'S' }, biome: 7 },
      { id: 12, name: 'Алмаз II',    min: 3050, color: '#7dd3fc', winCup: 24, loseCup: 26, reward: { coins: 24000, pack: 'S', item: 'revive' }, biome: 7 },
      { id: 13, name: 'Мастер',      min: 3650, color: '#c084fc', winCup: 23, loseCup: 27, reward: { coins: 38000, pack: 'SS' }, biome: 8 },
      { id: 14, name: 'Легенда',     min: 4400, color: '#fb7185', winCup: 22, loseCup: 28, reward: { coins: 65000, pack: 'SSS', item: 'revive' }, biome: 8 },
      { id: 15, name: 'Абсолют',     min: 5300, color: '#fbe08b', winCup: 20, loseCup: 30, reward: { coins: 120000, pack: 'UR', item: 'revive' }, biome: 9 }
    ];

    // 5 тактических зелий для Лавки и Боя
    const ITEMS_DB = {
      heal:   { id: 'heal',   name: 'Зелье лечения',    short: 'Хил',    desc: 'Восстанавливает до 42% HP активной карты',              price: 350,   limit: 2, color: '#10b981', icon: 'heart' },
      shield: { id: 'shield', name: 'Щит Эгиды',        short: 'Щит',    desc: 'Полностью блокирует следующую атаку врага',          price: 450,   limit: 1, color: '#38bdf8', icon: 'shield' },
      fury:   { id: 'fury',   name: 'Эликсир ярости',   short: 'Ярость', desc: '+35% урона и +40% крита на следующие 2 удара',       price: 550,   limit: 1, color: '#f43f5e', icon: 'el_fire' },
      ult:    { id: 'ult',    name: 'Зелье ульты',      short: 'Ульта',  desc: 'Мгновенно заряжает 100% шкалы ульты активной карте', price: 750,   limit: 1, color: '#facc15', icon: 'bolt' },
      revive: { id: 'revive', name: 'Зелье воскрешения',short: 'Воскр.', desc: 'Возвращает павшую карту в строй с 65% HP', price: 12000, limit: 1, color: '#e879f9', icon: 'phoenix', rare: true }
    };
    const ITEM_KEYS = ['heal', 'shield', 'fury', 'ult', 'revive'];

    // 8 секторов Ежедневной Рулетки (1 крутка в день — с зельями и Джекпотом)
    const ROULETTE_SECTORS = [
      { id: 'c400',    short: '400',      weight: 25, color: '#334155', apply: () => { state.coins += 400; return '+400 монет'; } },
      { id: 'c1200',   short: '1.2K',     weight: 18, color: '#9c7422', apply: () => { state.coins += 1200; return '+1 200 монет'; } },
      { id: 'heal2',   short: 'Хил×2',    weight: 16, color: '#047857', apply: () => { state.items.heal = (state.items.heal || 0) + 2; return 'Зелье лечения ×2'; } },
      { id: 'packF2',  short: 'Пак F×2',  weight: 14, color: '#475569', apply: () => { state.packInventory.F = (state.packInventory.F || 0) + 2; return 'Пак F ×2'; } },
      { id: 'energy3', short: '+3 Эн.',   weight: 10, color: '#0369a1', apply: () => { state.arena.energy = Math.min(state.arena.maxEnergy + 3, state.arena.energy + 3); return '+3 энергии Арены'; } },
      { id: 'packE',   short: 'Пак E',    weight: 8,  color: '#0f766e', apply: () => { state.packInventory.E = (state.packInventory.E || 0) + 1; state.items.shield = (state.items.shield || 0) + 1; return 'Пак E + Щит Эгиды'; } },
      { id: 'packD',   short: 'Пак D',    weight: 7,  color: '#c2410c', apply: () => { state.packInventory.D = (state.packInventory.D || 0) + 1; state.items.fury = (state.items.fury || 0) + 1; return 'Пак D + Эликсир ярости'; } },
      { id: 'jackpot', short: 'ДЖЕКПОТ',  weight: 2,  color: '#be123c', apply: () => { state.packInventory.S = (state.packInventory.S || 0) + 1; state.items.revive = (state.items.revive || 0) + 1; return 'ДЖЕКПОТ! Пак S + Зелье воскрешения!'; } }
    ];

    const HOF_RIVALS = [
      { name: 'Kuro_Sama',    tag: 'KS', level: 64, season: 5420, alltime: 6150, tower: 142, power: 1120000, unique: 27, coins: 1850000 },
      { name: 'SakuraQueen',  tag: 'SQ', level: 52, season: 4510, alltime: 4980, tower: 110, power: 680000,  unique: 25, coins: 920000  },
      { name: 'ZeroTwo_KZ',   tag: 'ZT', level: 41, season: 3720, alltime: 4120, tower: 84,  power: 340000,  unique: 22, coins: 460000  },
      { name: 'MikuVibe',     tag: 'MV', level: 33, season: 2680, alltime: 3050, tower: 61,  power: 145000,  unique: 19, coins: 210000  },
      { name: 'GachaKing99',  tag: 'GK', level: 24, season: 1840, alltime: 2190, tower: 43,  power: 58000,   unique: 16, coins: 95000   },
      { name: 'Ayanami_Rei',  tag: 'AR', level: 18, season: 1210, alltime: 1450, tower: 30,  power: 21500,   unique: 13, coins: 42000   },
      { name: 'NekoHunter',   tag: 'NH', level: 12, season: 640,  alltime: 820,  tower: 19,  power: 8400,    unique: 10, coins: 18500   },
      { name: 'Tima_Dev',     tag: 'TD', level: 8,  season: 310,  alltime: 410,  tower: 11,  power: 3200,    unique: 7,  coins: 6800    },
      { name: 'Senpai_777',   tag: 'S7', level: 4,  season: 115,  alltime: 150,  tower: 5,   power: 1150,    unique: 4,  coins: 1900    }
    ];

    const ACHIEVEMENTS = [
      { id: 'p_1',   type: 'packs', target: 1,   title: 'Первый шаг',        desc: 'Открой 1 пак',          coins: 100,   pack: null },
      { id: 'p_15',  type: 'packs', target: 15,  title: 'Коллекционер',      desc: 'Открой 15 паков',       coins: 350,   pack: 'E' },
      { id: 'p_50',  type: 'packs', target: 50,  title: 'Азартный игрок',    desc: 'Открой 50 паков',       coins: 1200,  pack: 'D' },
      { id: 'p_150', type: 'packs', target: 150, title: 'Мастер гачи',       desc: 'Открой 150 паков',      coins: 5000,  pack: 'C' },
      { id: 'b_1',   type: 'wins',  target: 1,   title: 'Первая кровь',      desc: 'Выиграй 1 бой на Арене',coins: 150,   pack: null },
      { id: 'b_15',  type: 'wins',  target: 15,  title: 'Гладиатор',         desc: 'Выиграй 15 боёв',       coins: 900,   pack: 'D' },
      { id: 'u_1',   type: 'upg',   target: 1,   title: 'Счастливчик',       desc: 'Выиграй 1 апгрейд',     coins: 300,   pack: 'E' },
      { id: 'u_10',  type: 'upg',   target: 10,  title: 'Король риска',      desc: 'Выиграй 10 апгрейдов',  coins: 3500,  pack: 'C' },
      { id: 't_10',  type: 'tower', target: 10,  title: 'Победитель Босса',  desc: 'Пройди 10-й этаж Башни',coins: 1200,  pack: 'D' },
      { id: 't_50',  type: 'tower', target: 50,  title: 'Покоритель Башни',  desc: 'Пройди 50-й этаж Башни',coins: 8000,  pack: 'A' }
    ];
    function getXpForNextLevel(lvl) {
      return Math.round(180 * Math.pow(lvl, 2.35) + 350 * lvl);
    }

// Keep existing IDs stable so claimed rewards survive updates.
const journeys={
 packs:['Призыв','Открыто паков',[250,500,750,1000],['Алое письмо','Круг призыва','Сокровищница','Звёздные врата']],
 wins:['Арена','Победы на арене',[30,60,100,200,350,500],['Скрещение клинков','Львиный щит','Триумф','Лавры чемпиона','Феникс','Орёл империи']],
 tower:['Башня','Пройдено этажей',[5,25,75,100,200],['Кристальные ступени','Лунная башня','Небесный бастион','Парящие острова','Повелитель времени']],
 upg:['Апгрейдер','Успешные апгрейды',[3,20,50,100,200],['Подкова судьбы','Колесо удачи','Магистр чар','Звёздная кузня','Великий алхимик']],
 unique:['Коллекция','Уникальные карты',[1,3,6,9,12,15,21,27],['Первая встреча','Начало летописи','Золотой свиток','Витраж судеб','Хранитель альбома','Архивариус','Звездочёт','Полное созвездие']],
 stars:['Прокачка','Звёзды всех карт',[1,3,5,10,20,40,75],['Бутон','Звёздная брошь','Комета','Светоч','Рождение солнца','Галактика','Крылья вечности']],
 rare:['Редкие','Карты ранга',[1,1,1,1,3],['Солнечная печать','Рубиновое сердце','Призма','Сияние небес','Небесный трон']]
}
for(const [type,[,caption,goals,titles]] of Object.entries(journeys)){
 goals.forEach((target,i)=>{
  const rank=type==='rare'?['S','SS','SSS','UR','UR'][i]:null
  const tier=Math.floor(5*i/(goals.length-1))
  ACHIEVEMENTS.push({id:type+'_'+target+(rank||''),type,title:titles[i],target,rank,
    desc:caption+(rank?' '+rank:''),coins:[200,500,1200,2400,5000,10000][tier],
    pack:[null,'F','E','D','C','A'][tier]})
 })
}
function starCount(card,level=getCardLevel(card.id)){
 return Math.min(5,Math.floor(5*level/RANKS[card.rank].maxLvl))
}

;
function heroArtVersion(i){return [0,13,24,25].includes(i)?"":"?v=dawn23"}
const CARDS_DB = `Фрея|Капитан прилива|Человек|25
Ида|Хранительница рукописей|Человек|32
Мио|Ловец жемчуга|Нэкомата|23
Эстель|Сад утренних рос|Эльф|147
Наоми|Песнь полудня|Человек|33
Люме|Пыльца сна|Фея|64
Аой|Стрела ледника|Человек|36
Тильда|Мастер дирижаблей|Гном|52
Нерис|Голос отмели|Русалка|78
Найра|Танец шёлка|Человек|30
Рен|Закатная клятва|Вампир|215
Альба|Белый шквал|Гарпия|41
Кагура|Гнев горы|Они|98
Мэй|Настоятельница храма|Человек|71
Фаэль|Покровительница рощ|Дух леса|314
Рокси|Громовые струны|Человек|26
Ио|Протокол прилива|Андроид|35
Веспера|Графиня ночи|Демон|402
Аврелия|Солнечный обет|Жрица|44
Юэ|Хитрость луны|Кицунэ|365
Сафира|Страж небосвода|Ангел|521
Ириса|Слёзы севера|Ледяная ведьма|113
Брюн|Сталь рассвета|Валькирия|48
Каэдэ|Последний снег|Богиня|850
Селена|Корона Орвелюна|Лунная богиня|999
Никта|Императрица бездны|Драконица|776
Серафина|Первое пламя|Серафим|668`.split('\n').map((line,i)=>{
 const [name,role,race,age]=line.split('|'), rank=RANK_KEYS[Math.floor(i/3)]
 const element='water light nature nature fire light water fire water fire dark light fire light nature fire water dark light nature light water fire nature light dark fire'.split(' ')[i]
 return {id:rank.toLowerCase()+(i%3+1),rank,name,role,age,race,element,title:role+' · '+race+' · '+age+' г.',art:i}
})
CARDS_DB.push({
 id:'s4',art:31,name:'Велисса',role:'Переплётница ветров',race:'Сильфида',age:'94',
 rank:'S',element:'nature',title:'Переплётница ветров · Сильфида · 94 г.'
})
CARDS_DB.push({
 id:'d5',art:33,name:'Меркатия',role:'Судья противовесов',race:'Ламия',age:'154',
 rank:'D',element:'light',title:'Судья противовесов · Ламия · 154 г.'
})
CARDS_DB.push({
 id:'e4',art:28,name:'Сайра',role:'Похитительница оваций',race:'Человек',age:'27',lobbyEyes:39,lift:8,
 rank:'E',element:'dark',title:'Похитительница оваций · Человек · 27 г.'
})
CARDS_DB.push({
 id:'ss4',art:29,name:'Марис',role:'Искательница жемчуга гроз',race:'Нереида',age:'96',lobbyEyes:44,lift:12,
 rank:'SS',element:'water',title:'Искательница жемчуга гроз · Нереида · 96 г.'
})
CARDS_DB.push({
 id:'f4',art:30,name:'Руна',role:'Выдувающая рассвет',race:'Человек',age:'26',lobbyEyes:27,lift:8,
 rank:'F',element:'fire',title:'Выдувающая рассвет · Человек · 26 г.'
})
CARDS_DB.push({
 id:'d4',art:32,name:'Вивьен',role:'Парфюмер снов',race:'Полуэльф',age:'48',lobbyEyes:26,lift:4,
 rank:'D',element:'dark',title:'Парфюмер снов · Полуэльф · 48 г.'
})
CARDS_DB.push({
 id:'sss4',art:35,name:'Ивона',role:'Дуэлянтка затмения',race:'Человек',age:'34',lobbyEyes:27,lift:14,
 rank:'SSS',element:'dark',title:'Дуэлянтка затмения · Человек · 34 г.'
})
CARDS_DB.push({
 id:'ur4',art:36,name:'Лианора',role:'Повелительница приливов',race:'Дух океана',age:'417',lobbyEyes:31,lift:12,
 rank:'UR',element:'water',title:'Повелительница приливов · Дух океана · 417 г.'
})
const cardsById=new Map(CARDS_DB.map(card=>[card.id,card]))
const heroBy=id=>cardsById.get(id)
// Eye line in percent of the original images: card x/y, then lobby x/y.
// Keep alternate forms independent from the collection ID.
const faceAnchors={
 0:[50,24,38,28],1:[61,25,55,36],2:[57,27,50,21],3:[49,24,47,26],
 4:[63,17,56,22],5:[46,26,63,27],6:[42,26,36,28],7:[56,22,51,35],
 8:[46,21,70,24],9:[57,33,54,25],10:[41,28,53,24],11:[61,26,62,34],
 12:[53,27,49,15],13:[55,30,46,29],14:[63,22,59,40],15:[53,23,51,34],
 16:[52,26,57,25],17:[60,22,65,25],18:[56,19,50,21],19:[59,29,43,33],
 20:[54,20,53,24],21:[53,23,55,20],22:[56,18,52,24],23:[53,24,45,35],
 24:[52,26,51,22],25:[54,24,42,29],26:[61,26,51,27],
 28:[59,25,47,39],29:[54,22,57,44],30:[50,29,50,26],31:[36,28,51,32],
 32:[47,34,46,27],33:[56,25,58,35],35:[53,26,62,30],36:[53,20,52,31],
 f4:[51,16,49,27],d4:[55,29,46,30],ur1:[57,22,49,22],
 f1:[50,22,43,27],a2:[51,25,49,27],ur2:[54,21,50,30]
}
function faceStyle(c,scene=false){
 const [cx,cy,lx,ly]=faceAnchors[c.male?c.id:c.art]||[50,25,50,25]
 const x=scene?lx:cx,y=scene?ly:cy
 const zoom=Math.min(scene?1.32:1.22,50/Math.min(x,100-x))
 const frame=Math.min(zoom,1.15)
 const left=Math.min(0,Math.max(100-frame*100,50-frame*x))
 return `--frame-width:${(frame*100).toFixed(2)}%;--frame-left:${left.toFixed(2)}%;--avatar-y:${Math.max(0,3*y-78)}%;--face-x:${x}%;--face-y:${y}%;--face-width:${(zoom*100).toFixed(2)}%`
}
function renderCharacterArt(c,hq=false){
 if(!c)return relic("star")
 const focus=c.male?50:[64,55,54,34,81,63,59,48,65,56,60,55,46,55,57,38,51,46,60,54,51,52,68,56][c.art]??50
 return `<img loading="${hq?"eager":"lazy"}" decoding="async" class="portrait" style="--focus:${focus}%;${faceStyle(c)}" src="${cardImage(c,hq)}" alt="${c.name}">`
}
function renderPackVisual(p){
 const i=RANK_KEYS.indexOf(p.id)
 return `<span class="wrapper" style="background-position:${[6.1,50,94][i%3]}% ${[2.2,48.3,94.6][Math.floor(i/3)]}%"><b>${p.id}</b></span>`
}

;
// Alternate art belongs to the original collection ID. Preview copies never mutate it.
const soulForms = new Map([
 ['f1', {name:'Фрей',role:'Капитан прилива',race:'Человек',eye:27,focus:.43,lift:5}],
 ['a2', {name:'Мэйдзин',role:'Настоятель храма',race:'Человек',eye:27,focus:.47,lift:1}],
 ['ur2',{name:'Никт',role:'Император бездны',race:'Дракон',eye:30,focus:.5,lift:8}],
 ['f4',{name:'Рунар',role:'Выдувающий рассвет',race:'Человек',eye:27,focus:.49,lift:7}],
 ['d4',{name:'Виан',role:'Парфюмер снов',race:'Полуэльф',eye:30,focus:.46,lift:4}],
 ['ur1',{name:'Селерион',role:'Лунный император',race:'Лунный бог',eye:22,focus:.49,lift:7}]
])
const soulOriginals=new Map([...soulForms.keys()].map(id=>[id,{...heroBy(id)}]))
function soulCard(id,male){
 const c={...soulOriginals.get(id),male}
 if(male){
  const {name,role,race}=soulForms.get(id)
  Object.assign(c,{name,role,race,title:role+' · '+race+' · '+c.age+' г.'})
 }
 return c
}
function soulSearch(c){
 return soulForms.has(c.id)?[soulCard(c.id,false),soulCard(c.id,true)].map(v=>v.name+' '+v.title).join(' '):c.name+' '+c.title
}
function restoreSouls(src){
 const data={forms:{}}
 for(const id of soulForms.keys()){
  const v=src?.forms?.[id]
  if(typeof v?.male==='boolean')data.forms[id]={male:v.male}
 }
 return data
}
function applySouls(){
 for(const id of soulForms.keys())Object.assign(heroBy(id),soulCard(id,!!state.souls.forms[id]?.male))
}
function cardImage(c,hq){
 if(c.male)return 'art/souls/'+c.id+(hq?'':'-small')+'.webp'+(c.id==='a2'?'?v=faces1':'')
 return 'art/dawn/'+(hq?'':'s')+c.art+'.webp'+([5,8,12,15,21,22,24,32,33].includes(c.art)?'?v=faces1':!hq&&[0,13,25].includes(c.art)?'?v=37':heroArtVersion(c.art))
}
const soulMirror='<img class="soulMirror" src="art/souls/mirror.webp" alt="">'
function soulButton(c){
 if(!state.owned[c.id]||!soulForms.has(c.id))return ''
 const pending=!state.souls.forms[c.id]
 return '<button class="soulEntry" onclick="openSoul(\''+c.id+'\')">'+soulMirror+'Облик'+(pending?' <i aria-label="Бесплатный выбор">◆</i>':'')+'</button>'
}
let soulQueue=[],soulView=null
function offerSouls(ids){
 soulQueue=[...new Set(ids)].filter(id=>soulForms.has(id)&&state.owned[id]&&!state.souls.forms[id])
 nextSoul()
}
function nextSoul(){
 if(soulQueue.length)openSoul(soulQueue.shift(),true)
}
function openSoul(id,fromDrop=false){
 if(!soulForms.has(id)||!state.owned[id]||isBusy)return
 const prev=state.souls.forms[id]
 soulView={id,fromDrop,male:!!prev?.male,prev,mode:'choose'}
 drawSoul()
 const box=byId('soulBox')
 if(!box.open)box.showModal()
}
function leaveSoul(){
 const v=soulView
 soulView=null
 byId('soulBox').close()
 if(v?.fromDrop)nextSoul()
}
function backSoul(){
 if(soulView?.mode==='choose')leaveSoul()
 else if(soulView){soulView.mode='choose';drawSoul()}
}
function pickSoul(male){
 if(!soulView)return
 soulView.male=male
 drawSoul()
}
function drawSoul(){
 const {id,prev,male,mode}=soulView, c=soulCard(id,male)
 const box=byId('soulBox')
 const disabled=prev?.male===male
 const title=mode==='confirm'?'Выбор облика':mode==='preview'?c.name:'Двойственность души'
 const header=`<header><strong id="soulTitle">${title}</strong><small>${c.rank} · ${ELEMENTS[c.element].name}</small><button aria-label="Закрыть" onclick="leaveSoul()">×</button></header>`
 const action=(label,fn,primary=false,off=false)=>`<button class="btn ${primary?'btn-primary':''}" ${off?'disabled':''} onclick="${fn}">${label}</button>`
 const portrait=m=>{
  const v=soulCard(id,m)
  return `<button class="soulOption" aria-pressed="${male===m}" onclick="pickSoul(${m})">${renderFramedCard(v,{size:'lg',forceUnlocked:true})}<span>${v.role}</span><small>${m?'Мужской':'Женский'}${prev?.male===m?' · Сейчас':''}</small></button>`
 }
 let body,footer
 if(mode==='preview'){
  body=`<div class="soulScene">${heroScene(c)}</div>`
  footer=action('К выбору','backSoul()')
 }else if(mode==='confirm'){
  body=`<div class="soulResult">${renderFramedCard(c,{size:'lg',forceUnlocked:true})}</div><b>${prev?heroBy(id).name+' → ':''}${c.name}</b>
  <p>Зеркало души изменит облик бесплатно. Его можно использовать снова.</p><small role="status" id="soulStatus"></small>`
  footer=action('Назад','backSoul()')+action('Применить','commitSoul()',true,disabled)
 }else{
  const note=prev?'Сменить облик':'Выберите облик'
  body=`<b>${note}</b><div class="soulPair">${portrait(false)}${portrait(true)}</div>
  ${action('Просмотр в лобби ›',"soulView.mode='preview';drawSoul()")}
  <p>Уровень, сила и оружие сохранятся.</p>
  <button class="mirrorItem" onclick="pickSoul(${!male})" aria-label="Зеркало души. Показать другой облик">${soulMirror}<span>Зеркало души<small>Многоразовое · Смена бесплатна</small></span></button>`
  footer=action(prev?'Закрыть':'Позже','leaveSoul()')+action(prev?'Сменить':'Выбрать',"soulView.mode='confirm';drawSoul()",true,disabled)
 }
 box.innerHTML=header+'<section>'+body+'</section><footer>'+footer+'</footer>'
}
function storeSouls(next){
 const old=state.souls
 state.souls=next
 if(saveState())return true
 state.souls=old
 return false
}
async function commitSoul(){
 const v=soulView
 if(!v||v.mode!=='confirm'||v.busy)return
 const {id,prev,male}=v
 const valid=()=>soulView===v&&v.mode==='confirm'&&v.male===male&&state.owned[id]>0&&state.souls.forms[id]===prev&&
  prev?.male!==male
 if(!valid())return
 v.busy=true
 const status=byId('soulStatus')
 status.textContent='Проверяем изображения…'
 try{
  const c=soulCard(id,male)
  const paths=[cardImage(c,true),cardImage(c,false),...(male?['art/souls/'+id+'-home.webp','art/souls/'+id+'.svg?v=nikt','art/souls/'+id+'-title.svg?v=nikt']:['art/'+(c.art===24?'queen':'portraits/'+c.art)+'.webp'+(c.art>=27?'':heroArtVersion(c.art)),'art/nameplates/'+c.art+'.svg?v=2'])]
  await Promise.all(paths.map(src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=src})))
 }catch{status.textContent='Не удалось загрузить облик. Попробуйте ещё раз.';return}
 finally{v.busy=false}
 if(!valid())return
 const next=restoreSouls(state.souls)
 next.forms[id]={male}
 if(!storeSouls(next)){status.textContent='Ошибка сохранения. Выбор не изменён.';return}
 applySouls()
 renderActiveView()
 if(!v.fromDrop)openCardModal(id)
 leaveSoul()
}

;

    // =========================================================================
    // 3. ЗВУКОВОЙ ДВИЖОК
    // =========================================================================
    const SoundFX = {
      ctx: null,
      init() {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && ['suspended','interrupted'].includes(this.ctx.state)) this.ctx.resume().catch(()=>{});
      },
      tone(freq, dur = 0.08, type = 'sine', vol = 0.11, delay = 0, isPack = false) {
        if (isPack ? !state.settings.packSounds : !state.settings.uiSounds) return;
        this.init(); if (!this.ctx) return;
        const t = this.ctx.currentTime + delay;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + dur);
      },
      click() { this.tone(520, 0.04, 'triangle', 0.07); },
      coin()  { this.tone(880, 0.07, 'sine', 0.1); this.tone(1320, 0.12, 'sine', 0.1, 0.06); },
      tick()  { this.tone(680, 0.025, 'square', 0.04); },
      win()   { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.12, i * 0.07)); },
      lose()  { [320, 250, 180].forEach((f, i) => this.tone(f, 0.16, 'sawtooth', 0.08, i * 0.09)); },
      packCharge() { [220, 300, 400, 540, 700].forEach((f, i) => this.tone(f, 0.13, 'sine', 0.09, i * 0.12, true)); },
      packPop(tier) {
        this.tone(180, 0.13, 'triangle', 0.15, 0, true);
        const notes = tier === 'ur' ? [523,659,784,1046,1318,1568] : (tier === 'high' ? [523,659,784,1046] : [440,587,740]);
        notes.forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.13, 0.04 + i * 0.06, true));
      }
    };

    // =========================================================================
    // 4. СОСТОЯНИЕ ИГРЫ (С МИГРАЦИЕЙ СТАРОГО ПРОГРЕССА)
    // =========================================================================
    const account = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || 'guest';
    const STORAGE_KEY = 'orvelune_v1_'+account;
    const PREV_STORAGE_KEY = 'waifu_gacha_tma_v13_part2';

    function defaultState() {
      return {
        coins: 200, favorite:null, lobbyPins:[], lobbyAscending:false,
        starsSpent: 0,
        xp: 0,
        level: 1,
        settings: { tone:0, vibration:true, heroAvatar:false, light:false, packAnimation: true, packSounds: true, uiSounds: true, battleSounds: true, music:true, musicVolume:48 },
        owned: {}, souls:restoreSouls(),
        cardLevels: {},
        squadOrder: [],
        packInventory: { F: 5, E: 0, D: 0, C: 0, A: 0, S: 0, SS: 0, SSS: 0, UR: 0 },
        items: { heal: 2, shield: 1, fury: 1, ult: 1, revive: 0 },
        selectedPackId: 'F',
        activeTab: 'home',
        battleTab: 'arena',
        profileTab: 'main',
        hofCategory: 'unique',
        filterRank: 'ALL',
        filterElem: 'ALL',
        lastTickAt: Date.now(),
        accumulatedCoins: 0,
        roulette: { lastSpinDate: null },
        arena: { energy: 5, maxEnergy: 5, lastEnergyAt: Date.now(), wins: 0, losses: 0, trophies: 0, peakTrophies: 0, claimedLeagues: { 0: true } },
        tower: { floor: 1, maxFloor: 0 },
        battleSpeed: 1,
        claimedAchievements: {},
        stats: { packsOpened: 0, totalDrops: 0, upgWins: 0, upgLosses: 0 }
      };
    }

function lobbyPreferences(profile){
 const pins=Array.isArray(profile.lobbyPins)?profile.lobbyPins:[]
 return {lobbyPins:[...new Set(pins.filter(id=>heroBy(id)&&profile.owned?.[id]>0))],lobbyAscending:profile.lobbyAscending===true}
}
// Only explicit tombstones are eligible. Never purge unknown future IDs.
function retireCards(p){
 if(p.kit&&p.kit.version!==1)throw Error('Неизвестная версия снаряжения')
 const retired=id=>id==='a4'
 let changed=false
 const drop=(obj,key)=>{if(obj&&Object.hasOwn(obj,key)){delete obj[key];changed=true}}
 const clear=(obj,key)=>{if(retired(obj?.[key])){obj[key]=null;changed=true}}
 for(const data of [p.owned,p.cardLevels,p.souls?.forms])drop(data,'a4')
 clear(p,'favorite');clear(p.kit,'preferred')
 for(const [obj,key] of [[p,'squadOrder'],[p,'lobbyPins'],[p.order,'raidTeam']]){
  if(Array.isArray(obj?.[key])&&obj[key].some(retired)){
   obj[key]=obj[key].filter(id=>!retired(id));changed=true
  }
 }
 for(const items of [p.weapons,p.kit?.items]){
  for(const item of Object.values(items||{})){
   clear(item,'equippedBy')
   if(Array.isArray(item?.extra))for(const copy of item.extra)clear(copy,'equippedBy')
  }
 }
 const saved=p.kit?.saved
 for(const [key,rows] of Object.entries(saved||{})){
  if(retired(key.split('/')[0])){drop(saved,key);continue}
  if(!Array.isArray(rows)||!rows.some(r=>retired(r?.hero)))continue
  const kept=rows.filter(r=>!retired(r?.hero))
  if(kept.length)saved[key]=kept
  else drop(saved,key)
  changed=true
 }
 return changed
}
function powerLookup(){
 const values=new Map()
 return c=>{
  if(!values.has(c.id))values.set(c.id,getCardPower(c))
  return values.get(c.id)
 }
}
    let lastProfile=null;
    let state = loadState();
    let isBusy = false;

    function loadState() {
      try {
        let raw = qaStorage.getItem(STORAGE_KEY);
        if(!raw && !qaStorage.getItem('orvelune_migrated')){
          raw=qaStorage.getItem(PREV_STORAGE_KEY)||qaStorage.getItem('waifu_gacha_tma_v12_part1');
          if(raw){JSON.parse(raw);qaStorage.setItem(STORAGE_KEY,raw);qaStorage.setItem('orvelune_migrated',String(account))}
        }
        lastProfile=raw
        if (!raw) return defaultState();
        const p = JSON.parse(raw), b = defaultState();
        const removed=retireCards(p)
        const backup=STORAGE_KEY+(p.kit?'_beforeRoster':'_beforeGear')
        if((removed||!p.kit)&&!qaStorage.getItem(backup))qaStorage.setItem(backup,raw)
        if(p.favorite==="c4")p.favorite=null
        if(Array.isArray(p.squadOrder))p.squadOrder=p.squadOrder.filter(id=>id!=="c4")
        const migratedTab = p.orvelune ? p.activeTab : 'home';
        return {
          ...b, ...p, ...lobbyPreferences(p), souls:restoreSouls(p.souls),
          activeTab: migratedTab,
          settings: { ...b.settings, music:p.settings?.uiSounds??true, battleSounds:p.settings?.uiSounds??true, ...(p.settings || {}) },
          packInventory: { ...b.packInventory, ...(p.packInventory || {}) },
          items: { ...b.items, ...(p.items || {}) },
          cardLevels: { ...(p.cardLevels || {}) },
          squadOrder: Array.isArray(p.squadOrder) ? p.squadOrder : [],
          roulette: { ...b.roulette, ...(p.roulette || {}) },
          arena: { ...b.arena, ...(p.arena || {}), claimedLeagues: { 0: true, ...(p.arena?.claimedLeagues || {}) } },
          tower: { ...b.tower, ...(p.tower || {}) },
          stats: { ...b.stats, ...(p.stats || {}) }
        };
      } catch(error){stopGearLoad(error)}
    }
    function saveState() {
      try {
        if((qaStorage.getItem(STORAGE_KEY)||null)!==(lastProfile||null)){
          showToast('Профиль обновлён в другой вкладке. Перезагрузите игру')
          return false
        }
        const data=JSON.stringify({...state,orvelune:true})
        if(data===lastProfile)return true
        qaStorage.setItem(STORAGE_KEY,data)
        lastProfile=data
        return true
      }
      catch { showToast('Не удалось сохранить игру на устройстве'); }
    }

    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    function haptic(type = 'light') {
      if (state.settings.vibration === false) return;
      try {
        if (!tg?.HapticFeedback) return;
        if (['success','warning','error'].includes(type)) tg.HapticFeedback.notificationOccurred(type);
        else tg.HapticFeedback.impactOccurred(type);
      } catch {}
    }

    // =========================================================================
    // 5. RPG-ФОРМУЛЫ
    // =========================================================================
    function formatNum(n) { return Math.floor(n).toLocaleString('ru-RU'); }
    function formatCompact(n) {
      if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
      if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
      return Math.floor(n).toString();
    }

    function getCardLevel(cardId) {
      const card = heroBy(cardId);
      const maxL = card ? RANKS[card.rank].maxLvl : 10;
      return Math.min(maxL, state.cardLevels[cardId] || 1);
    }

    function baseCardPower(card, customLvl = null) {
      const r = RANKS[card.rank], lvl = Math.min(r.maxLvl, customLvl ?? getCardLevel(card.id));
      if (r.maxLvl <= 1) return r.basePower;
      return Math.round(r.basePower + (r.maxPower - r.basePower) * Math.pow((lvl - 1) / (r.maxLvl - 1), 1.15));
    }

    function getCardIncomeHr(card, customLvl = null) {
      const r = RANKS[card.rank], lvl = Math.min(r.maxLvl, customLvl ?? getCardLevel(card.id));
      if (r.maxLvl <= 1) return r.incomeHr;
      return Math.round(r.incomeHr + (r.maxIncomeHr - r.incomeHr) * ((lvl - 1) / (r.maxLvl - 1)));
    }

    function getCardUpgradeCost(card) {
      const r = RANKS[card.rank], lvl = getCardLevel(card.id);
      if (lvl >= r.maxLvl) return { maxed: true, copiesNeeded: 0, coinsNeeded: 0 };
      return {
        maxed: false,
        copiesNeeded: Math.min(5, 1 + Math.floor((lvl - 1) / 5)),
        coinsNeeded: Math.round(r.value * (0.25 + (lvl - 1) * 0.12))
      };
    }

    function getUniqueCount() { return CARDS_DB.reduce((n,c)=>n+(state.owned[c.id]>0?1:0),0); }

    function getIncomePerHour() {
      let sum = 0, owned = 0;
      for (const card of CARDS_DB) {
        if (!(state.owned[card.id] > 0)) continue;
        owned++;
        sum += getCardIncomeHr(card);
      }
      if (sum === 0) return 0;
      return Math.round(sum * (1 + Math.floor(owned / 4) * 0.05 + (state.level - 1) * 0.01));
    }

    function processPassiveIncome() {
      const now = Date.now();
      const elapsedHrs = Math.max(0, now - (state.lastTickAt || now)) / 3600000;
      state.lastTickAt = now;
      const energyElapsed = Math.floor((now - (state.arena.lastEnergyAt || now)) / (20 * 60000));
      if (energyElapsed > 0) {
        state.arena.energy = Math.min(state.arena.maxEnergy, state.arena.energy + energyElapsed);
        state.arena.lastEnergyAt = state.arena.energy === state.arena.maxEnergy ? now : state.arena.lastEnergyAt + energyElapsed*1200000;
      } else if (state.arena.energy >= state.arena.maxEnergy) state.arena.lastEnergyAt = now;
      const rateHr = getIncomePerHour();
      if (rateHr > 0) state.accumulatedCoins = Math.min(rateHr * 6, (state.accumulatedCoins || 0) + elapsedHrs * rateHr);
      return rateHr;
    }

    function getTopSquad() {
      const ownedCards = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0);
      if (!ownedCards.length) { state.squadOrder = []; return []; }
      const validCustom = (state.squadOrder || [])
        .filter((id, idx, arr) => arr.indexOf(id) === idx && (state.owned[id] || 0) > 0)
        .slice(0, 3);
      if (validCustom.length > 0) {
        state.squadOrder = validCustom;
        return validCustom.map(id => heroBy(id)).filter(Boolean);
      }
      const power=powerLookup()
      const best3 = ownedCards.sort((a, b) => power(b) - power(a)).slice(0, 3);
      state.squadOrder = best3.map(c => c.id);
      return best3;
    }
    function getSquadPower() { return getTopSquad().reduce((s, c) => s + getCardPower(c), 0); }

    function addXP(amount) {
      state.xp += amount;
      let up = false;
      while (state.level < 100 && state.xp >= getXpForNextLevel(state.level)) {
        state.xp -= getXpForNextLevel(state.level);
        state.level += 1;
        state.arena.energy = state.arena.maxEnergy;
        up = true;
      }
      if (up) { SoundFX.win(); haptic('success'); showToast(`Новый уровень · ${state.level}`); }
    }

    function getLeagueByTrophies(t = state.arena.trophies) {
      let cur = ARENA_LEAGUES[0];
      for (const l of ARENA_LEAGUES) if (t >= l.min) cur = l;
      return cur;
    }
    function getNextLeague(t = state.arena.trophies) {
      return ARENA_LEAGUES.find(l => l.min > t) || null;
    }


;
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
// Normalised centreline of each zone, measured from the road to the gate.
const roads=[
 [40,27,60,38,53],[48,61,24,58,47],[42,66,34,63,55],[39,64,28,62,48],[38,58,26,61,46],
 [51,30,64,35,59],[42,64,29,62,46],[55,38,66,33,57],[48,25,61,33,55],[47,26,61,32,55]
]
function towerRoute(zone){
 const points=roads[zone].map((x,k)=>[x,[86,70,55,40,25][k]])
 const path=points.map(([x,y],k)=>{
  if(!k)return `M${x} ${y}`
  const [a,b]=points[k-1],mid=(b+y)*.5
  return `C${a} ${mid} ${x} ${mid} ${x} ${y}`
 }).join(' ')
 return {points,path}
}
function renderTowerSub(box){
 const f=state.tower.floor,t=getTowerFloorData(f),i=t.biomeIdx,boss=BOSSES_DB[i],last=Math.ceil(f/10)*10
 const {points,path}=towerRoute(i)
 const zoneStart=last-9,zoneEnd=last
 const anchor=Math.min(zoneEnd-4,Math.max(zoneStart,f-2))
 const nodes=Array.from({length:5},(_,k)=>anchor+k).filter(n=>n>=zoneStart&&n<=zoneEnd)
 box.innerHTML=`<div class="bt-tower">
  <header class="bt-tower-head">
    <div class="bt-tower-title"><span class="bt-kicker">Локация</span><h3>${regions[i][0]}</h3></div>
    <div class="bt-tower-cycle"><span>Цикл ${Math.ceil(f/100)}</span><span>Рекорд ${state.tower.maxFloor}</span></div>
  </header>
  <div class="bt-map">
    <div class="bt-map-art" style="background-image:url(art/dawn/zone${i}.webp)"></div>
    <div class="bt-map-veil"></div>
    <svg class="bt-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="bt-path-line" d="${path}"/>
      <path class="bt-path-spark" d="${path}"/>
    </svg>
    <div class="bt-nodes">${nodes.map((n,k)=>{
      const pos=points[k]||[50,50]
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

;
    function claimAccumulated() {
      processPassiveIncome();
      const whole = Math.floor(state.accumulatedCoins); if (whole <= 0) return showToast('Доход пока копится');
      state.coins += whole; state.accumulatedCoins -= whole;
      SoundFX.coin(); haptic('success'); showToast(`Собрано +${formatNum(whole)} монет`);
      saveState(); renderActiveView(); animateIncome();
    }

    // =========================================================================
    // 8. ЕЖЕДНЕВНАЯ РУЛЕТКА (1 КРУТКА В ДЕНЬ)
    // =========================================================================
    let rouletteAngle = 0;
    function getTodayStr() { return new Date().toISOString().slice(0, 10); }
    function canSpinRoulette() { return state.roulette.lastSpinDate !== getTodayStr(); }

    // Keep visual labels tied to prize IDs. The rules own weights and rewards.
    const prizeArt = {
      c400:['400',0],c1200:['1 200',1],heal2:['Зелье ×2','heal'],
      packF2:['Пак F ×2','F'],energy3:['+3',2],packE:['Пак E','E','shield'],
      packD:['Пак D','D','fury'],jackpot:['Пак S','S','revive']
    }
    function buildRouletteSVG() {
      const total=ROULETTE_SECTORS.reduce((n,s)=>n+s.weight,0)
      const step=360/ROULETTE_SECTORS.length
      return ROULETTE_SECTORS.map((s,i)=>{
        const [label,art,extra]=prizeArt[s.id]||[s.short]
        const img=typeof art==='number'
          ? `<i style="background-position:${art%2*100}% ${Math.floor(art/2)*100}%"></i>`
          : art==='heal'?'<img src="pot_heal.webp" alt="">':art?renderPackVisual({id:art}):''
        const bonus=extra?`<img class="bonus" src="pot_${extra}.webp" alt="${{shield:'Щит Эгиды',fury:'Эликсир ярости',revive:'Воскрешение'}[extra]}">`:''
        return `<div class="slice" data-prize="${s.id}" style="--angle:${(i+.5)*step}deg"><div class="prize-face">
          <div class="gift">${img}${bonus}</div><b>${label}</b><small>${s.weight*100/total}%</small>
        </div></div>`
      }).join('')
    }
    let wheelCountdown
    function updateWheelTime(){
      const btn=byId('spinRouletteBtn')
      if(!byId('rouletteModal').classList.contains('open')||!btn){clearInterval(wheelCountdown);return}
      if(canSpinRoulette()){
        clearInterval(wheelCountdown)
        if(!isBusy){
          btn.disabled=false
          const result=byId('rouletteResText')
          if(result?.textContent==='Сегодня награда получена') result.textContent='Бонус · Жезл Феникса 2,5%'
          btn.textContent='Крутить'
        }
        return
      }
      const now=new Date(),midnight=new Date(now)
      midnight.setUTCHours(24,0,0,0)
      const seconds=Math.ceil((midnight-now)/1000)
      btn.textContent='Через '+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
    }
    function watchWheel(){
      clearInterval(wheelCountdown)
      updateWheelTime()
      if(!canSpinRoulette())wheelCountdown=setInterval(updateWheelTime,1000)
    }
    function openRouletteModal() {
      SoundFX.click();
      const ready = canSpinRoulette();
      document.getElementById('rouletteModalContent').innerHTML = `
        <div class="host"><h2>Колесо<br>фортуны</h2><p>Ежедневный подарок</p></div>
        <div class="roulette-wrap">
          <div class="roulette-pin"></div>
          <div class="roulette-wheel" id="dailyWheelEl" style="--spin:${rouletteAngle}deg">${buildRouletteSVG()}</div>
          <div class="roulette-hub">${navigationEmblem("packs")}</div>
        </div>
        <div class="jackpot">✦ Джекпот · Пак S + воскрешение ✦<small>Пак E + щит　·　Пак D + ярость</small></div><div id="rouletteResText" role="status">${ready?"Бонус · Жезл Феникса 2,5%":"Сегодня награда получена"}</div>
        <button class="btn btn-primary" id="spinRouletteBtn" style="width:100%;" ${ready ? '' : 'disabled'} onclick="spinDailyRoulette()">${ready ? 'Крутить' : 'Завтра'}</button>
        <button class="btn btn-secondary" style="width:100%;" onclick="if(!isBusy) hideModal('rouletteModal')">Закрыть</button>`;
      byId('rouletteModal').classList.add('open')
      watchWheel()
      byId('rouletteModalContent').querySelector(ready?'#spinRouletteBtn':'.btn-secondary').focus({preventScroll:true})
    }

    function spinDailyRoulette() {
      if (isBusy || !canSpinRoulette()) return;
      isBusy = true;
      document.getElementById('spinRouletteBtn').disabled = true;

      const totalW = ROULETTE_SECTORS.reduce((a, s) => a + s.weight, 0);
      let r = Math.random() * totalW, winIdx = 0;
      for (let i = 0; i < ROULETTE_SECTORS.length; i++) {
        if (r < ROULETTE_SECTORS[i].weight) { winIdx = i; break; }
        r -= ROULETTE_SECTORS[i].weight;
      }

      const step = 360 / ROULETTE_SECTORS.length;
      const targetCenter = winIdx * step + step / 2;
      const jitter = (Math.random() - 0.5) * (step * 0.52);
      const landDeg = (360 - targetCenter + jitter + 360) % 360;
      rouletteAngle = Math.ceil(rouletteAngle / 360) * 360 + 360 * 6 + landDeg;

      byId('dailyWheelEl').style.setProperty('--spin', rouletteAngle+'deg');

      byId('dailyWheelEl').querySelector('.winner')?.classList.remove('winner')
      byId('rouletteResText').textContent='Колесо вращается…'
      byId('spinRouletteBtn').textContent='Вращение…'
      byId('rouletteModalContent').querySelector('.btn-secondary').disabled=true
      let ticks = 0;
      const tInt = setInterval(() => { ticks++; SoundFX.tick(); if (ticks >= 26) clearInterval(tInt); }, 145);

      setTimeout(() => {
        clearInterval(tInt);
        let rewardMsg = ROULETTE_SECTORS[winIdx].apply();
        if(Math.random()<.025){const w=armBy('w3_fire');if(bag(w).owned){state.coins+=2000;rewardMsg+=' +2000 монет'}rewardMsg+=' · '+grantArm(w)}
        state.roulette.lastSpinDate = getTodayStr();
        SoundFX.win(); haptic('success');
        byId('rouletteModalContent').querySelector('.btn-secondary').disabled=false
        watchWheel();byId('dailyWheelEl').querySelectorAll('.slice')[winIdx].classList.add('winner');const resEl = document.getElementById('rouletteResText');
        if (resEl) resEl.textContent = `Выигрыш: ${rewardMsg}`;
        if(!resEl)showToast(rewardMsg);
        isBusy = false; saveState(); renderActiveView();
      }, 4350);
    }

    // =========================================================================
    // 10. ПАКИ И КИНЕМАТОГРАФИЧНОЕ ОТКРЫТИЕ
    // =========================================================================
    function rollRank(weights) {
      const entries = Object.entries(weights).filter(([, w]) => w > 0);
      let r = Math.random() * entries.reduce((a, [, w]) => a + w, 0);
      for (const [rank, w] of entries) { if (r < w) return rank; r -= w; }
      return entries[0][0];
    }

    function buySelectedPack(qty = 1) {
      if (isBusy) return;
      const pack = PACKS.find(p => p.id === state.selectedPackId);
      const totalCost = pack.price * qty;
      if (state.coins < totalCost) { SoundFX.lose(); haptic('error'); showToast(`Нужно ${formatNum(totalCost)} монет`); return; }
      state.coins -= totalCost;
      state.packInventory[pack.id] = (state.packInventory[pack.id] || 0) + qty;
      SoundFX.coin(); haptic('medium'); showToast(`Куплено: ${qty} шт. (${pack.name})`);
      saveState(); renderActiveView();
    }

    function handleStagePackClick() {
      if ((state.packInventory[state.selectedPackId] || 0) > 0) openPacks(1); else buySelectedPack(1);
    }

    function openPacks(count) {
      if (isBusy) return;
      const pack = PACKS.find(p => p.id === state.selectedPackId);
      const have = state.packInventory[pack.id] || 0;
      if (have <= 0) { haptic('warning'); showToast('Нет паков в наличии'); return; }

      const toOpen = Math.min(count, have);
      state.packInventory[pack.id] -= toOpen;
      const drops = [];
      for (let i = 0; i < toOpen; i++) {
        const rank = rollRank(pack.weights);
        const pool = CARDS_DB.filter(c => c.rank === rank);
        const card = pool[Math.floor(Math.random() * pool.length)];
        const isNew = !(state.owned[card.id] > 0);
        state.owned[card.id] = (state.owned[card.id] || 0) + 1;
        drops.push({ card, isNew });
      }
      mission('packs',toOpen);state.stats.packsOpened += toOpen; state.stats.totalDrops += toOpen;
      addXP(pack.xp * toOpen); saveState();

      if (!state.settings.packAnimation || toOpen > 1) {
        drops.sort((a, b) => RANKS[b.card.rank].order - RANKS[a.card.rank].order);
        SoundFX.packPop(RANKS[drops[0].card.rank].animTier); haptic('success');
        if (toOpen === 1) {
          const d = drops[0];
          showToast(`[${d.card.rank}] ${d.card.name} ${d.isNew ? '(НОВАЯ)' : '(Дубль)'}`);
        } else showMultiOpenModal(pack, drops);
        renderActiveView();
        if(toOpen===1&&drops[0].isNew)offerSouls([drops[0].card.id]);
        return;
      }
      playSingleOpenAnimation(pack, drops[0]);
    }

    function playSingleOpenAnimation(pack, drop) {
      isBusy = true;
      const ov = document.getElementById('openingOverlay'), rays = document.getElementById('openingRays');
      const burst = document.getElementById('openingBurst'), parts = document.getElementById('openingParticles');
      const hype = document.getElementById('openingHypeTag'), clone = document.getElementById('openingPackClone');
      const stage = document.getElementById('revealCardStage');
      const rInfo = RANKS[drop.card.rank], pInfo = RANKS[pack.id], tier = rInfo.animTier;

      ov.classList.remove('screen-shake'); ov.style.setProperty('--ov-bg', `${pInfo.color}30`);
      rays.className = 'opening-rays'; burst.className = 'opening-burst'; parts.innerHTML = '';
      hype.style.display = 'none'; hype.className = 'opening-hype-tag';
      stage.className = 'reveal-card-stage'; stage.innerHTML = '';

      if (tier === 'ur') { hype.textContent = 'Ранг UR'; hype.classList.add('ur-tag'); hype.style.display = 'inline-block'; }
      else if (tier === 'high' || tier === 'mid') { hype.textContent = `РАНГ ${drop.card.rank}`; hype.style.setProperty('--tag-color', rInfo.color); hype.style.display = 'inline-block'; }

      clone.innerHTML = `<div class="pack-foil charge-anim" style="--pack-glow:${pInfo.color};">${renderPackVisual(pack)}</div>`;
      ov.classList.add('active'); SoundFX.packCharge();
      haptic(tier === 'ur' || tier === 'high' ? 'heavy' : 'medium');

      setTimeout(() => {
        clone.innerHTML = '';
        ov.style.setProperty('--ov-bg', `${rInfo.color}38`);
        burst.style.setProperty('--burst-color', rInfo.color); burst.classList.add('flash');
        if (tier === 'ur' || tier === 'high') { rays.style.setProperty('--rays-color', `${rInfo.color}48`); rays.classList.add('spin'); }
        const pCnt = state.settings.calm || state.settings.light || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : tier==='ur'?20:tier==='high'?14:7;
        for (let i = 0; i < pCnt; i++) {
          const ang = (Math.PI * 2 * i) / pCnt, dist = 85 + Math.random() * 145;
          const d = document.createElement('div'); d.className = 'spark-dot';
          d.style.setProperty('--tx', Math.round(Math.cos(ang)*dist)+'px'); d.style.setProperty('--ty', Math.round(Math.sin(ang)*dist)+'px');
          d.style.setProperty('--sp-color', rInfo.palette[i % rInfo.palette.length]);
          parts.appendChild(d);
        }
        SoundFX.packPop(tier); haptic('success');

        stage.innerHTML = `
          ${renderFramedCard(drop.card, { size: 'lg', forceUnlocked: true, holo: true })}
          <div style="font-size:12px;font-weight:900;color:${drop.isNew ? 'var(--emerald)' : 'var(--gold-bright)'};text-align:center;">
            ${drop.isNew ? 'Новая карта' : 'Дубль для улучшения'} • +${pack.xp} XP
          </div>`;
        stage.classList.add('show');
      }, 1020);

      setTimeout(() => {
        ov.classList.remove('active', 'screen-shake');
        rays.className = 'opening-rays'; parts.innerHTML = '';
        isBusy = false; renderActiveView();
        if(drop.isNew)offerSouls([drop.card.id]);
      }, tier === 'ur' ? 2850 : 2450);
    }

    const pendingSoulDrops=[]
    function showMultiOpenModal(pack, drops) {
      pendingSoulDrops.length=0
      for(const d of drops)if(d.isNew&&soulForms.has(d.card.id))pendingSoulDrops.push(d.card.id)
      const grouped=new Map()
      for(const d of drops){
        if(!grouped.has(d.card.id))grouped.set(d.card.id,{...d,n:0})
        grouped.get(d.card.id).n++
      }
      const rewards=drops.length>10?[...grouped.values()]:drops
      document.getElementById('multiModalContent').innerHTML = `
        <div style="font-size:15px;font-weight:900;color:var(--gold-bright);">Призыв ${pack.id} · ×${drops.length}</div>
        <div style="font-size:11px;color:var(--emerald);font-weight:700;">Получено +${formatNum(pack.xp * drops.length)} XP</div>
        <div class="multi-drop-grid" data-count="${rewards.length}">
          ${rewards.map(d => `
            <div style="position:relative;">
              ${renderFramedCard(d.card, { size: 'sm', forceUnlocked: true })}
              ${d.n>1?'<b class="rewardCount">×'+d.n+'</b>':''}
              ${d.isNew ? '<span style="position:absolute;top:5px;right:4px;z-index:9;background:var(--emerald);color:#08090d;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:4px;">Новая</span>' : ''}
            </div>`).join('')}
        </div>
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('multiModal')">Забрать всё</button>`;
      document.getElementById('multiModal').classList.add('open');
    }

    // =========================================================================
    // 11. ПРОКАЧКА КАРТ (С НОВОЙ РАМКОЙ И СТИХИЕЙ)
    // =========================================================================
    function trainingCost(card){
      const {copiesNeeded,coinsNeeded}=getCardUpgradeCost(card)
      const spent=Math.min(copiesNeeded,Math.max(0,(state.owned[card.id]||0)-1))
      const extra=(copiesNeeded-spent)*RANKS[card.rank].value*2
      return {total:coinsNeeded+extra,spent,extra}
    }
    function upgradeCardLevel(cardId) {
      const card = heroBy(cardId);
      const dups = (state.owned[cardId] || 0) - 1;
      const { maxed, copiesNeeded, coinsNeeded } = getCardUpgradeCost(card);
      const cost=trainingCost(card);
      if (maxed || dups<0 || state.coins<cost.total) return;
      state.owned[cardId]-=cost.spent; state.coins-=cost.total;
      const oldStars=starCount(card)
      state.cardLevels[cardId] = getCardLevel(cardId) + 1;
      addXP(20 * RANKS[card.rank].order);
      SoundFX.win(); haptic('success');
      showToast(`${card.name} повышена до LVL ${state.cardLevels[cardId]}`);
      saveState(); openCardModal(cardId); renderActiveView();
      if(starCount(card)>oldStars){
        byId('cardModalContent').querySelector('.arcStars').classList.add('kindle')
        showToast(`${card.name} · ${starCount(card)} ★`)
      }
    }

    // =========================================================================
    // 12. АПГРЕЙДЕР
    // =========================================================================
    let upgSelectedInputs = [], upgTargetId = null, upgCurrentAngle = 0;
    let drawerMode = 'my', drawerRankFilter = 'ALL';

    function openUpgraderDrawer(mode) {
      if (isBusy) return;
      SoundFX.click(); drawerMode = mode; drawerRankFilter = 'ALL';
      document.getElementById('drawerSearch').value = '';
      document.getElementById('drawerTitle').textContent = mode === 'my' ? 'Выбор карт для ставки (до 5 шт.)' : 'Выбор желаемой карты';
      document.getElementById('drawerDupsWrap').style.display = mode === 'my' ? 'flex' : 'none';
      renderDrawerRankChips(); renderDrawerGrid();
      document.getElementById('upgraderDrawer').classList.add('open');
    }
    function closeUpgraderDrawer() { document.getElementById('upgraderDrawer').classList.remove('open'); updateUpgraderUI(); }
    function renderDrawerRankChips() {
      const ranks = drawerMode === 'target' ? ['ALL', ...RANK_KEYS.slice(1)] : ['ALL', ...RANK_KEYS];
      document.getElementById('drawerRankChips').innerHTML = ranks.map(r => `<button class="chip ${drawerRankFilter === r ? 'active' : ''}" onclick="setDrawerRank('${r}')">${r === 'ALL' ? 'Все' : r}</button>`).join('');
    }
    function setDrawerRank(r) { SoundFX.click(); drawerRankFilter = r; renderDrawerRankChips(); renderDrawerGrid(); }

    function renderDrawerGrid() {
      const grid = document.getElementById('drawerGrid');
      const q = (document.getElementById('drawerSearch').value || '').trim().toLowerCase();
      const dupsOnly = document.getElementById('drawerDupsOnly').checked;

      if (drawerMode === 'my') {
        const list = CARDS_DB.filter(c => {
          const cnt = state.owned[c.id] || 0;
          if (cnt <= 0 || (dupsOnly && cnt <= 1)) return false;
          if (drawerRankFilter !== 'ALL' && c.rank !== drawerRankFilter) return false;
          if (q && !soulSearch(c).toLowerCase().includes(q)) return false;
          return true;
        }).sort((a, b) => RANKS[b.rank].order - RANKS[a.rank].order);

        if (!list.length) {
          grid.innerHTML = `<div style="grid-column:span 3;text-align:center;font-size:12px;color:var(--text-dim);padding:24px 10px;">Нет подходящих карт. Сними фильтр «Дубли» или открой паки.</div>`;
          return;
        }
        grid.innerHTML = list.map(c => {
          const used = upgSelectedInputs.filter(id => id === c.id).length;
          const left = Math.max(0,(state.owned[c.id] || 0) - used - 1);
          return `
            <div class="drawer-card ${used > 0 ? 'selected' : ''}" onclick="toggleUpgInput('${c.id}')">
              ${renderFramedCard(c, { size: 'sm', forceUnlocked: true })}
              ${used > 0 ? `<span style="position:absolute;top:6px;right:6px;z-index:9;background:var(--emerald);color:#08090d;font-size:9px;font-weight:900;padding:1px 5px;border-radius:4px;">+${used}</span>` : ''}
              <div style="font-size:9.5px;color:var(--text-dim);font-weight:800;">Дубли: ${left}</div>
            </div>`;
        }).join('');
      } else {
        const list = CARDS_DB.filter(c => RANKS[c.rank].order >= 2 && (drawerRankFilter === 'ALL' || c.rank === drawerRankFilter) && (!q || soulSearch(c).toLowerCase().includes(q)))
          .sort((a, b) => RANKS[b.rank].order - RANKS[a.rank].order);
        grid.innerHTML = list.map(c => `
          <div class="drawer-card ${upgTargetId === c.id ? 'target-selected' : ''}" onclick="selectUpgTarget('${c.id}')">
            ${renderFramedCard(c, { size: 'sm', forceUnlocked: true })}
          </div>`).join('');
      }
    }

    function toggleUpgInput(cardId) {
      if (isBusy) return;
      const used = upgSelectedInputs.filter(id => id === cardId).length, owned = state.owned[cardId] || 0;
      if(owned<2)return showToast('Последняя копия остаётся в коллекции');
      if (used >= owned-1) {
        const idx = upgSelectedInputs.lastIndexOf(cardId);
        if (idx !== -1) upgSelectedInputs.splice(idx, 1);
      } else if (upgSelectedInputs.length >= 5) { showToast('Максимум 5 карт в ставке'); return; }
      else {

        upgSelectedInputs.push(cardId);
      }
      SoundFX.click(); updateUpgraderUI(); renderDrawerGrid();
    }
    function selectUpgTarget(cardId) { if (isBusy) return; SoundFX.click(); upgTargetId = cardId; closeUpgraderDrawer(); }

    function autoPickDuplicates(targetPct) {
      if (isBusy) return;
      const tCard = heroBy(upgTargetId);
      if (!tCard) { showToast('Сначала выбери желаемую карту'); openUpgraderDrawer('target'); return; }
      const neededVal = (targetPct / 85) * RANKS[tCard.rank].value;
      const spares = [];
      for (const c of CARDS_DB) {
        const extra = (state.owned[c.id] || 0) - 1;
        for (let i = 0; i < Math.min(extra,5); i++) spares.push({ id: c.id, val: RANKS[c.rank].value });
      }
      if (!spares.length) { showToast('Нет свободных дублей'); return; }
      spares.sort((a, b) => b.val - a.val);
      const picked = []; let sum = 0;
      for (const s of spares) {
        if (picked.length >= 5) break;
        if (sum + s.val <= neededVal * 1.15 || picked.length === 0) { picked.push(s.id); sum += s.val; if (sum >= neededVal * 0.92) break; }
      }
      upgSelectedInputs = picked; SoundFX.click(); updateUpgraderUI(); showToast(`Подобрано дублей: ${picked.length} шт.`);
    }

    function clearUpgrader() { if (isBusy) return; upgSelectedInputs = []; upgTargetId = null; document.getElementById('upgCoinSlider').value = 0; updateUpgraderUI(); }
    function getUpgraderCalc(withCoins=true) {
      let inputVal = 0;
      for (const id of upgSelectedInputs) { const c = heroBy(id); if (c) inputVal += RANKS[c.rank].value; }
      const sliderPct = withCoins ? Number(document.getElementById('upgCoinSlider')?.value || 0) : 0;
      const maxBoost = Math.min(state.coins, Math.max(500, Math.round(inputVal * 1.5)));
      const coinBoost = Math.round((sliderPct / 100) * maxBoost);
      const targetCard = heroBy(upgTargetId);
      if (!targetCard || !upgSelectedInputs.length) return { chance: 0, coinBoost, inputVal };
      const chance = Math.max(1, Math.min(75, Math.round(((inputVal + coinBoost * 0.75) / RANKS[targetCard.rank].value) * 85 * 10) / 10));
      return { chance, coinBoost, inputVal };
    }

    function updateUpgraderUI() {
      const { chance, coinBoost } = getUpgraderCalc();
      document.getElementById('upgCoinBoostVal').innerHTML = `${coinBoost && chance ? '+'+Number((chance-getUpgraderCalc(false).chance).toFixed(1))+' п.п. · ':''}${formatNum(coinBoost)} ${ico('coin', 14)}`;
      document.getElementById('upgChanceText').textContent = `${chance}%`;
      document.getElementById('wheelChanceArc').style.strokeDashoffset = (2 * Math.PI * 76) * (1 - chance / 100);

      const inSlot = document.getElementById('upgInputSlot');
      inSlot.classList.toggle('filled', upgSelectedInputs.length > 0);
      const target=heroBy(upgTargetId)
      for(const [slot,label,items,hint] of [
        [inSlot,'Ставка · '+upgSelectedInputs.length+'/5',upgSelectedInputs.map(id=>heroBy(id)),'Выбрать дубли'],
        [byId('upgTargetSlot'),'Желаемая карта',target?[target]:[],'Выбрать цель']
      ]){
        slot.classList.toggle('filled',!!items.length)
        slot.innerHTML=`<b>${label}</b><div class="offering" style="--n:${items.length}">${items.length?items.map(c=>renderFramedCard(c,{forceUnlocked:true})).join(''):ico('spark',35)}</div><small>${items.length?'Изменить':hint}</small>`
      }
      const button=byId('upgSpinBtn')
      button.disabled=!(upgSelectedInputs.length && target && !isBusy)
      button.textContent=isBusy?'Ритуал…':chance?'Усилить · '+chance+'%':!upgSelectedInputs.length?'Нужны дубли':'Нужна цель'
      byId('upgStatusText').textContent=chance?'Шанс успеха':'Выбери карты'
      byId('upgStatusText').dataset.risk=chance?'Риск '+Number((100-chance).toFixed(1))+'%':''
    }

    function spinUpgrader() {
      if (isBusy) return;
      const { chance, coinBoost, inputVal } = getUpgraderCalc();
      const targetCard = heroBy(upgTargetId);
      if (!targetCard || !upgSelectedInputs.length) return;
      if(upgSelectedInputs.some(id=>upgSelectedInputs.filter(x=>x===id).length>=(state.owned[id]||0))){clearUpgrader();showToast('Состав коллекции изменился');return}

      isBusy = true; document.getElementById('upgSpinBtn').disabled = true;
      byId('upgSpinBtn').textContent='Ритуал…'
      for (const id of upgSelectedInputs) state.owned[id] = Math.max(0, (state.owned[id] || 0) - 1);
      state.coins = Math.max(0, state.coins - coinBoost);

      const isWin = Math.random() * 100 < chance;
      const targetDeg = isWin ? (Math.random() * Math.max(1, chance * 3.6 - 4) + 2) : (chance * 3.6 + 4 + Math.random() * Math.max(5, (100 - chance) * 3.6 - 8));
      upgCurrentAngle = Math.ceil(upgCurrentAngle / 360) * 360 + 360 * 5 + targetDeg;
      document.getElementById('wheelPointerWrap').style.transform = `rotate(${upgCurrentAngle}deg)`;

      let ticks = 0;
      const tickInt = setInterval(() => { ticks++; SoundFX.tick(); if (ticks % 4 === 0) haptic('light'); if (ticks >= 22) clearInterval(tickInt); }, 140);

      setTimeout(() => {
        clearInterval(tickInt);
        const firstWin=isWin&&!state.owned[targetCard.id]
        if (isWin) {
          state.owned[targetCard.id] = (state.owned[targetCard.id] || 0) + 1;
          state.stats.upgWins += 1;
          addXP(Math.max(15, RANKS[targetCard.rank].order * 18));
          SoundFX.win(); haptic('success');
          showToast(`УСПЕХ: Выбита [${targetCard.rank}] ${targetCard.name}`);
        } else {
          state.stats.upgLosses += 1;
          const xp = Math.max(10, Math.min(250, Math.round(inputVal * 0.025)));
          addXP(xp); SoundFX.lose(); haptic('error');
          showToast(`Неудача · Дубли −${upgSelectedInputs.length} · Монеты −${formatNum(coinBoost)} · +${xp} XP`);
        }
        upgSelectedInputs = []; document.getElementById('upgCoinSlider').value = 0;
        isBusy = false; saveState(); updateUpgraderUI(); renderTopbarAndIdle();
        if(firstWin)offerSouls([targetCard.id]);
      }, 3550);
    }

    function renderPacksView() {
      const pack = PACKS.find(p => p.id === state.selectedPackId) || PACKS[0];
      const ri = RANKS[pack.id], qty = state.packInventory[pack.id] || 0;

      document.getElementById('stageBox').style.setProperty('--stage-aura', `${ri.color}2b`);
      const pill = document.getElementById('stageRankPill');
      pill.textContent = `РАНГ ${pack.id}`;
      pill.style.setProperty('--pack-glow', ri.color);
      const [, ,metal,jewel]=editions[RANK_KEYS.indexOf(pack.id)]
      byId('stageBox').style.setProperty('--enamel',jewel)
      byId('stageBox').style.setProperty('--edge',metal)
      document.getElementById('stageQtyPill').textContent = `В наличии: ${qty} шт.`;

      const foil = document.getElementById('stagePackFoil');
      foil.style.setProperty('--pack-glow', ri.color);
      foil.classList.toggle('tier-ur', ri.animTier === 'ur');
      foil.innerHTML = renderPackVisual(pack);

      document.getElementById('stagePackName').textContent = `${pack.name} • ${pack.series}`;
      const values=Object.entries(pack.weights).filter(([,n])=>n>0)
      const sum=values.reduce((n,[,w])=>n+w,0)
      byId('stagePackOdds').innerHTML=values.map(([rank,w])=>`<span><b style="--rank-light:${editions[RANK_KEYS.indexOf(rank)][2]}">${rank}</b> ${w*100/sum}%</span>`).join('')
      const openBtn = document.getElementById('stageOpenBtn');
      openBtn.disabled = qty <= 0;
      openBtn.textContent = qty > 0 ? 'Открыть ×1' : 'Нет в наличии';
      openBtn.classList.toggle('btn-primary',qty>0);
      const buyBtn = document.getElementById('stageBuyBtn');
      buyBtn.disabled = state.coins < pack.price;
      buyBtn.innerHTML = `Купить ${formatNum(pack.price)} ${ico('coin', 13, 'var(--gold)')}`;
      buyBtn.classList.toggle('btn-primary',!qty&&!buyBtn.disabled)

      document.getElementById('openX5Btn').disabled = qty < 5;
      document.getElementById('openX10Btn').disabled = qty < 10;
      const all=byId('openAllBtn')
      all.disabled=!qty
      all.textContent=qty?'Все ('+formatCompact(qty)+')':'Все'
      all.setAttribute('aria-label','Открыть все паки '+pack.id+' · '+qty)
      document.getElementById('buyX5Btn').disabled = state.coins < pack.price * 5;

      const total = RANK_KEYS.reduce((s, r) => s + (state.packInventory[r] || 0), 0);
      document.getElementById('totalPacksOwnedLabel').textContent = `Всего: ${total}`;
      document.getElementById('packStrip').innerHTML = PACKS.map(p => {
        const q = state.packInventory[p.id] || 0;
        const isSel = p.id === state.selectedPackId;
        return `<button aria-pressed="${isSel}" aria-label="Пак ${p.id}, ${q} шт." class="mini-pack-item ${isSel ? 'selected' : ''} ${q === 0 ? 'empty' : ''}" onclick="selectPack('${p.id}')">${renderPackVisual(p)}<span class="mini-pack-letter" style="color:${RANKS[p.id].color};">${p.id}</span><span class="mini-pack-qty">${q} шт.</span><span class="mini-pack-sub">${isSel ? 'Выбрано' : formatCompact(p.price)}</span></button>`;
      }).join('');
      const strip=byId('packStrip'),selected=strip.querySelector('.selected')
      if(selected){
        const left=selected.getBoundingClientRect().left-strip.getBoundingClientRect().left
        if(left<-1||left+selected.offsetWidth>strip.clientWidth+1)
          strip.scrollLeft+=left-strip.clientWidth/2+selected.offsetWidth/2
      }
      const mainPack=byId('stageBox').querySelector('.pack-3d-wrap')
      mainPack.setAttribute('aria-label',qty?'Открыть '+pack.name:'Купить '+pack.name+' за '+formatNum(pack.price))
      mainPack.disabled=!qty && buyBtn.disabled
    }
    function selectPack(id) { if (isBusy) return; SoundFX.click(); state.selectedPackId = id; renderPacksView();saveState(); }

    function moveStrip(direction){
      const strip=byId('packStrip')
      strip.scrollBy({left:direction*(strip.clientWidth-48),behavior:lowMotion()?'instant':'smooth'})
    }
    let albumFilter='all',albumSort='rankDesc'
    function renderFilterChips(){
      const select=(id,key,values,title)=>{
        byId(id).innerHTML=`<select aria-label="${title}">${['ALL',...values].map(k=>`<option value="${k}" ${state[key]===k?'selected':''}>${k==='ALL'?'Все':ELEMENTS[k]?.name||k}</option>`).join('')}</select>`
      }
      select('rankFilterChips','filterRank',RANK_KEYS,'Ранг')
      select('elemFilterChips','filterElem',ELEMENT_KEYS,'Стихия')
    }
    function showAlbumFilters(){
      renderFilterChips()
      byId('ownership').value=albumFilter
      byId('sortSelect').value=albumSort
      byId('albumDialog').showModal()
    }
    function resetAlbumFilters(){
      for(const field of byId('albumDialog').querySelectorAll('select'))field.selectedIndex=0
    }
    function applyAlbumFilters(){
      albumFilter=byId('ownership').value
      albumSort=byId('sortSelect').value
      state.filterRank=byId('rankFilterChips').firstChild.value
      state.filterElem=byId('elemFilterChips').firstChild.value
      byId('albumDialog').close()
      SoundFX.click()
      renderInventory()
      saveState()
    }
    function renderInventory() {
      const have=getUniqueCount(), total=CARDS_DB.length
      const active=[albumFilter!=='all',albumSort!=='rankDesc',state.filterRank!=='ALL',state.filterElem!=='ALL'].filter(Boolean).length
      byId('openFilters').textContent='Фильтры'+(active?' · '+active:'')
      byId('album').innerHTML=`<div><strong>${have===total?'Собраны все':'Собрано'} <span>${have} / ${total}</span></strong><progress aria-label="Коллекция" max="${total||1}" value="${have}"></progress></div>`
      const q=byId('searchInput').value.trim().toLowerCase(),sort=albumSort
      const grid=byId('inventoryGrid'),key=[albumFilter,sort,state.filterElem,state.filterRank,q].join(':')
      const previous=grid.dataset.key===key?grid.scrollTop:0
      grid.dataset.key=key
      const list = CARDS_DB.filter(c =>
        (albumFilter==='all'||(albumFilter==='owned')===!!state.owned[c.id]) &&
        (state.filterRank === 'ALL' || c.rank === state.filterRank) &&
        (state.filterElem === 'ALL' || c.element === state.filterElem) &&
        (!q || soulSearch(c).toLowerCase().includes(q))
      );
      const power=sort==="powerDesc"?powerLookup():null
      list.sort((a, b) => {
        const ca = state.owned[a.id] || 0, cb = state.owned[b.id] || 0;
        if (sort === 'rankDesc') return RANKS[b.rank].order - RANKS[a.rank].order || cb - ca;
        if (sort === 'powerDesc') return power(b) - power(a);
        if (sort === 'countDesc') return cb - ca;
        return (cb > 0 ? 1 : 0) - (ca > 0 ? 1 : 0) || RANKS[b.rank].order - RANKS[a.rank].order;
      });
      document.getElementById('invOwnedCount').textContent = getUniqueCount();
      document.getElementById('invTotalCount').textContent = CARDS_DB.length;
      if(!list.length){albumObserver?.disconnect();byId('inventoryGrid').innerHTML='<p style="grid-column:1/-1;text-align:center">'+(have===total&&albumFilter==='missing'?'Все карты собраны!':'Нет карт по этим фильтрам')+'</p>';return}
      mountAlbum(list)
      grid.scrollTop=previous
    }
let albumObserver
function mountAlbum(list){
 const grid=byId('inventoryGrid')
 albumObserver?.disconnect()
 const draw=c=>renderFramedCard(c,{showDup:true,onclick:`openCardModal('${c.id}')`})
 if(!window.IntersectionObserver){grid.innerHTML=list.map(draw).join('');return}
 albumObserver=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.innerHTML=(e.isIntersecting||e.target.contains(document.activeElement))?draw(list[e.target.dataset.index]):''
 },{rootMargin:'180px'})
 grid.innerHTML=list.map((_,i)=>`<div style="aspect-ratio:2/3" data-index="${i}"></div>`).join('')
 for(const el of grid.children)albumObserver.observe(el)
}

;
    // =========================================================================
    // 9. НАСТРОЙКИ И ОБНОВЛЁННОЕ ЧИТ-МЕНЮ (DEV)
    // =========================================================================
    function openSettingsModal() {
      SoundFX.click();
      document.getElementById('settingsModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;display:flex;align-items:center;gap:7px;">${ico('gear', 18, 'var(--gold)')} Настройки игры</div>
        ${state.activeTab==='profile'?'':`<button class="btn profileLink" onclick="hideModal('settingsModal');openPassport()">${accountPortrait()} Мой профиль ›</button>`}
        <label class="avatarSelect"><span id="avatarSample">${accountPortrait()}</span>Аватар<select onchange="setAvatar(this.value)"><option value="telegram">Telegram</option><option value="hero" ${state.settings.heroAvatar?"selected":""}>Персонаж лобби</option></select></label>
        <div class="setting-row"><div>Музыка<small style="display:block">Лунный вальс</small></div>
        <input type="range" aria-label="Громкость музыки" min="0" max="90" value="${state.settings.musicVolume}" style="width:35%;accent-color:#e6bc7b" oninput="state.settings.musicVolume=+this.value;Steel.volume()" onchange="saveState()">
        <label class="switch"><input type="checkbox" aria-label="Музыка" ${state.settings.music?'checked':''} onchange="toggleSetting('music',this.checked)"><span class="slider"></span></label></div>
        ${comfortPanel()}
        <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
          <div class="setting-row">Вибрация<label class="switch"><input aria-label="Вибрация" type="checkbox" ${state.settings.vibration!==false?'checked':''} onchange="toggleSetting('vibration',this.checked)"><span class="slider"></span></label></div>
          <div class="setting-row">Лёгкая графика<label class="switch"><input type="checkbox" ${state.settings.light?'checked':''} onchange="toggleSetting('light',this.checked)"><span class="slider"></span></label></div>
          <div class="setting-row">
            <div><div style="font-size:12.5px;font-weight:800;">Анимация открытия паков</div><div style="font-size:10.5px;color:var(--text-dim);">Отключи для мгновенного дропа</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.packAnimation ? 'checked' : ''} onchange="toggleSetting('packAnimation', this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div style="font-size:12.5px;font-weight:800;">Звуки открытия паков</div><div style="font-size:10.5px;color:var(--text-dim);">Зарядка, вспышка и фанфары</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.packSounds ? 'checked' : ''} onchange="toggleSetting('packSounds', this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><div style="font-size:12.5px;font-weight:800;">Звуки интерфейса</div><div style="font-size:10.5px;color:var(--text-dim);">Клики, монеты, рулетка</div></div>
            <label class="switch"><input type="checkbox" ${state.settings.uiSounds ? 'checked' : ''} onchange="toggleSetting('uiSounds', this.checked)" /><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div>Звуки битвы<small style="display:block">Клинки и удары · рейд, арена, башня</small></div>
            <label class="switch"><input aria-label="Звуки битвы" type="checkbox" ${state.settings.battleSounds?'checked':''} onchange="toggleSetting('battleSounds',this.checked)"><span class="slider"></span></label>
          </div>
        </div>
        <div class="book"><button onclick="exportGame()">Экспорт</button><button onclick="byId('loadGame').click()">Импорт</button><input id="loadGame" type="file" accept=".json" hidden onchange="importGame(this.files[0])"></div>
        ${qaStorage.getItem(STORAGE_KEY+"_beforeGear")?'<button class="btn" onclick="restoreBeforeGear()">Восстановить профиль до снаряжения</button>':""}
        <button class="btn btn-primary" style="width:100%;" onclick="hideModal('settingsModal')">Готово</button>`;
      document.getElementById('settingsModal').classList.add('open');
    }
    function toggleSetting(key, val) { state.settings[key] = val; document.documentElement.classList.toggle('light',!!state.settings.light); saveState(); if(key==='music'){Steel.activate();Steel.sync()}else if(key==='battleSounds'){if(val)Steel.play('crit');else Steel.stop()}else if(val)SoundFX.click(); }

    function openCheatModal() {
      SoundFX.click();
      document.getElementById('cheatModalContent').innerHTML = `
        <div style="font-size:16px;font-weight:900;color:var(--gold-bright);display:flex;align-items:center;gap:7px;">${ico('wrench', 17, 'var(--gold)')} Панель читов (DEV)</div>
        ${testProgressControls()}
        <div style="display:flex;flex-direction:column;gap:7px;width:100%;">
          <button class="btn" onclick="applyCheat('coins100k')">${ico('coin', 14)} +100 000 монет</button>
          <button class="btn btn-primary" style="width:100%;" onclick="applyCheat('coins1m')">${ico('coin', 14)} +1 000 000 монет</button>
          <button class="btn btn-crimson" style="width:100%;" onclick="applyCheat('packs5')">${ico('pack', 14)} +5 паков КАЖДОГО ранга (F → UR)</button>
          <button class="btn btn-emerald" style="width:100%;" onclick="applyCheat('unlockAll')">${ico('cards', 14)} Открыть все ${CARDS_DB.length} карт (тест всех рамок)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('resetRoulette')">${ico('roulette', 14, 'var(--gold)')} Сбросить таймер рулетки (крутить снова)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('potions5')">${ico('potion', 14, 'var(--emerald)')} +5 ВСЕХ зелий (включая Воскрешение)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('trophies300')">${ico('trophy', 14, 'var(--gold)')} +300 кубков Арены (тест Лиг)</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('towerBoss')">${ico('tower', 14, 'var(--crimson-glow)')} Прыгнуть к следующему Боссу Башни</button>
          <button class="btn btn-secondary" style="width:100%;" onclick="applyCheat('xp5k')">${ico('bolt', 14, 'var(--ice)')} +5 000 XP + Энергия Арены</button>
        </div>
        <button class="btn btn-secondary" style="width:100%;" onclick="hideModal('cheatModal')">Закрыть</button>`;
      document.getElementById('cheatModal').classList.add('open');
      byId('cheatModalContent').scrollTop=0;
    }

    function testProgressControls(){
      const g=guild()
      return `<section class="testProgress">
        <h3>Двойственность души</h3>
        <button onclick="applyCheat('souls')">Получить карты с двумя обликами</button>
        <small>${[...soulOriginals.values()].map(c=>c.name).join(', ')} · без повторных копий</small>
        <h3>Оружие</h3>
        <div class="testRow">
          <select id="testWeapon" aria-label="Выбрать оружие">${arsenal.map(w=>`<option value="${w.id}">${gradeW[w.rank]} · ${w.name}</option>`).join('')}</select>
          <button onclick="testWeaponGrant(byId('testWeapon').value)">Выдать</button>
        </div>
        <small>Повторная выдача добавит один дубль</small>
        <button onclick="testWeaponGrant('all')">Все ${arsenal.length} предметов + дубли</button>
        <h3>Снаряжение</h3><button onclick="kitCheat()">60 предметов, дубли и знаки</button><h3>Гильдия${g?' · Ур. '+g.lvl+' / 20':''}</h3>
        ${!g?'<small>Для прокачки вступи в гильдию</small>':g.lvl>=20?'<small>Достигнут максимальный уровень</small>':
        `<div class="testRow"><button onclick="testGuildLevel('one')">+1 ур.</button>
          <button onclick="testGuildLevel('crest')">Герб · ур. ${5*(1+Math.floor(g.lvl/5))}</button>
          <button onclick="testGuildLevel('max')">Макс. 20</button></div>`}
      </section>`
    }

    function testWeaponGrant(id){
      const all=id==='all',pick=all?arsenal[0]:armBy(id)
      if(!pick)return
      const duplicate=bag(pick).owned
      if(all)for(const w of arsenal){grantArm(w);bag(w).duplicates+=11}
      else grantArm(pick)
      armRank=armEl=''
      armState='all'
      selectedArm=pick.id
      hideModal('cheatModal')
      switchTab('weapons')
      byId('armory').scrollTop=0
      showToast(all?'Выдан весь арсенал и дубли':pick.name+(duplicate?' · +1 дубль':' · получено'))
    }

    function testGuildLevel(mode){
      GuildService.tick()
      const g=guild()
      if(!g||g.lvl>=20)return
      const target={one:g.lvl+1,crest:5*(1+Math.floor(g.lvl/5)),max:20}[mode]
      if(!Number.isInteger(target))return
      // Add whole levels while preserving earned XP below the cap.
      for(let lvl=g.lvl;lvl<target;lvl++)giveXP(guildXP(lvl))
      saveState()
      hideModal('cheatModal')
      guildUI('quests')
      showToast('Гильдия · Ур. '+g.lvl)
    }

    function applyCheat(type) {
      if (type === 'coins100k') { state.coins += 100000; showToast('+100 000 монет'); }
      else if (type === 'coins1m') { state.coins += 1000000; showToast('+1 000 000 монет'); }
      else if (type === 'packs5') { for (const r of RANK_KEYS) state.packInventory[r] = (state.packInventory[r] || 0) + 5; showToast('+5 паков всех рангов'); }
      else if(type==='souls'){for(const id of soulForms.keys())state.owned[id]=Math.max(1,state.owned[id]||0);showToast('Карты с двумя обликами доступны в коллекции')}
      else if (type === 'unlockAll') { for (const c of CARDS_DB) state.owned[c.id] = Math.max(2, state.owned[c.id] || 0); showToast(`Все ${CARDS_DB.length} карт открыты (по x2)`); }
      else if (type === 'resetRoulette') { state.roulette.lastSpinDate = null; showToast('Рулетка снова доступна!'); }
      else if (type === 'potions5') { for (const k of ITEM_KEYS) state.items[k] = (state.items[k] || 0) + 5; showToast('+5 всех зелий добавлено'); }
      else if (type === 'trophies300') { state.arena.trophies += 300; state.arena.peakTrophies = Math.max(state.arena.peakTrophies, state.arena.trophies); showToast(`Кубки: ${state.arena.trophies} (${getLeagueByTrophies().name})`); }
      else if (type === 'towerBoss') { const nextB = Math.ceil(state.tower.floor / 10) * 10; state.tower.floor = (nextB === state.tower.floor ? nextB + 10 : nextB); state.tower.maxFloor = Math.max(state.tower.maxFloor, state.tower.floor - 1); showToast(`Этаж Башни: ${state.tower.floor} (БОСС)`); }
      else if (type === 'xp5k') { addXP(5000); state.arena.energy = state.arena.maxEnergy; showToast('+5 000 XP и полная энергия'); }
      SoundFX.coin(); haptic('success'); saveState(); renderActiveView();
    }


const comfortFields=[
 ['brightness','Яркость фона',55,110,80],
 ['saturation','Насыщенность фона',30,115,87],
 ['shine','Свечение',0,100,55]
]
function comfortValue(key){
 const [, ,lo,hi,base]=comfortFields.find(row=>row[0]===key)
 const n=Number(state.settings[key])
 return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):base
}
function applyComfort(){
 const root=document.documentElement
 const night=!!state.settings.night
 const tone=String([1,2].includes(state.settings.tone)?state.settings.tone:0)
 if(root.dataset.tone!==tone)root.dataset.tone=tone
 const brightness=comfortValue('brightness')/100*(night?.75:1)
 const saturation=comfortValue('saturation')/100*(night?.87:1)
 const shine=comfortValue('shine')/100*(night?.55:1)
 const key=[brightness,saturation,shine,night,!!state.settings.calm].join('/')
 if(root.dataset.comfort===key)return
 root.dataset.comfort=key
 root.classList.toggle('night',night)
 root.classList.toggle('calm',!!state.settings.calm)
 for(const [name,n] of Object.entries({brightness,saturation,shine}))root.style.setProperty('--'+name,n)
}
function adjustComfort(input){
 state.settings[input.name]=input.type==='checkbox'?input.checked:Number(input.value)
 if(input.type==='range')input.nextElementSibling.textContent=input.value+'%'
 applyComfort()
}
function comfortPanel(){
 return `<fieldset class="comfort"><legend>Комфорт</legend>
 <label>Палитра<select class="select35" onchange="state.settings.tone=Number(this.value);applyComfort();saveState()">${["Индиго","Лунное серебро","Розовое золото"].map((n,i)=>`<option value="${i}" ${state.settings.tone===i?"selected":""}>${n}</option>`).join("")}</select></label>
 ${comfortFields.map(([key,label,lo,hi])=>`<label>${label}<input type="range" min="${lo}" max="${hi}" name="${key}" value="${comfortValue(key)}" oninput="adjustComfort(this)" onchange="saveState()"><output>${comfortValue(key)}%</output></label>`).join('')}
 ${[['night','Ночной режим'],['calm','Без декоративных анимаций']].map(([key,label])=>`<label>${label}<input type="checkbox" name="${key}" ${state.settings[key]?'checked':''} onchange="adjustComfort(this);saveState()"></label>`).join('')}
 <button type="button" onclick="resetComfort()">Вернуть стандартное оформление</button></fieldset>`
}
function resetComfort(){
 state.settings.tone=0
 for(const key of [...comfortFields.map(row=>row[0]),'night','calm'])delete state.settings[key]
 applyComfort();saveState()
 document.querySelector('#settingsModalContent .comfort').outerHTML=comfortPanel()
}

function safeText(value){
 return String(value??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
}
function accountPortrait(){
 const u=tg?.initDataUnsafe?.user
 const hero=state.settings.heroAvatar
 const letters=[u?.first_name,u?.last_name].filter(Boolean).map(s=>Array.from(s.trim())[0]).join('').toUpperCase()
 let photo=''
 if(!hero&&/^https:\/\//i.test(u?.photo_url||''))photo=`<img alt="" referrerpolicy="no-referrer" src="${safeText(u.photo_url)}" onerror="this.remove()">`
 if(hero&&favorite())photo=renderCharacterArt(favorite())
 return `<span class="userSeal" role="img" aria-label="Аватар игрока">${hero||!letters?ico('star',18):safeText(letters)}${photo}</span>`
}
function setAvatar(value){
 state.settings.heroAvatar=value==='hero'
 saveState();renderTopbarAndIdle()
 if(state.activeTab==='profile')renderProfileView()
 byId('avatarSample').innerHTML=accountPortrait()
}

;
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

      const main=state.profileTab==='main'
      const screen=[state.profileTab,state.hofCategory,achievementGroup].join('/')
      const offset=box.dataset.screen===screen?box.scrollTop:0
      box.dataset.screen=screen
      if (main) {
        const maxed=state.level>=100,cap=getXpForNextLevel(state.level)
        const lg=getLeagueByTrophies(),count=getUniqueCount()
        box.innerHTML=`<section class="passport"><button class="medal" aria-label="Изменить аватар" onclick="openSettingsModal()">${accountPortrait()}</button><div><strong title="${safeText(getMyDisplayName())}">${safeText(getMyDisplayName())}</strong>
        <div class="duelhead"><span>Ур. ${state.level}</span>${stat('xp',maxed?'MAX':formatNum(state.xp)+' / '+formatNum(cap)+' XP')}</div>
        <progress aria-label="Опыт уровня" value="${maxed?1:state.xp}" max="${maxed?1:cap}"></progress></div></section>
        <div class="records"><button onclick="switchTab('inventory')">${navigationEmblem("inventory")} Коллекция <b>${count} / ${CARDS_DB.length}</b></button>
        <button onclick="switchTab('battle');switchBattleTab('arena')">${navigationEmblem("battle")} Победы <b>${state.arena.wins}</b></button>
        <button onclick="switchTab('battle');switchBattleTab('tower')">${navigationEmblem("home")} Этаж <b>${state.tower.floor}</b></button>
        <button onclick="switchTab('battle')">${ico('swords',26)} Сила отряда <b>${formatNum(getSquadPower())}</b></button>
        <button onclick="switchTab('home')">${ico('coin',26)} Доход в час <b>${formatNum(getIncomePerHour())}</b></button></div>
        <button class="leagueSeal" onclick="passportLeague()">${renderRankBadgeImg(lg.id,92)}<span>${lg.name}　${stat('trophy',state.arena.trophies)}</span></button>
        <details class="profileMore"><summary>Подробнее</summary><div class="numbers">${metric('pack','Открыто',state.stats.packsOpened)}${metric('star','Апгрейды',state.stats.upgWins)}</div>
        </details><div class="actions"><button class="btn" onclick="openSettingsModal()">${ico('gear')} Настройки</button><button class="btn" onclick="switchProfileTab('ach')">Награды ›</button></div>
        <details><summary>Управление прогрессом</summary><button class="btn btn-danger" onclick="resetDemo()">Сбросить прогресс</button></details>`
      } else if (state.profileTab === 'hof') {
        const tabs={unique:['Карты','Уникальные карты без дублей','cards'],season:['Сезон','Кубки арены в этом сезоне','trophy'],alltime:['Пик','Рекорд кубков арены за всё время','crown'],tower:['Башня','Высший пройденный этаж','tower'],power:['Сила','Сила текущего отряда','swords']}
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
 box.innerHTML=`<div class="goals">${achievementMedal(17)}<span>Достижения</span><progress aria-label="Выполнено достижений" max="${records.length}" value="${total}"></progress>${total} / ${records.length}</div>
 <span role="status" id="awardNotice"></span><select class="groupChoice" aria-label="Категория достижений" onchange="achievementGroup=this.value;renderProfileView()"><option value="">Все достижения</option>${Object.entries(journeys).map(([k,[name]])=>`<option value="${k}" ${achievementGroup===k?'selected':''}>${name}</option>`).join('')}</select>
 <div class="ach-list">${entries.map(({a,i,cur,done,ready})=>`<article class="honour ${done?'complete':ready?'earned':''}">
 ${achievementMedal(i)}
 <section><strong>${a.title}</strong><small>${a.desc}</small><div class="track"><progress max="${a.target}" value="${cur}"></progress>${cur}/${a.target}</div>
 <div class="loot">${stat('coin','+'+formatNum(a.coins))} ${a.pack?`<span class="rewardPack">${renderPackVisual({id:a.pack})}</span> Пак ${a.pack}`:''}</div></section>
 ${done?'<span class="seal" aria-label="Получено">✓ <small>Получено</small></span>':ready?`<button class="btn btn-primary" onclick="claimAch('${a.id}')">Забрать</button>`:`<span>${Math.floor(cur/a.target*100)}%</span>`}</article>`).join('')}</div>`
}
// Atlas cells include a transparent margin. Do not crop artwork to the row.
function achievementMedal(i){
 const cell=i<50?i:([4,47,28,12,14,27,5,15,19,41,45,28,22,16,15,25,7,43,44,8,42,17][i-50]??17)
 return `<i class="insignia" aria-hidden="true" style="--mx:${cell%10*100/9}%;--my:${Math.floor(cell/10)*25}%"></i>`
}

;
    const PvPAdapter = {
      // Модуль готов к переключению на реальный сервер PvP (fetch('/api/arena/opponents'))
      getOpponents(myPower, league) {
        const names = [
          ['Kuro_Sama','KS'], ['SakuraQueen','SQ'], ['ZeroTwo_KZ','ZT'], ['MikuVibe','MV'],
          ['Ayanami_Rei','AR'], ['NekoHunter','NH'], ['Senpai_777','S7'], ['Rias_Gremory','RG']
        ].sort(() => Math.random() - 0.5);

        const base = Math.max(240, myPower);
        const mults = [0.85, 1.0, 1.18];
        // Match against actual playable card levels, including rank caps.
        return mults.map((m,idx)=>{
          let remaining=Math.round(base*m*(.96+Math.random()*.08))
          const squad=[]
          for(const share of [.37,.53,1]){
            const target=Math.max(100,remaining*share)
            const distance=rank=>Math.max(0,RANKS[rank].basePower-target,target-RANKS[rank].maxPower)
            const rank=[...RANK_KEYS].sort((a,b)=>distance(a)-distance(b))[0]
            const pool=CARDS_DB.filter(c=>c.rank===rank&&!squad.some(x=>x.card.id===c.id))
            const card=pool[Math.floor(Math.random()*pool.length)]
            const r=RANKS[rank]
            const progress=Math.min(1,Math.max(0,(target-r.basePower)/(r.maxPower-r.basePower)))
            const lvl=1+Math.round((r.maxLvl-1)*progress**(1/1.15))
            const power=baseCardPower(card,lvl)
            squad.push({card,lvl,power})
            remaining-=power
          }
          return {
            matchedPower:myPower,id: `pvp_${idx}`,
            name: names[idx][0],
            tag: names[idx][1],
            trophies: Math.max(0, state.arena.trophies + (idx - 1) * 45 + Math.round((Math.random() - 0.5) * 30)),
            totalPow:squad.reduce((sum,c)=>sum+c.power,0),
            squad,
            rewardCoins: Math.round(120 + league.id * 95 + idx * 70),
            rewardXp: Math.round(35 + league.id * 22 + idx * 15)
          };
        });
      }
    };

    let currentArenaOpps = [];
    let pendingBattleConfig = null;
    let prepSwapIdx = null;
    let battle = null;
    let battleTimer = null;

    function switchBattleTab(tab) {
      SoundFX.click(); state.battleTab = tab; renderTopbarAndIdle(); renderBattleHub(); saveState();
    }

    function refreshArenaOpponents() {
      SoundFX.click();
      currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), getLeagueByTrophies());
      renderBattleHub();
    }

    let shopSection='potions'
    function chooseStock(section){
      shopSection=section
      const box=byId('battleSubContent')
      renderItemShopSub(box)
      box.scrollTop=0
    }
    function renderItemShopSub(box) {
      const tabs=['potions','weapons','kits'].map((key,i)=>`<button aria-pressed="${shopSection===key}" onclick="chooseStock('${key}')">${['Зелья','Оружие','Снаряжение'][i]}</button>`).join('')
      const weapons=shopSection==='weapons'
      if(shopSection==='kits'){box.innerHTML=kitStore(tabs);return}
      box.innerHTML = `
        <div class="bt-shop">
          <div class="stockTabs">${tabs}</div>
          <header class="bt-shop-hero">
            <div class="bt-shop-scene ${weapons?'weaponShopScene':''}" aria-hidden="true"></div>
            <div class="bt-shop-copy"><h2>${weapons?'Лавка оружия':'Лавка зелий'}</h2></div>
          </header>
          <div class="bt-shop-list">
            ${weapons?armOffers():ITEM_KEYS.map(k => {
              const it = ITEMS_DB[k], qty = state.items[k] || 0;
              return `
                <article class="bt-shop-item ${it.rare ? 'is-rare' : ''}" style="--pc:${it.color};">
                  <div class="bt-shop-art">
                    <span class="bt-shop-glow" aria-hidden="true"></span>
                    ${renderPotionIconImg(k, 56)}
                  </div>
                  <div class="bt-shop-body">
                    <div class="bt-shop-name">${it.name}</div>
                    <p class="bt-shop-desc">${it.desc}</p>
                    <div class="bt-shop-meta">
                      <span class="bt-stock ${qty ? 'has' : 'zero'}">Остаток: ${qty}</span>
                      <span class="bt-limit">За бой: ${it.limit}</span>
                    </div>
                  </div>
                  <button class="bt-buy" ${state.coins < it.price ? 'disabled' : ''} onclick="buyPotion('${k}')" aria-label="Купить ${it.name} за ${formatNum(it.price)} монет">
                    <small>${state.coins < it.price ? 'Мало монет' : 'Купить'}</small><span>${ico('coin', 15)} ${formatNum(it.price)}</span>
                  </button>
                </article>`;
            }).join('')}
          </div>
        </div>`;
    }

    function buyPotion(key) {
      const it = ITEMS_DB[key];
      if (!it || state.coins < it.price) { SoundFX.lose(); showToast('Недостаточно монет'); return; }
      state.coins -= it.price;
      state.items[key] = (state.items[key] || 0) + 1;
      SoundFX.coin(); haptic('medium');
      showToast(`Куплено: ${it.name}`);
      saveState(); renderActiveView();
    }
    const battlePositions = new Map();
    function renderBattleHub() {
      const tabsEl = document.getElementById('battleSubTabs');
      tabsEl.className = 'sub-tabs battle-gold-tabs';
      tabsEl.innerHTML = `
        <button class="sub-tab-btn ${state.battleTab === 'arena' ? 'active' : ''}" onclick="switchBattleTab('arena')">${ico('swords', 13)} Арена</button>
        <button class="sub-tab-btn ${state.battleTab === 'tower' ? 'active' : ''}" onclick="switchBattleTab('tower')">${ico('tower', 13)} Башня</button>
        <button class="sub-tab-btn ${state.battleTab === 'shop' ? 'active' : ''}" onclick="switchBattleTab('shop')">${ico('potion', 13)} Лавка</button>
        <button class="sub-tab-btn ${state.battleTab === 'ranks' ? 'active' : ''}" onclick="switchBattleTab('ranks')">${ico('trophy', 13)} Ранги</button>`;

      const box = document.getElementById('battleSubContent');
      if(box.dataset.screen) battlePositions.set(box.dataset.screen,box.scrollTop)
      box.dataset.screen=state.battleTab
      if (state.battleTab === 'arena') {
        renderArenaSub(box);
      } else if (state.battleTab === 'tower') {
        renderTowerSub(box);
      } else if (state.battleTab === 'ranks') {
        renderRanksSub(box);
      } else {
        renderItemShopSub(box);
      }
      const current=box.querySelector('.bt-rank.is-current');
      box.scrollTop=battlePositions.get(state.battleTab) ?? (current ? Math.max(0,current.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-box.clientHeight/3) : 0);
    }

    function arenaRecovery(){
      const a=state.arena;
      if(a.energy>=a.maxEnergy)return '';
      return '+1 через '+Math.max(1,Math.ceil((a.lastEnergyAt+1200000-Date.now())/60000))+' мин';
    }
    function renderArenaSub(box) {
      const lg = getLeagueByTrophies();
      const nextLg = getNextLeague();
      const pct = nextLg ? Math.min(100, Math.max(0, Math.round(((state.arena.trophies - lg.min) / (nextLg.min - lg.min)) * 100))) : 100;
      if (!currentArenaOpps.length || currentArenaOpps[0].matchedPower !== arenaRating()) currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), lg);
      const squad = getTopSquad();

      box.innerHTML = `
        <div class="bt-arena">
          <section class="bt-arena-hero" aria-label="Лига арены: ${lg.name}">
            <div class="bt-arena-art" aria-hidden="true"></div>
            <div class="bt-arena-veil" aria-hidden="true"></div>
            <div class="bt-league-plate">
              <div class="bt-league-copy">
                <span class="bt-kicker">Лига арены</span>
                <strong class="bt-league-name" style="color:${lg.color}">${lg.name}</strong>
                <div class="bt-league-stats">
                  <span class="bt-pill">${ico('trophy', 12, lg.color)} ${state.arena.trophies}${nextLg ? ` <em>/ ${nextLg.min}</em>` : ''}</span>
                </div>
                <div class="bt-meter" role="progressbar" aria-label="Прогресс лиги" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
                <small class="bt-meter-note">${nextLg ? `До ${nextLg.name}: ${Math.max(0, nextLg.min - state.arena.trophies)} куб.` : 'Высшая лига'}</small>
                <span class="bt-defense ${lg.loseCup ? '' : 'safe'}">${ico('shield', 10)} ${lg.loseCup ? `−${lg.loseCup} при поражении` : 'Кубки защищены'}</span>
              </div>
              <div class="bt-league-crest">${renderRankBadgeImg(lg.id, 76, lg.color)}</div>
            </div>
            <div class="bt-energy-medal" title="Энергия Арены">${ico('energy', 18)} <b id="meter">${state.arena.energy}/${state.arena.maxEnergy}</b><small id="arenaRecoveryTime">${arenaRecovery()}</small></div>
          </section>
          <div class="bt-list-head">
            <div class="bt-list-title"><strong>Соперники</strong><span>· боты</span></div>
            <button class="bt-refresh" onclick="refreshArenaOpponents()" aria-label="Обновить соперников"><span>Обновить<small>Бесплатно</small></span></button>
          </div>
          <div id="arenaNotice" role="status">${!squad.length?'Нужна карта в коллекции':state.arena.energy<=0?'Нет энергии для вызова':''}</div>
          <div class="bt-opp-list">${!currentArenaOpps.length?'Нет соперников · обнови список':''}
            ${currentArenaOpps.map((o, idx) => `
            <article class="bt-opp">
              <div class="bt-opp-top">
                <div class="bt-opp-id">
                  <strong class="bt-opp-name" title="${o.name}">${o.name}</strong>
                  <span class="opponent-tier">${getLeagueByTrophies(o.trophies).name}</span>
                  <div class="bt-opp-meta">
                    <span class="bt-chip">${ico('trophy', 11)} ${formatNum(o.trophies)}</span>
                    <span class="bt-chip" title="Сила ${formatNum(o.totalPow)}">${ico('swords', 11)} ${formatCompact(o.totalPow)}</span>
                  </div>
                </div>
                <div class="bt-opp-squad" aria-label="Отряд соперника">${o.squad.map(u => `<div class="bt-opp-card">${renderEnemyUnitCard(u)}<span class="rivalName">${u.card.name}</span></div>`).join('')}</div>
              </div>
              <div class="bt-opp-bottom">
                <div class="bt-rewards">
                  <small>За победу</small>
                  <div class="bt-reward-row">
                    <span>${ico('coin', 12)} +${formatNum(o.rewardCoins)}</span>
                    <span>${ico('xp', 12)} +${o.rewardXp} XP</span>
                    <span>${ico('trophy', 12)} +${lg.winCup}</span>
                  </div>
                </div>
                <button class="bt-cta" ${state.arena.energy <= 0 || !squad.length ? 'disabled' : ''} onclick="openBattlePrep('arena',${idx})">${ico('swords',16)} Вызов</button>
              </div>
            </article>`).join('')}
          </div>
        </div>`;
    }

    function renderRanksSub(box) {
      const curLg = getLeagueByTrophies();
      box.innerHTML = `
        <div class="bt-ranks">
          <header class="bt-ranks-head">
            <div><span class="bt-kicker">Зал славы</span><h2>Ранги</h2></div>
            <div class="bt-ranks-meta"><b>${ARENA_LEAGUES.length}</b> лиг Арены<br>${ico('trophy', 11)} Твои кубки: ${state.arena.trophies}</div>
          </header>
          <div class="bt-rank-list">
            ${ARENA_LEAGUES.map(l => {
              const isCur = l.id === curLg.id;
              const claimed = !!state.arena.claimedLeagues[l.id];
              const isReached = state.arena.peakTrophies >= l.min || state.arena.trophies >= l.min || claimed;
              const rewards = [];
              if (l.reward.coins) rewards.push(`+${formatNum(l.reward.coins)} монет`);
              if (l.reward.pack) rewards.push(`Пак ${l.reward.pack}`);
              if (l.reward.item && ITEMS_DB[l.reward.item]) rewards.push(ITEMS_DB[l.reward.item].name);
              const rewardStr = rewards.length ? rewards.join(' • ') : 'Стартовая лига';
              const hasChest = !!(l.reward.coins || l.reward.pack || l.reward.item);
              const stateCls = isCur ? 'cur' : isReached ? 'done' : 'lock';
              const stateTxt = isCur ? 'Текущая' : isReached ? 'Пройдено' : 'Закрыто';
              return `
              <article class="bt-rank ${isCur ? 'is-current' : ''} ${isReached ? '' : 'is-locked'}" style="--lg:${l.color};">
                <div class="bt-rank-crest">${renderRankBadgeImg(l.id, 54, l.color)}</div>
                <div class="bt-rank-body">
                  <div class="bt-rank-name">${l.name}</div>
                  <div class="bt-rank-threshold">${ico('trophy', 10)} от ${l.min} кубков</div>
                  <div class="bt-rank-reward">${rewardStr}</div>
                  <div class="bt-rank-rules">Победа +${l.winCup} · ${l.loseCup ? `Поражение −${l.loseCup}` : 'Кубки защищены'}</div>
                </div>
                <div class="bt-rank-side">
                  ${hasChest ? `<span class="bt-chest ${claimed ? 'is-claimed' : isReached ? 'is-open' : 'is-locked'}" aria-label="${claimed ? 'Награда получена' : isReached ? 'Награда открыта' : 'Награда закрыта'}">${relic('chest')}</span>` : ''}
                  <span class="bt-rank-state ${stateCls}">${stateTxt}</span>
                </div>
              </article>`;
            }).join('')}
          </div>
        </div>`;
    }

    let battleClockInt = null;
    let battleAuto = true;
    let battlePaused = false;

    const POTION_IMG_MAP = {
      heal: 'pot_heal.webp',
      shield: 'pot_shield.webp',
      fury: 'pot_fury.webp',
      ult: 'pot_ult.webp',
      revive: 'pot_revive.webp'
    };

    function renderPotionIconImg(key, size = 24) {
      const it = ITEMS_DB[key];
      const src = POTION_IMG_MAP[key] || '';
      return `
        <img src="${src}" alt="${it.short}" style="width:${size}px;height:${size}px;object-fit:contain;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" />
        <span style="display:none;align-items:center;justify-content:center;width:${size}px;height:${size}px;">${ico(it.icon, size, it.color)}</span>`;
    }

    // --- 1. PRE-BATTLE CHARACTER PICKER (ANY OWNED CARDS, FOR BOTH ARENA & TOWER) ---
    function openBattlePrep(mode, param) {
      if (isBusy) return;
      if (mode === 'arena' && state.arena.energy <= 0) { showToast('Нет энергии Арены'); return; }
      const ownedAny = CARDS_DB.some(c => (state.owned[c.id] || 0) > 0);
      if (!ownedAny) { showToast('Сначала выбей хотя бы 1 карту из паков'); return; }

      SoundFX.click();
      // Ensure squadOrder is initialized with valid owned cards
      getTopSquad();

      if (mode === 'arena') {
        const opp = currentArenaOpps[param];
        const lg = getLeagueByTrophies();
        pendingBattleConfig = {
          mode: 'arena', opp, biomeIdx: lg.biome,
          enemyName: opp.name, enemyTrophies: opp.trophies,
          enemyLeague: getLeagueByTrophies(opp.trophies),
          enemySquad: opp.squad
        };
      } else {
        const td = getTowerFloorData(param);
        pendingBattleConfig = {
          mode: 'tower', td, biomeIdx: td.biomeIdx,
          enemyName: td.isBoss ? `БОСС • Этаж ${td.floor}` : `Башня • Этаж ${td.floor}`,
          enemyLeague: null,
          enemySquad: td.squad
        };
      }
      prepQuery='';prepElement='';prepSort='power';new Image().src=mode+'_vs.webp';renderPrepModal();
      document.getElementById('prepModal').classList.add('open');
    }

    function togglePickPrepCard(cardId) {
      if (!(state.owned[cardId] > 0)) return;
      SoundFX.click();
      const idx = state.squadOrder.indexOf(cardId);
      if (idx !== -1) {
        state.squadOrder.splice(idx, 1);
      } else {
        if (state.squadOrder.length >= 3) {
          showToast('Максимум 3 бойца. Убери одного, чтобы заменить');
          return;
        }
        state.squadOrder.push(cardId);
      }
      saveState();
      renderPrepModal();
    }

    function removePrepSlot(slotIdx) {
      if (slotIdx < 0 || slotIdx >= state.squadOrder.length) return;
      SoundFX.click();
      state.squadOrder.splice(slotIdx, 1);
      saveState();
      renderPrepModal();
    }

    function autoFillBestSquad() {
      SoundFX.click();
      const power=powerLookup()
      const best3 = CARDS_DB.filter(c => (state.owned[c.id] || 0) > 0)
        .sort((a, b) => power(b) - power(a))
        .slice(0, 3);
      state.squadOrder = best3.map(c => c.id);
      saveState();
      renderPrepModal();
    }

    function clearPrepSquad() {
      SoundFX.click();
      state.squadOrder = [];
      saveState();
      renderPrepModal();
    }

    function renderPrepModal() {
      const cfg = pendingBattleConfig;
      if (!cfg) return;
      const pickedIds = (state.squadOrder || []).filter(id => (state.owned[id] || 0) > 0).slice(0, 3);
      const pickedCards = pickedIds.map(id => heroBy(id)).filter(Boolean);
      const bonus = towerBonus(cfg);
      const myPow = pickedCards.reduce((s, c) => s + Math.round(getCardPower(c) * bonus), 0);
      const enemyPow = cfg.enemySquad.reduce((s, x) => s + x.power, 0);
      const panel = byId('prepModalContent');
      const y = byId('choices')?.scrollTop || 0;
      const elementOf = u => ELEMENTS[u.element || u.card?.element] || ELEMENTS.light;
      panel.innerHTML = `<header class="bt-prep-head">
        <div class="bt-prep-vs"><span class="bt-kicker">${cfg.mode === 'arena' ? 'Вызов на арену' : 'Башня'}</span><strong title="${cfg.enemyName}">${cfg.enemyName}</strong></div>
        <div class="bt-prep-enemy-pow">${ico('swords', 14)} ${formatCompact(enemyPow)}</div>
      </header>
      <div class="bt-prep-enemy ${cfg.enemySquad.length === 1 ? 'is-boss' : ''}">${cfg.enemySquad.map(u => {
        const el = elementOf(u);
        return `<div class="bt-prep-enemy-card">${renderEnemyUnitCard(u)}<div class="bt-prep-card-meta">${ico(el.icon, 11, el.color)} ${u.isBoss ? el.name : formatCompact(u.power)}</div></div>`;
      }).join('')}</div>
      <div class="bt-prep-bar">
        <div class="bt-prep-squad-info"><b>Отряд ${pickedCards.length}/3</b><span>${ico('swords', 12)} ${formatCompact(myPow)}</span></div>
        <div class="bt-prep-tools"><button class="bt-mini" onclick="kitPresets('prep')">Сборки</button><button class="bt-mini" onclick="autoFillBestSquad()">Топ-3</button><button class="bt-mini" onclick="clearPrepSquad()">Сброс</button></div>
      </div>
      <div class="bt-prep-slots">${[0, 1, 2].map(i => {
        const c = pickedCards[i];
        if (!c) return `<div class="bt-slot empty"><span class="bt-slot-index">${i + 1}</span><span class="bt-slot-plus">＋</span><span>Пусто</span></div>`;
        const weapon = gear(c);
        return `<div class="bt-slot filled">${renderFramedCard(c, { onclick: `removePrepSlot(${i})` })}${weapon ? armArt(weapon, "tinyArm") : ""}<span class="bt-slot-index">${i + 1}</span><span class="bt-slot-power">${ico('swords', 10)} ${formatCompact(Math.round(getCardPower(c) * bonus))}</span></div>`;
      }).join('')}</div>
      <div class="bt-affinity">${bonus > 1 ? `<b>Бонус башни +${Math.round((bonus - 1) * 100)}%</b> · ` : ''}<b>Урон +25%</b> ${['fire', 'nature', 'water', 'fire'].map(k => ico(ELEMENTS[k].icon, 14, ELEMENTS[k].color)).join(' › ')} ${ico('el_light', 14, ELEMENTS.light.color)} ↔ ${ico('el_dark', 14, ELEMENTS.dark.color)}</div>
      <div class="bt-finder">
        <input id="prepFind" aria-label="Поиск по имени" placeholder="Поиск…" oninput="prepQuery=this.value;prepList()">
        <select aria-label="Стихия" onchange="prepElement=this.value;prepList()"><option value="">Стихии</option>${ELEMENT_KEYS.map(k => `<option value="${k}" ${prepElement === k ? 'selected' : ''}>${ELEMENTS[k].name}</option>`).join('')}</select>
        <select aria-label="Сортировка" onchange="prepSort=this.value;prepList()"><option value="power">Сила</option><option value="name" ${prepSort === 'name' ? 'selected' : ''}>Имя</option></select>
      </div>
      <div id="choices" class="bt-shelf"></div>
      <div class="bt-prep-actions"><button class="btn" onclick="hideModal('prepModal')">Отмена</button><button class="btn-challenge" ${pickedCards.length ? '' : 'disabled'} onclick="launchEliminationBattle()">${pickedCards.length?'В бой · '+pickedCards.length:'Выбери карту'}</button></div>`;
      byId('prepFind').value = prepQuery;
      prepList();
      byId('choices').scrollTop = y;
    }
    let prepQuery = '', prepElement = '', prepSort = 'power';
    function resetPrepFilters(){
      prepElement=prepQuery=byId('prepFind').value='';
      document.querySelector('.bt-finder select').value='';
      prepList();
    }
    function prepList() {
      const list = CARDS_DB.filter(c => state.owned[c.id] && (!prepElement || c.element === prepElement) && c.name.toLowerCase().includes(prepQuery.trim().toLowerCase()));
      const power=powerLookup()
      list.sort((a, b) => prepSort === 'name' ? a.name.localeCompare(b.name, 'ru') : power(b) - power(a));
      byId('choices').innerHTML = list.map(c => {
        const i = state.squadOrder.indexOf(c.id);
        return `<div class="bt-shelf-item ${i >= 0 ? 'is-picked' : ''}">${i >= 0 ? `<span class="bt-pick-mark" aria-hidden="true">✓</span>` : ''}${renderFramedCard(c, { onclick: `togglePickPrepCard('${c.id}')` })}<span class="bt-shelf-power">${i >= 0 ? `<b>${i + 1}</b>` : ''}${ico('swords', 9)} ${formatCompact(power(c))}</span></div>`;
      }).join('') || '<button class="bt-shelf-empty" onclick="resetPrepFilters()">Нет карт · Сбросить фильтры</button>';
    }

;
    function startBattleClock() {
      clearInterval(battleClockInt);
      battleClockInt = setInterval(() => {
        if (!battle || battle.finished || battlePaused || document.hidden) return;
        battle.elapsedSec += 1;
        const rb = document.getElementById('bTopRibbon');
        if (rb) rb.textContent = formatBattleRibbon();
      }, 1000);
    }

    function formatBattleRibbon() {
      if (!battle) return '';
      const m = String(Math.floor(battle.elapsedSec / 60)).padStart(2, '0');
      const s = String(battle.elapsedSec % 60).padStart(2, '0');
      if (battle.cfg.mode === 'tower') {
        return `БАШНЯ • ЭТАЖ ${battle.cfg.td.floor} • РАУНД ${battle.round} • ${m}:${s}`;
      }
      return `АРЕНА • РАУНД ${battle.round} • ${m}:${s}`;
    }

    function getNextAliveIdx(squad, startCursor) {
      for (let step = 0; step < squad.length; step++) {
        const idx = (startCursor + step) % squad.length;
        if (!squad[idx].dead) return idx;
      }
      return -1;
    }

    function toggleBattleSpeed() {
      state.battleSpeed = state.battleSpeed === 1 ? 2 : 1;
      SoundFX.click(); saveState();
      const btn = document.getElementById('bSpeedBtn');
      if (btn) {
        btn.textContent = `x${state.battleSpeed}`;
        btn.classList.toggle('is-on', state.battleSpeed === 2);
      }
    }

    function toggleBattleAuto() {
      if (!battle || battle.finished) return;
      battleAuto = !battleAuto;
      SoundFX.click();
      const btn = document.getElementById('bAutoBtn');
      if (btn) {btn.classList.toggle('is-on', battleAuto);btn.setAttribute('aria-pressed',String(battleAuto))}
      if (battleAuto && battle.waitingManual && !battlePaused) {
        battle.waitingManual = false;
        scheduleNextTurn(200);
      }
      updateBattleUI();
    }

    function focusBattlePanel(panel,open){
      if(!panel)return;
      for(const sibling of panel.parentElement.children) sibling.inert=open && sibling!==panel;
      panel.classList.toggle('show',open);
      (open?panel.querySelector('button'):document.getElementById('bPauseBtn'))?.focus({preventScroll:true});
    }
    function toggleBattlePause() {
      if (!battle || battle.finished) return;
      battlePaused = !battlePaused;
      SoundFX.click();
      const ov = document.getElementById('bPauseOverlay');
      focusBattlePanel(ov,battlePaused);
      if (!battlePaused && !battle.waitingManual) {
        scheduleNextTurn(450);
      }
    }

    async function askSurrender(){
      if(!battle || battle.finished || battlePaused)return
      const current=battle
      battlePaused=true
      const accepted=await gameQuestionBox('Сдаться и засчитать поражение?')
      if(current!==battle || current.finished)return
      battlePaused=false
      if(accepted)surrenderBattle()
      else if(!current.waitingManual)scheduleNextTurn(450)
    }

    function surrenderBattle() {
      if (!battle || battle.finished) return;
      battle.surrendered = true; battlePaused = false;
      document.getElementById('bPauseOverlay')?.classList.remove('show');
      battle.mySquad.forEach(f => { f.hp = 0; f.dead = true; });
      finishBattle();
    }

    function selectAllyCard(idx) {
      if (!battle || battle.finished) return;
      if (battle.mySquad[idx]?.dead) return;
      battle.selectedAllyIdx = idx;
      SoundFX.click();
      updateBattleUI();
    }

    function manualAttackEnemy(enIdx) {
      if (!battle || battle.finished || battlePaused) return;
      if (!battle.waitingManual || battle.turn !== 'my') return;
      if (battle.enemySquad[enIdx]?.dead) return;
      battle.waitingManual = false;
      executeBattleTurn(enIdx);
    }

    function renderBattleModalShell() {
      const b = battle;
      const isTower = b.cfg.mode === 'tower';
      const myLg = getLeagueByTrophies();
      const enLg = b.cfg.enemyLeague || myLg;
      const myLead = b.mySquad[0]?.card || CARDS_DB[0];
      const enLeadCard = b.enemySquad[0]?.card || CARDS_DB[0];
      const myAvSvg = accountPortrait();
      const firstEnemy = b.enemySquad[0];
      const enAvSvg = firstEnemy.card ? renderCharacterArt(enLeadCard) : beastArt(firstEnemy.boss || firstEnemy.mob);

      const myTotalPow = b.mySquad.reduce((s, f) => s + f.power, 0);
      const enTotalPow = b.enemySquad.reduce((s, f) => s + f.power, 0);


      document.getElementById('battleModalContent').innerHTML = `
        <div class="arena-fs-stage ${isTower ? 'mode-tower' : 'mode-arena'}" id="bStageEl">
          <div class="arena-top-ribbon" id="bTopRibbon">${formatBattleRibbon()}</div>

          ${battleParticipant(enAvSvg, b.cfg.enemyName, enTotalPow, isTower ? null : enLg, 'is-enemy', '<div class="arena-enemy-pots" id="bEnemyPots"></div>')}
          <div class="arena-cards-row ${b.enemySquad.length === 2 ? 'cols-2' : ''} ${b.enemySquad.length === 1 && b.enemySquad[0].isBoss ? 'boss-solo' : ''}" id="bEnemyRow"></div>

          <div class="arena-center-zone">
            <div class="arena-vs-emblem" aria-hidden="true"></div>
            <div class="arena-turn-banner" id="bTurnBanner">${navigationEmblem("battle")}<span>Твой ход</span></div>
            <div class="arena-action-log" id="bActionLog">${b.actionText}</div>
          </div>

          <div class="arena-cards-row ${b.mySquad.length === 2 ? 'cols-2' : ''}" id="bMyRow"></div>

          ${battleParticipant(myAvSvg, getMyDisplayName(), myTotalPow, isTower ? null : myLg, 'is-ally', '<div class="arena-potions-dock" id="bPotionBar"></div>')}
          <div class="actions controls bt-controls">
            <button class="arena-ctrl-btn danger" onclick="askSurrender()" aria-label="Сдаться">Сдаться</button>
            ${isTower ? '<button class="arena-ctrl-btn" id="bPauseBtn" onclick="toggleBattlePause()" aria-label="Пауза">Пауза</button>' : ''}
            <button class="arena-ctrl-btn ${state.battleSpeed === 2 ? 'is-on' : ''}" id="bSpeedBtn" onclick="toggleBattleSpeed()" aria-label="Скорость боя">x${state.battleSpeed}</button>
            <button class="arena-ctrl-btn ${battleAuto ? 'is-on' : ''}" id="bAutoBtn" aria-pressed="${battleAuto}" onclick="toggleBattleAuto()" aria-label="Автобой">Авто</button>
          </div>
          <!-- Pause Overlay -->
          <div class="arena-sub-overlay" role="dialog" aria-modal="true" aria-label="Пауза" id="bPauseOverlay">
            <div class="arena-overlay-box">
              <div class="restSeal" aria-hidden="true"><i></i><i></i></div><div class="restTitle">Пауза</div>
              <div style="font-size:11.5px;color:var(--text-dim);">Бой поставлен на паузу</div>
              <button class="btn btn-primary" style="width:100%;" onclick="toggleBattlePause()">Продолжить бой</button>
              <button class="btn btn-danger" style="width:100%;" onclick="surrenderBattle()">Сдаться и выйти</button>
            </div>
          </div>

          <!-- End Result Overlay -->
          <div class="arena-sub-overlay" role="dialog" aria-modal="true" aria-label="Итог боя" id="bEndOverlay">
            <div class="arena-overlay-box" id="bEndPanel"></div>
          </div>
        </div>`;

      updateBattleUI();
    }

    function updateBattleUI() {
      if (!battle) return;
      const b = battle;
      const activeMyIdx = getNextAliveIdx(b.mySquad, b.myActorCursor);
      if (b.mySquad[b.selectedAllyIdx]?.dead && activeMyIdx !== -1) {
        b.selectedAllyIdx = activeMyIdx;
      }

      // Enemy mini potions: build once, then only update their counters/states.
      const epEl = document.getElementById('bEnemyPots');
      if (epEl) {
        if (epEl.children.length !== 3) {
          epEl.innerHTML = ['heal', 'shield', 'fury'].map(k => `
            <div class="arena-mini-pot" data-potion="${k}" aria-label="${ITEMS_DB[k].name}">
              ${renderPotionIconImg(k, 24)}
              <span class="arena-mini-pot-cnt">x0</span>
            </div>`).join('');
        }
        ['heal', 'shield', 'fury'].forEach(k => {
          const item = epEl.querySelector(`[data-potion="${k}"]`);
          if (!item) return;
          const count = b.enemyPots[k] || 0;
          item.classList.toggle('empty', count <= 0);
          const counter = item.querySelector('.arena-mini-pot-cnt');
          if (counter) counter.textContent = `x${count}`;
        });
      }

      // Enemy cards: keep existing image/SVG nodes between turns to prevent flashing.
      const enRow = document.getElementById('bEnemyRow');
      if (enRow) {
        const needsBuild = enRow.children.length !== b.enemySquad.length ||
          (b.enemySquad.length && !document.getElementById('bEnCard_0'));
        if (needsBuild) {
          enRow.innerHTML = b.enemySquad.map((f, i) => {
            const el = ELEMENTS[f.element] || ELEMENTS.dark;
            return `
            <div class="arena-slot" id="bEnSlot_${i}">
              <div class="arena-card-box" id="bEnCard_${i}" onclick="manualAttackEnemy(${i})">
                ${renderEnemyUnitCard(f, 'sm')}
              </div>
              <div class="arena-hp-wrap">
                <span class="bt-el-dot" style="--el-c:${el.color}" title="${el.name}"></span>${ico('heart', 9)}<div class="arena-hp-track" data-hp=""><i class="arena-hp-lag"></i><i class="arena-hp-fill enemy"></i></div>
              </div>
              <span class="bt-dead-mark">ПОВЕРЖЕНА</span>
            </div>`;
          }).join('');
        }
        b.enemySquad.forEach((f, i) => {
          const card = document.getElementById(`bEnCard_${i}`);
          const slot = document.getElementById(`bEnSlot_${i}`);
          if (!card || !slot) return;
          setBattleHpBar(slot, f);
          const targetable = b.waitingManual && b.turn === 'my' && !f.dead;
          card.className = `arena-card-box ${f.dead ? 'is-dead' : ''} ${targetable ? 'is-targetable' : ''} ${f.ult >= 100 && !f.dead ? 'ult-ready' : ''}`;
          slot.classList.toggle('is-dead', f.dead);
        });
      }

      // Player cards: same keyed update strategy; card artwork is not recreated every turn.
      const myRow = document.getElementById('bMyRow');
      if (myRow) {
        const needsBuild = myRow.children.length !== b.mySquad.length ||
          (b.mySquad.length && !document.getElementById('bMyCard_0'));
        if (needsBuild) {
          myRow.innerHTML = b.mySquad.map((f, i) => {
            const el = ELEMENTS[f.element] || ELEMENTS.light;
            return `
            <div class="arena-slot" id="bMySlot_${i}">
              <div class="arena-card-box" id="bMyCard_${i}" onclick="selectAllyCard(${i})">
                ${renderFramedCard(f.card, { size: 'sm', forceUnlocked: true })}
              </div>
              <div class="arena-hp-wrap">
                <span class="bt-el-dot" style="--el-c:${el.color}" title="${el.name}"></span>${ico('heart', 9)}<div class="arena-hp-track" data-hp=""><i class="arena-hp-lag"></i><i class="arena-hp-fill ally"></i></div>
              </div>
              <div class="arena-ult-mini" title="Шкала ульты">${ico('bolt', 8, '#fde047')}<div class="arena-ult-track"><i class="arena-ult-mini-fill" style="width:0%"></i></div></div>
              <span class="bt-turn-marker">ХОД</span>
              <span class="bt-dead-mark">ПОВЕРЖЕНА</span>
            </div>`;
          }).join('');
        }
        b.mySquad.forEach((f, i) => {
          const card = document.getElementById(`bMyCard_${i}`);
          const slot = document.getElementById(`bMySlot_${i}`);
          if (!card || !slot) return;
          setBattleHpBar(slot, f);
          const ultFill = slot.querySelector('.arena-ult-mini-fill');
          if (ultFill) ultFill.style.width = `${Math.min(100, f.ult)}%`;
          const isSel = i === b.selectedAllyIdx && !f.dead && b.turn === 'my';
          card.className = `arena-card-box ${f.dead ? 'is-dead' : ''} ${isSel ? 'is-selected' : ''} ${f.shield ? 'shield-active' : ''} ${f.furyHits > 0 ? 'fury-active' : ''} ${f.ult >= 100 && !f.dead ? 'ult-ready' : ''}`;
          slot.classList.toggle('is-active', isSel);
          slot.classList.toggle('is-dead', f.dead);
        });
      }

      // Turn banner & action log
      const tb = document.getElementById('bTurnBanner');
      if (tb) {
        if (b.turn === 'my') {
          tb.className = 'arena-turn-banner';
          tb.lastElementChild.textContent = b.waitingManual ? 'Выбери цель' : 'Твой ход';
        } else {
          tb.className = 'arena-turn-banner enemy-turn';
          tb.lastElementChild.textContent = 'Ход соперника';
        }
      }
      const logEl = document.getElementById('bActionLog');
      if (logEl) logEl.innerHTML = `<span class="bt-log-label">${b.actionSide === 'ally' ? 'Вы' : b.actionSide === 'enemy' ? 'Враг' : ''}</span><span class="bt-log-text">${b.actionText}</span>`;

      // Potion buttons: preserve image nodes and update only counters/availability.
      const potBar = document.getElementById('bPotionBar');
      const targetAlly = b.mySquad[b.selectedAllyIdx];
      const hasDead = b.mySquad.some(f => f.dead);
      if (potBar) {
        if (potBar.children.length !== ITEM_KEYS.length) {
          potBar.innerHTML = ITEM_KEYS.map(k => {
            const it = ITEMS_DB[k];
            return `
              <button class="arena-pot-btn" data-potion="${k}" style="--p-col:${it.color};" onclick="useBattlePotion('${k}')" title="${it.name}" aria-label="${it.name}">
                ${renderPotionIconImg(k, 28)}
                <span class="arena-pot-cnt">x0</span>
              </button>`;
          }).join('');
        }
        ITEM_KEYS.forEach(k => {
          const it = ITEMS_DB[k];
          const btn = potBar.querySelector(`[data-potion="${k}"]`);
          if (!btn) return;
          const inv = state.items[k] || 0;
          const left = it.limit - (b.usedItems[k] || 0);
          let canUse = !b.finished && inv > 0 && left > 0 && targetAlly && !targetAlly.dead;
          if (k === 'revive') canUse = !b.finished && inv > 0 && left > 0 && hasDead;
          if (k === 'heal' && targetAlly && targetAlly.hp >= targetAlly.maxHp) canUse = false;
          if (k === 'ult' && targetAlly && targetAlly.ult >= 100) canUse = false;
          btn.disabled = !canUse;
          const reason=canUse?'':b.finished?'Бой окончен':!inv?'Нет в запасе':left<=0?'Лимит в бою':k==='revive'?'Нет поверженных':!targetAlly||targetAlly.dead?'Выбери персонажа':k==='heal'?'Полное здоровье':'Ульта готова';
          btn.title=reason?it.name+' · '+reason:it.name;
          btn.setAttribute('aria-label',btn.title+' × '+inv);
          const counter = btn.querySelector('.arena-pot-cnt');
          if (counter) counter.textContent = `x${inv}`;
        });
      }
    }

    function setBattleHpBar(slot, f) {
      const track = slot.querySelector('.arena-hp-track');
      const fill = slot.querySelector('.arena-hp-fill');
      const lag = slot.querySelector('.arena-hp-lag');
      if (!track || !fill) return;
      const pct = Math.max(0, Math.min(100, Math.round((f.hp / f.maxHp) * 100)));
      const prev = Number(track.dataset.pct ?? 100);
      track.dataset.hp = `${formatCompact(f.hp)} / ${formatCompact(f.maxHp)}`;
      track.classList.toggle('is-low', pct <= 25);
      if (lag) {
        if (pct < prev) {
          lag.style.transition = 'none';
          lag.style.width = `${prev}%`;
          requestAnimationFrame(() => {
            lag.style.transition = 'width .35s ease .08s';
            lag.style.width = `${pct}%`;
          });
        } else {
          lag.style.width = `${pct}%`;
        }
      }
      fill.style.width = `${pct}%`;
      track.dataset.pct = pct;
    }

    function spawnArenaFloat(slotId, text, color) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const el = document.createElement('div');
      el.className = 'arena-dmg-float';
      if (/CRIT/i.test(String(text))) el.classList.add('is-crit');
      el.style.color = color;
      el.innerHTML = text;
      slot.appendChild(el);
      setTimeout(() => el.remove(), 860);
    }

    const IMPACT_CLASS = { fire: 'fx-fire', water: 'fx-water', nature: 'fx-nature', light: 'fx-light', dark: 'fx-dark' };
    function spawnElementImpact(slotId, element, crit = false) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const fx = document.createElement('span');
      fx.className = `bt-impact ${IMPACT_CLASS[element] || 'fx-light'}${crit ? ' is-crit' : ''}`;
      fx.setAttribute('aria-hidden', 'true');
      const count = crit ? 9 : 6;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('i');
        p.style.setProperty('--a', `${i * (360 / count) + Math.random() * 14}deg`);
        p.style.setProperty('--d', `${16 + Math.random() * 18}px`);
        fx.appendChild(p);
      }
      slot.appendChild(fx);
      setTimeout(() => fx.remove(), 620);
    }

    function spawnPotionFX(slotId, key) {
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const fx = document.createElement('span');
      fx.className = `bt-impact ${key === 'heal' ? 'fx-nature' : key === 'shield' ? 'fx-water' : key === 'fury' ? 'fx-fire' : key === 'ult' ? 'fx-light' : 'fx-dark'}`;
      fx.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 8; i++) {
        const p = document.createElement('i');
        p.style.setProperty('--a', `${i * 45 + Math.random() * 10}deg`);
        p.style.setProperty('--d', `${12 + Math.random() * 16}px`);
        fx.appendChild(p);
      }
      slot.appendChild(fx);
      setTimeout(() => fx.remove(), 620);
    }

    function useBattlePotion(key) {
      if (!battle || battle.finished || battlePaused) return;
      if (battle.lastPotion===key && performance.now()-battle.lastPotionAt<300) return;
      const it = ITEMS_DB[key];
      if ((state.items[key] || 0) <= 0 || battle.usedItems[key] >= it.limit) return;

      battle.actionSide = 'ally';
      let fxIdx = battle.selectedAllyIdx;
      if (key === 'revive') {
        const deadIdx = battle.mySquad.findIndex(f => f.dead);
        if (deadIdx === -1) return;
        const deadF = battle.mySquad[deadIdx];
        deadF.dead = false;
        deadF.hp = Math.round(deadF.maxHp * 0.65);
        deadF.ult = 35;
        battle.selectedAllyIdx = deadIdx;
        fxIdx = deadIdx;
        battle.actionText = `${deadF.name} возвращается в бой!`;
        spawnArenaFloat(`bMySlot_${deadIdx}`, 'ВОСКРЕШЕНИЕ!', '#e879f9');
      } else {
        const idx = battle.selectedAllyIdx;
        const myF = battle.mySquad[idx];
        if (!myF || myF.dead) return;
        if (key === 'heal') {
          const amt = Math.min(myF.maxHp - myF.hp, Math.round(myF.maxHp * 0.42));
          myF.hp = Math.min(myF.maxHp, myF.hp + amt);
          battle.actionText = `${myF.name} восстанавливает +${formatCompact(amt)} HP!`;
          spawnArenaFloat(`bMySlot_${idx}`, `+${formatCompact(amt)} HP`, '#34d399');
        } else if (key === 'shield') {
          myF.shield = true;
          battle.actionText = `${myF.name} активирует Щит Эгиды!`;
          spawnArenaFloat(`bMySlot_${idx}`, 'ЩИТ ЭГИДЫ!', '#38bdf8');
        } else if (key === 'fury') {
          myF.furyHits = 2;
          battle.actionText = `${myF.name} входит в Ярость (+35% урона)!`;
          spawnArenaFloat(`bMySlot_${idx}`, 'ЯРОСТЬ!', '#fb7185');
        } else if (key === 'ult') {
          myF.ult = 100;
          battle.actionText = `Ульта ${myF.name} полностью заряжена!`;
          spawnArenaFloat(`bMySlot_${idx}`, 'УЛЬТА 100%!', '#fde047');
        }
      }

      spawnPotionFX(`bMySlot_${fxIdx}`, key);
      battle.lastPotion=key; battle.lastPotionAt=performance.now();
      state.items[key] -= 1;
      battle.usedItems[key] += 1;
      Steel.play('heal'); haptic('medium');
      saveState(); updateBattleUI();
    }

    function scheduleNextTurn(delayMs) {
      clearTimeout(battleTimer);
      if (!battle || battle.finished || battlePaused) return;
      battleTimer = setTimeout(() => {
        if(document.hidden){suspendedFight=battle;return}
        if (!battle || battle.finished || battlePaused) return;
        if (battle.turn === 'my' && !battleAuto) {
          battle.waitingManual = true;
          const actorIdx = getNextAliveIdx(battle.mySquad, battle.myActorCursor);
          if (actorIdx !== -1) {
            battle.selectedAllyIdx = actorIdx;
            battle.actionSide = 'ally';
            battle.actionText = `${battle.mySquad[actorIdx].name} готова! Тапни по врагу.`;
          }
          updateBattleUI();
          return;
        }
        executeBattleTurn(null);
      }, Math.round(delayMs / state.battleSpeed));
    }

    function executeBattleTurn(manualTargetIdx = null) {
      if (!battle || battle.finished || battlePaused) return;
      const b = battle;
      const isMyTurn = b.turn === 'my';

      const atkSquad = isMyTurn ? b.mySquad : b.enemySquad;
      const defSquad = isMyTurn ? b.enemySquad : b.mySquad;

      let atkIdx = isMyTurn
        ? getNextAliveIdx(b.mySquad, b.myActorCursor)
        : getNextAliveIdx(b.enemySquad, b.enActorCursor);

      if (atkIdx === -1) return finishBattle();

      if (isMyTurn) {
        b.selectedAllyIdx = atkIdx;
        b.myActorCursor = (atkIdx + 1) % b.mySquad.length;
      } else {
        b.enActorCursor = (atkIdx + 1) % b.enemySquad.length;
      }

      const aliveDefs = defSquad.map((f, i) => ({ f, i })).filter(x => !x.f.dead);
      if (!aliveDefs.length) return finishBattle();

      let defIdx;
      if (isMyTurn && manualTargetIdx !== null && !defSquad[manualTargetIdx]?.dead) {
        defIdx = manualTargetIdx;
      } else {
        // Smart target: prefer elemental advantage or random alive
        const atkEl = atkSquad[atkIdx].element;
        const advantaged = aliveDefs.find(x => getElementMult(atkEl, x.f.element) > 1);
        defIdx = advantaged && Math.random() < 0.6
          ? advantaged.i
          : aliveDefs[Math.floor(Math.random() * aliveDefs.length)].i;
      }

      const atkF = atkSquad[atkIdx];
      const defF = defSquad[defIdx];

      // Enemy AI heal potion check (once, when low HP)
      if (!isMyTurn && b.enemyPots.heal > 0 && atkF.hp < atkF.maxHp * 0.35) {
        b.enemyPots.heal -= 1;
        const healAmt = Math.round(atkF.maxHp * 0.3);
        atkF.hp = Math.min(atkF.maxHp, atkF.hp + healAmt);
        spawnArenaFloat(`bEnSlot_${atkIdx}`, `+${formatCompact(healAmt)}`, '#34d399');
        spawnPotionFX(`bEnSlot_${atkIdx}`, 'heal');
      }

      const atkCardEl = document.getElementById(isMyTurn ? `bMyCard_${atkIdx}` : `bEnCard_${atkIdx}`);
      const defCardEl = document.getElementById(isMyTurn ? `bEnCard_${defIdx}` : `bMyCard_${defIdx}`);
      const defSlotId = isMyTurn ? `bEnSlot_${defIdx}` : `bMySlot_${defIdx}`;

      Steel.play('swing',0,Math.min(1.7,state.battleSpeed))
      if (atkCardEl) atkCardEl.classList.add(isMyTurn ? 'lunge-up' : 'lunge-down');

      setTimeout(() => {
        if (battle!==b || b.finished) return;
        if (atkCardEl) atkCardEl.classList.remove('lunge-up', 'lunge-down');

        kitBegin(atkF,b.round)
        if (defF.shield) {
          defF.shield = false;
          Steel.play('block');
          b.actionSide = isMyTurn ? 'enemy' : 'ally';
          b.actionText = `${defF.name} полностью блокирует удар щитом!`;
          spawnArenaFloat(defSlotId, 'БЛОК!', '#38bdf8');
          spawnPotionFX(defSlotId, 'shield');
          advanceBattleTurn();
          return;
        }

        const isUlt = atkF.ult >= 100;
        const elMult = getElementMult(atkF.element, defF.element);
        const critChance = kitCrit(atkF,atkSquad,b.round);
        const isCrit = Math.random() < critChance;
        let dmg = atkF.atk * (0.90 + Math.random() * 0.20) * elMult;
        if (atkF.furyHits > 0) { dmg *= 1.35; atkF.furyHits -= 1; }
        b.actionSide = isMyTurn ? 'ally' : 'enemy';
        if (isUlt) {
          dmg *= 1.75;
          atkF.ult = 0;
          Steel.play('ult');
        } else {
          atkF.ult = Math.min(100, atkF.ult + 34 + [0,6,16][kitFx(atkF).time||0]);
          Steel.play(atkF.isBoss?'boss':isCrit?'crit':'hit',0,b.cfg.mode==='tower'?.87:1);
        }
        dmg=armedHit(atkF,defF,Math.max(12,dmg),isCrit,atkSquad,isUlt);

        const lost = Math.min(defF.hp, dmg)
        kitTake(defF,dmg);
        if(!defF.rose)defF.ult = Math.min(100, defF.ult + 22);

        if (defCardEl) {
          defCardEl.classList.add('hit-flash');
          setTimeout(() => defCardEl.classList.remove('hit-flash'), 180);
        }
        const stage = document.getElementById('bStageEl');
        if ((isUlt || isCrit) && stage) {
          stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
          haptic('medium');
        }

        let tag = `-${formatCompact(lost)}`;
        let col = '#ffffff';
        if (isUlt && isCrit) { tag = `-${formatCompact(lost)}<br><span style="font-size:11px;color:#fde047;">УЛЬТА КРИТ!</span>`; col = '#fb7185'; }
        else if (isUlt) { tag = `-${formatCompact(lost)}<br><span style="font-size:11px;">УЛЬТА!</span>`; col = '#fde047'; }
        else if (isCrit) { tag = `-${formatCompact(lost)}<br><span style="font-size:11px;color:#fde047;">КРИТ!</span>`; col = '#fb7185'; }
        else if (elMult > 1) { tag = `-${formatCompact(lost)}<br><span style="font-size:10px;">+25%</span>`; col = ELEMENTS[atkF.element].color; }

        spawnArenaFloat(defSlotId, defF.rose?'ФЕНИКС':tag, col);
        spawnElementImpact(defSlotId, atkF.element, isCrit || isUlt);

        if (defF.hp <= 0) {
          defF.dead = true;
          b.actionSide = isMyTurn ? 'enemy' : 'ally';
          b.actionText += " · Нокаут";
          if (defSquad.every(f => f.dead)) {
            updateBattleUI();
            setTimeout(()=>{if(battle===b)finishBattle()}, Math.round(580 / state.battleSpeed));
            return;
          }
        }

        advanceBattleTurn();
      }, Math.round(230 / state.battleSpeed));
    }

    function advanceBattleTurn() {
      if (!battle || battle.finished) return;
      battle.turnCount += 1;
      if (battle.turnCount % 4 === 0) {
        battle.round += 1;
        const rb = document.getElementById('bTopRibbon');
        if (rb) rb.textContent = formatBattleRibbon();
      }
      battle.turn = battle.turn === 'my' ? 'en' : 'my';
      updateBattleUI();
      scheduleNextTurn(720);
    }

    function battleResultHTML(win, kicker, title, rewards, note, bonus = '') {
      return `<div class="bt-result ${win ? 'is-win' : 'is-lose'}">
        <div class="bt-result-emblem">${relic(win ? 'crown' : 'star')}</div>
        <span class="bt-result-kicker">${kicker}</span>
        <h3>${title}</h3>
        <div class="bt-result-rewards">${rewards.map(r => `<span>${r}</span>`).join('')}</div>
        ${bonus ? `<div class="bt-result-bonus">${bonus}</div>` : ''}
        <p class="bt-result-note">${note}</p>
        <button class="btn btn-primary bt-result-btn" onclick="closeBattleModal()">Продолжить</button>
      </div>`;
    }

    function finishBattle() {
      if (!battle || battle.finished) return;
      battle.finished = true;
      clearTimeout(battleTimer);
      clearInterval(battleClockInt);

      mission(battle.cfg.mode);const isWin = battle.enemySquad.every(f => f.dead);
      const cfg = battle.cfg;
      let summaryHtml = '';

      if (cfg.mode === 'arena') {
        const oldLg = getLeagueByTrophies();
        if (isWin) {
          state.arena.wins += 1;
          state.arena.trophies += oldLg.winCup;
          state.arena.peakTrophies = Math.max(state.arena.peakTrophies, state.arena.trophies);
          state.coins += cfg.opp.rewardCoins;
          addXP(cfg.opp.rewardXp);
          let leagueBonus = '';
          const newLg = getLeagueByTrophies();
          if (!state.arena.claimedLeagues[newLg.id]) {
            state.arena.claimedLeagues[newLg.id] = true;
            if (newLg.reward.coins) state.coins += newLg.reward.coins;
            if (newLg.reward.pack) state.packInventory[newLg.reward.pack] = (state.packInventory[newLg.reward.pack] || 0) + 1;
            if (newLg.reward.item) state.items[newLg.reward.item] = (state.items[newLg.reward.item] || 0) + 1;
            leagueBonus = `НОВАЯ ЛИГА: ${newLg.name}! Награда зачислена!`;
          }
          Steel.play('win'); haptic('success');
          const marks=kitReward('arena')
          summaryHtml = battleResultHTML(true, 'Арена · победа', 'Победа на арене',
            [`${ico('trophy', 12)} +${oldLg.winCup}`, `${ico('coin', 12)} +${formatNum(cfg.opp.rewardCoins)}`, `${ico('xp', 12)} +${cfg.opp.rewardXp} XP`,...(marks?['+'+marks+' знаков']:[])],
            `Соперник ${cfg.enemyName} повержен.`, leagueBonus);
          currentArenaOpps = PvPAdapter.getOpponents(arenaRating(), getLeagueByTrophies());
        } else {
          state.arena.losses += 1;
          state.arena.trophies = Math.max(0, state.arena.trophies - oldLg.loseCup);
          addXP(12);
          Steel.play('lose'); haptic('error');
          summaryHtml = battleResultHTML(false, 'Арена · поражение', 'Поражение',
            [`${ico('trophy', 12)} ${oldLg.loseCup ? '−' + oldLg.loseCup : '0'}`, `${ico('xp', 12)} +12 XP`],
            oldLg.loseCup ? 'Кубки частично потеряны. Смени отряд или используй зелья.' : 'Кубки защищены. Смени отряд или используй зелья.');
        }
      } else {
        const td = cfg.td;
        if (isWin) {
          const marks=td.floor>state.tower.maxFloor?kitReward('tower',td.floor):0
          state.tower.maxFloor = Math.max(state.tower.maxFloor, td.floor);
          state.tower.floor = td.floor + 1;const lootArm=armDrop(td.floor);
          state.coins += td.rewardCoins;
          addXP(td.rewardXp);
          if (td.rewardPack) state.packInventory[td.rewardPack] = (state.packInventory[td.rewardPack] || 0) + 1;
          if (td.rewardItem) state.items[td.rewardItem] = (state.items[td.rewardItem] || 0) + 1;
          Steel.play('win'); haptic('success');
          summaryHtml = battleResultHTML(true, 'Башня · победа', `Этаж ${td.floor} пройден`,
            [`${ico('coin', 12)} +${formatNum(td.rewardCoins)}`, `${ico('xp', 12)} +${formatNum(td.rewardXp)} XP`,
             lootArm,...(marks?[' +'+marks+' знаков']:[]),...(td.rewardPack ? [`${ico('pack', 12)} Пак ${td.rewardPack}`] : []),
             ...(td.rewardItem ? [`${ico('potion', 12)} ${ITEMS_DB[td.rewardItem].name}`] : [])],
            'Следующий этаж уже открыт.');
        } else {
          if (!battle.surrendered) addXP(15);
          Steel.play('lose'); haptic('error');
          summaryHtml = battleResultHTML(false, 'Башня · поражение', `Этаж ${td.floor} не пройден`,
            battle.surrendered ? [] : [`${ico('xp', 12)} +15 XP`],
            'Подбери стихии против врагов или возьми зелья.');
        }
      }

      const endP = document.getElementById('bEndPanel');
      const endOv = document.getElementById('bEndOverlay');
      if (endP) endP.innerHTML = summaryHtml;
      focusBattlePanel(endOv,true);
      saveState();
    }

    function closeBattleModal() {
      Steel.stop()
      clearTimeout(battleTimer);
      clearInterval(battleClockInt);
      hideModal('battleModal');
      battle = null;
      isBusy = false;
      battlePaused = false;
      renderActiveView();
    }
    function launchEliminationBattle() {
      if (isBusy || !pendingBattleConfig) return;
      const chosenSquad = (state.squadOrder || [])
        .filter(id => (state.owned[id] || 0) > 0)
        .slice(0, 3)
        .map(id => heroBy(id))
        .filter(Boolean);
      if (!chosenSquad.length) { showToast('Выбери хотя бы одну карту!'); return; }

      Steel.play('block',0,.82)
      hideModal('prepModal');
      const cfg = pendingBattleConfig;
      if (cfg.mode === 'arena') {
        if (state.arena.energy <= 0) return;
        if(state.arena.energy===state.arena.maxEnergy) state.arena.lastEnergyAt=Date.now(); state.arena.energy -= 1;
        saveState();
      }

      isBusy = true;
      battleAuto = true;
      battlePaused = false;

      const mySquad = chosenSquad.map(c => {
        const pow = Math.round(getCardPower(c) * towerBonus(cfg));
        return {
          ...armFighter(c), id: c.id, card: c, name: c.name, element: c.element, rank: c.rank,
          power: pow, maxHp: Math.round(pow * 4.4), hp: Math.round(pow * 4.4),
          atk: Math.round(pow * 0.72), ult: 0, dead: false, shield: false, furyHits: 0
        };
      });

      kitStart(mySquad)
      const enemySquad = cfg.enemySquad.map((s, i) => {
        const pow = s.power;
        const hpMult = s.isBoss ? 6.4 : 4.3;
        return {
          id: s.isBoss ? `boss_${s.floor}` : (s.isMob ? `mob_${i}_${s.mob.id}` : `en_${i}_${s.card.id}`),
          isBoss: !!s.isBoss, boss: s.boss, floor: s.floor,
          isMob: !!s.isMob, mob: s.mob,
          card: s.card,
          name: s.isBoss || s.isMob ? s.name : s.card.name,
          element: s.isBoss || s.isMob ? s.element : s.card.element,
          rank: s.isBoss ? 'BOSS' : (s.isMob ? 'MOB' : s.card.rank),
          lvl: s.lvl || 1,
          power: pow, maxHp: Math.round(pow * hpMult), hp: Math.round(pow * hpMult),
          atk: Math.round(pow * (s.isBoss ? 0.78 : 0.70)), ult: 0, dead: false
        };
      });

      battle = {
        cfg, mySquad, enemySquad,
        myActorCursor: 0,
        enActorCursor: 0,
        selectedAllyIdx: 0,
        turn: 'my',
        round: 1,
        turnCount: 0,
        elapsedSec: 0,
        waitingManual: false,
        actionText: 'Бой начался',
        actionSide: null,
        usedItems: { heal: 0, shield: 0, fury: 0, ult: 0, revive: 0 },
        enemyPots: { heal: cfg.mode === 'arena' ? 1 : 0, shield: 0, fury: cfg.mode === 'arena' ? 1 : 0 },
        finished: false
      };

      renderBattleModalShell();
      document.getElementById('battleModal').classList.add('open');
      startBattleClock();
      scheduleNextTurn(700);
    }

let suspendedFight=null
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&suspendedFight){
   if(battle===suspendedFight&&!battle.finished&&!battlePaused&&!battle.waitingManual)scheduleNextTurn(300)
   suspendedFight=null
 }
})
function battleParticipant(art,name,pow,lg,side,extra=''){
 return `<div class="bt-participant ${side}">
   <div class="bt-avatar">${art}${lg?`<span class="bt-avatar-rank">${renderRankBadgeImg(lg.id,22,lg.color)}</span>`:''}</div>
   <div class="bt-pinfo"><strong title="${name}">${name}</strong><span class="bt-pmeta">${ico('swords',11)} ${formatCompact(pow)}${lg?` · <span style="color:${lg.color}">${lg.name}</span>`:''}</span></div>
   ${extra}
 </div>`
}

;
    function getTowerFloorData(floor) {
      const isBoss = floor % 10 === 0;
      const biomeIdx = Math.floor((floor - 1) / 10) % BIOMES.length;
      const basePow = Math.round(180 * 1.084 ** Math.min(floor-1,99) * (1+Math.max(0,floor-100)*0.018));
      const rewardCoins = Math.round((110 + floor * 45) * (isBoss ? 2.8 : 1));
      const rewardXp = Math.round((25 + floor * 12) * (isBoss ? 2.5 : 1));
      let rewardPack = null, rewardItem = null;
      if (isBoss) {
        const pIdx = Math.min(RANK_KEYS.length - 1, Math.floor((floor - 1) / 10));
        rewardPack = RANK_KEYS[pIdx];
        rewardItem = (floor % 20 === 0) ? 'revive' : (floor % 30 === 0 ? 'ult' : 'heal');
      } else if (floor % 5 === 0) {
        rewardItem = ['heal', 'shield', 'fury', 'ult'][floor % 4];
      }

      let squad = [];
      if (isBoss) {
        const boss = BOSSES_DB[((floor / 10) - 1) % BOSSES_DB.length];
        squad = [
          {
            isBoss: true,
            boss,
            floor,
            element: boss.element,
            name: boss.name,
            power: Math.round(basePow * 1.14)
          }
        ];
      } else {
        squad = [0, 1, 2].map(i => {
          const m = creatures[biomeIdx][floor%10===5 && i===1 ? 3 : (floor+i-1)%3];
          return {
            isMob: true,
            mob: m,
            element: m.element,
            name: m.name,
            power: Math.round(basePow * (0.31 + i * 0.03))
          };
        });
      }
      return { floor, isBoss, biomeIdx, totalPow: squad.reduce((s, x) => s + x.power, 0), squad, rewardCoins, rewardXp, rewardPack, rewardItem };
    }

    // Helper to render any enemy unit (Boss / Mob / Arena Hero Card)
    function renderEnemyUnitCard(unit, size = 'sm') {
      if (unit.isBoss) return renderBossVisual(unit.boss, unit.floor, unit.power);
      if (unit.isMob) return renderTowerMobCard(unit.mob, unit.power);
      return renderFramedCard(unit.card, { size, forceUnlocked: true, customLvl: unit.lvl, customPower: unit.power });
    }

    // Patch renderTowerSub to display mob names cleanly

;
    function renderActiveView() {
      const rate = renderTopbarAndIdle();
      if(state.activeTab==='home') renderLobby(rate); else if (state.activeTab === 'packs') renderPacksView();
      else if (state.activeTab === 'inventory') { renderFilterChips(); renderInventory(); }
      else if(state.activeTab==='kits')renderKit();else if(state.activeTab==='weapons')renderArsenal();else if (state.activeTab === 'upgrader') updateUpgraderUI();
      else if (state.activeTab === 'battle') renderBattleHub();
      else if(state.activeTab==='guild')paintGuild();
      else if (state.activeTab === 'profile') renderProfileView();
    }

    function switchTab(tab) {
      if (isBusy) return;
      trackRoute(tab)
      if(state.activeTab!==tab){SoundFX.click(); haptic('light')} state.activeTab = tab;
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(`view-${tab}`)?.classList.add('active');
      document.querySelector(`.nav-btn[data-tab="${['upgrader','weapons','kits'].includes(tab)?'inventory':tab}"]`)?.classList.add('active');
      window.scrollTo(0,0); renderActiveView()
      const book=byId('view-'+tab)?.querySelector('.book')
      if(book&&['inventory','weapons','upgrader','kits'].includes(tab)){
        for(const btn of book.children)btn.classList.toggle('kitCurrent',btn.getAttribute('onclick')?.includes("'"+tab+"'"))
        book.scrollLeft=tab==='kits'||tab==='upgrader'?book.scrollWidth:0
      }
      saveState(); syncRoutes(); passportTip();
    }

    function hideModal(id) {
      document.getElementById(id).classList.remove('open')
      if(id==='multiModal'&&pendingSoulDrops.length)offerSouls(pendingSoulDrops.splice(0))
      if(id==='rouletteModal'){
        clearInterval(wheelCountdown)
        document.querySelector(canSpinRoulette()?'.shortcuts button':'.touchHero')?.focus({preventScroll:true})
      }
    }
    async function resetDemo() { if (!await gameQuestionBox('Точно сбросить весь прогресс?')) return; state = defaultState();applySouls();Steel.stop();Steel.sync();initArms(state);state.order=newOrder(); saveState(); showToast('Прогресс сброшен'); currentArenaOpps=[];upgSelectedInputs=[];upgTargetId=null;switchTab('home'); }
    let toastT = null;
    function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2500); }


;
const byId=id=>document.getElementById(id)
function favorite(){
 return state.owned[state.favorite] ? heroBy(state.favorite)||null : null
}
function chooseHero(id){
 if(!state.owned[id])return
 state.favorite=id
 hideModal('cardModal')
 switchTab('home')
}
function heroScene(c=favorite()){
 if(!c?.male&&c?.art>=27)return `<img class="illustration survey" src="art/portraits/${c.art}.webp" fetchpriority="high" alt="${c.name}">`
 if(c?.male)return `<img class="illustration soulArt" src="art/souls/${c.id}-home.webp" fetchpriority="high" alt="${c.name}">`
 if(!c)return '<img class="illustration" src="art/palace.webp" alt="Небесный дворец" fetchpriority="high">'
 return `<img class="illustration"  src="art/${c.art===24?'queen':'portraits/'+c.art}.webp${heroArtVersion(c.art)}" fetchpriority="high" alt="${c.name}">`
}
function lobbyChoices(){
 const pinned=state.lobbyPins.filter(id=>state.owned[id]>0)
 const rest=CARDS_DB.filter(c=>state.owned[c.id]>0&&!pinned.includes(c.id))
 const direction=state.lobbyAscending?1:-1
 return pinned.map(heroBy).concat(rest.sort((a,b)=>direction*(RANKS[a.rank].order-RANKS[b.rank].order)))
}
function changeLobbyList(selected,pin){
 const previous=lobbyPreferences(state)
 if(pin){
  if(!state.owned[pin])return
  state.lobbyPins=state.lobbyPins.includes(pin)?state.lobbyPins.filter(id=>id!==pin):[...state.lobbyPins,pin]
 }else state.lobbyAscending=!state.lobbyAscending
 if(!saveState())Object.assign(state,previous)
 pickFavorite(selected)
 const panel=byId('cardModalContent')
 panel.querySelector('.folio-scroll').scrollTop=0
 panel.querySelector('.rankToggle').focus({preventScroll:true})
}
function lobbyTile(x,selected){
 const pinned=state.lobbyPins.includes(x.id)
 return `<div class="lobbyTile">
 <button aria-pressed="${selected===x.id}" class="choice ${selected===x.id?'current':''}" onclick="pickFavorite('${x.id}')">${renderCharacterArt(x)}<b>${favorite()?.id===x.id?'<i class="favoriteSeal" aria-label="В лобби">'+ico('heart',14)+'</i>':''}${x.name} · ${x.rank}</b></button>
 <button class="pinHero" aria-label="${pinned?'Открепить':'Закрепить'} · ${x.name}" aria-pressed="${pinned}" onclick="changeLobbyList('${selected}','${x.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8v2l-1 1v6l3 3v1H6v-1l3-3V6L8 5Z M12 16v6"/></svg></button>
 </div>`
}
function pickFavorite(id=favorite()?.id||CARDS_DB.find(x=>state.owned[x.id])?.id){
 const c=heroBy(id)
 if(!c){switchTab("packs");return}
 const panel=byId('cardModalContent'),y=panel.querySelector('.folio-scroll')?.scrollTop||0
 panel.innerHTML=`<header class="folio-head"><strong>Персонаж лобби <small>${getUniqueCount()} из ${CARDS_DB.length}</small></strong><button class="rankToggle" aria-label="Ранг по ${state.lobbyAscending?'возрастанию':'убыванию'}. Сменить порядок" onclick="changeLobbyList('${id}')">Ранг ${state.lobbyAscending?'↑':'↓'}</button><button class="dismiss" aria-label="Закрыть" onclick="hideModal('cardModal')">×</button></header>
 <div class="sample" style="${faceStyle(c,true)}">${heroScene(c)}<b>${c.name} · ${c.rank}</b></div>
 <div class="folio-scroll"><div class="shelf">${lobbyChoices().map(x=>lobbyTile(x,id)).join('')}</div></div>
 <div class="actions"><button class="btn" onclick="openCardModal('${id}')">Карта 3D</button>
 ${state.owned[id]?`<button class="btn btn-primary" onclick="chooseHero('${id}')">Выбрать</button>`:`<button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs')">К призыву</button>`}</div>`
 byId('cardModal').classList.add('open')
 panel.querySelector('.folio-scroll').scrollTop=y
}
// Position the face on the scene axis without stretching the portrait or exposing an edge.
// Measured horizontal focus as a fraction of each full illustration.
const portraitFocus=[.48,.58,.495,.46,.54,.60,.36,.495,.68,.54,.53,.63,.48,.49,.59,.50,.59,.64,.48,.45,.54,.56,.52,.45,.5,.5,.51]
function portraitPosition(card){
 // Anchor the crop inside the image. Never translate the image beyond the viewport.
 if(card?.male)return '--focus:'+(soulForms.get(card.id).focus*100)+'%'
 if(card && heroArtVersion(card.art))return "--portrait-width:100%;--portrait-left:0%"
 const focus=portraitFocus[card?.art]??.5
 const width=50/Math.min(focus,1-focus)
 const left=focus>.5?100-width:0
 return `--portrait-width:${width.toFixed(2)}%;--portrait-left:${left.toFixed(2)}%`
}
function renderLobby(rate){
 const c=favorite()
 byId('lobby').innerHTML=`<div class="scene${c?.male||c?.art>=27?' soulHome':''}" style="${portraitPosition(c)}">
 ${heroScene()}</div>
 <button class="touchHero" aria-label="Выбрать персонажа" onclick="pickFavorite()"></button>
 <img class="logo" src="art/royal/wordmark.svg" alt="ORVELUNE">
 <div id="wheelShortcut" class="shortcuts" ${canSpinRoulette()?"":"hidden"} style="${(c?.male?['a2','ur1'].includes(c.id):[4,5,6,8,17,19,22].includes(c?.art))?'right:auto;left:1.5%':''}"><button onclick="openRouletteModal()"><i class="mini-orbit">${navigationEmblem("packs")}</i><b>Колесо<br>призов</b><em id="dailyBadge">!</em></button></div>
 <div class="lobby-bottom">
 ${c?`<div class="heroLine"><button class="heroPlate" aria-label="${c.name} · ${ELEMENTS[c.element].name}" onclick="openCardModal('${c.id}')"><img src="${c.male?'art/souls/'+c.id+'.svg?v=nikt':'art/nameplates/'+c.art+'.svg?v=2'}" width="616" height="184" alt="${c.name}"></button><button onclick="pickFavorite()" aria-label="Сменить персонажа">${ico('heart',23)}</button></div>`:`<button class="invitation" onclick="pickFavorite()">${getUniqueCount()?'Выбрать персонажа':'Призови первого персонажа'}</button>`}
 <div class="treasury"><div id="earn"></div><button id="collect" class="btn btn-primary" onclick="${getUniqueCount()?'claimAccumulated()':"switchTab('packs')"}">${getUniqueCount()?'Забрать':'К призыву'}</button></div></div>`
 updateIncome(rate)
}
function updateIncome(rate=getIncomePerHour()){
 const earn=byId('earn')
 if(!earn)return
 const hasHeroes=getUniqueCount()>0
 const key=hasHeroes?Math.floor(state.accumulatedCoins)+'/'+rate:'packs/'+state.packInventory.F
 if(earn.dataset.key===key)return
 byId('collect').classList.toggle('saving',hasHeroes&&state.accumulatedCoins<1)
 earn.dataset.key=key
 earn.innerHTML=hasHeroes?`${ico('coin',18)} ${coinLabel(state.accumulatedCoins)}<small>+${coinLabel(rate)} / ч · до 6 ч</small>`:`<small>Паки F · ${state.packInventory.F}</small>`
}
function renderTopbarAndIdle(){
 applyComfort()
 const rate=processPassiveIncome()
 document.body.className='tab-'+state.activeTab+(state.activeTab==='battle'?' btab-'+state.battleTab:'')
 document.documentElement.classList.toggle('light',!!state.settings.light)
 const lg=getLeagueByTrophies(),next=getXpForNextLevel(state.level)
 const stamp=[state.settings.heroAvatar,favorite()?.id,favorite()?.male,state.level,state.xp,lg.id].join('/')
 if(byId('player').dataset.key!==stamp){byId('player').dataset.key=stamp;byId('player').innerHTML=`<span class="avatar">${accountPortrait()}</span><span class="${next>99999?'large-xp':''}">Ур. ${state.level}<small>${state.level>=100?'MAX':state.xp+' / '+next+' XP'}</small><i style="--pct:${state.level>=100?100:Math.min(100,state.xp/next*100)}%"></i></span>`
 byId('leagueShortcut').innerHTML=renderRankBadgeImg(lg.id,44,lg.color)
 byId('leagueShortcut').ariaLabel='Ранги · '+lg.name
 }
 if(byId('cash').dataset.coins!=state.coins){byId('cash').dataset.coins=state.coins;byId('cash').innerHTML=ico('coin',20)+coinLabel(state.coins)}
 const ready=hasUnclaimedAch(),player=byId('player')
 player.classList.toggle('unclaimed',ready)
 player.setAttribute('aria-current',state.activeTab==='profile'?'page':'false')
 player.setAttribute('aria-label','Мой профиль, уровень '+state.level+', '+state.xp+' XP'+(ready?', есть награды':''))
 byId('profTabAch').classList.toggle('unclaimed',ready)
 if(state.activeTab==='home'){
   updateIncome(rate)
   const badge=byId('wheelShortcut')
   if(badge)badge.hidden=!canSpinRoulette()
 }
 if(state.activeTab==='battle' && state.battleTab==='arena' && byId('meter')){
   const hasSquad=getUniqueCount()>0
   byId('meter').textContent=state.arena.energy+'/'+state.arena.maxEnergy
   if(byId('arenaRecoveryTime')) byId('arenaRecoveryTime').textContent=arenaRecovery()
   if(byId('arenaNotice')) byId('arenaNotice').textContent=!hasSquad?'Нужна карта в коллекции':state.arena.energy<=0?'Нет энергии для вызова':''
   document.querySelectorAll('.bt-opp .bt-cta').forEach(b=>b.disabled=state.arena.energy<=0||!hasSquad)
 }
 return rate
}

function coinLabel(n){
 if(n<1000000)return formatNum(n)
 const label=n>=1e9?(n/1e9).toFixed(2)+' млрд':(n/1e6).toFixed(2)+' млн'
 return `<span aria-label="${formatNum(n)}" title="${formatNum(n)}">${label.replace('.00','').replace('.',',')}</span>`
}
function animateIncome(){
 if(state.settings.calm||state.settings.light||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return
 const from=byId('earn')?.getBoundingClientRect(),to=byId('cash')?.getBoundingClientRect()
 if(!from||!to)return
 for(let i=0;i<4;i++){
   const coin=document.createElement('span')
   coin.className='flight'
   coin.innerHTML=ico('coin',19)
   document.body.append(coin)
   const arc=coin.animate([
    {transform:`translate(${from.left}px,${from.top}px)`},
    {transform:`translate(${to.left/2+i*19}px,${from.top*.55}px) scale(1.3)`},
    {transform:`translate(${to.left+6}px,${to.top+4}px) scale(.8)`}
   ],{duration:540,delay:i*55,easing:'ease-in'})
   arc.onfinish=arc.oncancel=()=>coin.remove()
 }
}

;
function exportGame(){
 if(isBusy)return
 const url=URL.createObjectURL(new Blob([JSON.stringify({game:'ORVELUNE',state})],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url
 a.download='Orvelune-'+getTodayStr()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function importGame(file){
 if(!file||isBusy)return
 try{
  if(file.size>500000)throw Error()
  const data=JSON.parse(await file.text()),p=data.state
  if(data.game!=='ORVELUNE'||!(p.tower.floor>=1)||!p.owned||!p.packInventory||!p.arena||!Number.isFinite(p.coins))throw Error()
  function copy(dst,src){
    for(const k of Object.keys(dst)){
      if(dst[k]!==null&&typeof dst[k]==='object')copy(dst[k],src[k]||{})
      else if(['number','boolean'].includes(typeof dst[k])&&typeof dst[k]===typeof src[k]&&src[k]>=0)dst[k]=src[k]
    }
  }
  retireCards(p)
  const clean=defaultState()
  copy(clean,p)
  Object.assign(clean,lobbyPreferences(p))
  clean.souls=restoreSouls(p.souls)
  if(p.settings?.music===undefined)clean.settings.music=clean.settings.uiSounds
  clean.settings.musicVolume=Math.min(90,clean.settings.musicVolume)
  for(const [k,,lo,hi] of comfortFields)if(Number.isFinite(p.settings?.[k]))clean.settings[k]=Math.max(lo,Math.min(hi,p.settings[k]))
  for(const k of ["night","calm"])clean.settings[k]=!!p.settings?.[k]
  clean.battleSpeed=[1,2].includes(p.battleSpeed)?p.battleSpeed:1; clean.arena.maxEnergy=5
  for(const {id} of CARDS_DB){
   for(const k of ['owned','cardLevels'])if(Number.isSafeInteger(p[k]?.[id])&&p[k][id]>0)clean[k][id]=p[k][id]
   if(p.favorite===id)clean.favorite=id
  }
  clean.squadOrder=[...new Set((p.squadOrder||[]).filter(id=>CARDS_DB.some(c=>c.id===id)))].slice(0,3)
  for(const a of ACHIEVEMENTS)if(p.claimedAchievements?.[a.id])clean.claimedAchievements[a.id]=true
  for(const l of ARENA_LEAGUES)if(p.arena.claimedLeagues?.[l.id])clean.arena.claimedLeagues[l.id]=true
  if(typeof p.roulette?.lastSpinDate==='string')clean.roulette.lastSpinDate=p.roulette.lastSpinDate
  if(!Number.isSafeInteger(clean.tower.floor)||clean.level<1||clean.level>100||!await gameQuestionBox('Заменить текущий прогресс сохранением из файла?'))return
  qaStorage.setItem(STORAGE_KEY+'_backup',JSON.stringify(state))
  clean.order=restoreOrder(p.order);initArms(clean,p)
  const previous=state
  state=clean
  if(!saveState()){state=previous;return}
  location.reload()
 }catch(e){console.error(e);showToast('Не удалось прочитать сохранение ORVELUNE')}
}
async function restoreBeforeGear(){
 if(isBusy)return
 try{
  const raw=qaStorage.getItem(STORAGE_KEY+'_beforeGear')
  if(!raw||qaStorage.getItem(STORAGE_KEY)!==lastProfile)return showToast('Проверьте профиль и перезагрузите игру')
  const old=JSON.parse(raw)
  if(!old.owned||old.kit||!await gameQuestionBox('Вернуться к прогрессу до появления снаряжения? Все более поздние изменения будут заменены. Сначала экспортируйте текущий профиль.'))return
  qaStorage.setItem(STORAGE_KEY+'_beforeRestore',lastProfile)
  qaStorage.setItem(STORAGE_KEY,raw)
  location.reload()
 }catch{showToast('Не удалось восстановить профиль')}
}

;
// Distinct materials and silhouettes, from steel to celestial foil.
const editions=[
 ['F','Сталь','#bfd5ef','#485777','M2 9L9 2H91L98 9V141L91 148H9L2 141Z'],
 ['E','Лоза','#7ff7bc','#107455','M2 15Q15 15 15 2H85Q85 15 98 15V135Q85 135 85 148H15Q15 135 2 135Z'],
 ['D','Лазурь','#ffe2a6','#247cb5','M2 12L12 2H88L98 12V138L88 148H12L2 138Z'],
 ['C','Аметист','#e7acff','#7731bf','M2 20Q2 2 20 2H80Q98 2 98 20V130Q98 148 80 148H20Q2 148 2 130Z'],
 ['A','Сапфир','#ffdfa0','#2444ad','M2 8H8V2H92V8H98V142H92V148H8V142H2Z'],
 ['S','Солнце','#fff29a','#c16a12','M2 18L6 15V7L18 2H82L94 7V15L98 18V132L94 135V143L82 148H18L6 143V135L2 132Z'],
 ['SS','Рубин','#ff98aa','#961339','M2 16L16 2H84L98 16V134L84 148H16L2 134Z'],
 ['SSS','Созвездие','#99ffff','#977aff','M2 18Q12 12 18 2H82Q88 12 98 18V132Q88 138 82 148H18Q12 138 2 132Z'],
 ['UR','Небесные врата','#ffe599','#bd69de','M2 22Q14 20 14 8L22 2H78L86 8Q86 20 98 22V128Q86 130 86 142L78 148H22L14 142Q14 130 2 128Z']
]
function levelSeal(lvl,stars,large){
 const progress=large?[0,1,2,3,4].map(i=>{
   const angle=(i-2)*29*Math.PI/180
   return `<i class="${i<stars?'lit':''}" style="left:${50+35*Math.sin(angle)}%;top:${50-31*Math.cos(angle)}%">${i<stars?'★':'☆'}</i>`
 }).join(''):'★'+stars
 return `<span class="lvSeal ${lvl>=100?'triple ':''}${large?'expanded':''}" aria-label="${stars} из 5 звёзд, уровень ${lvl}"><span class="arcStars">${progress}</span><span class="lvText">${lvl}</span></span>`
}
function renderFramedCard(card,opts={}){
 const rank=card.rank,el=ELEMENTS[card.element],count=state.owned[card.id]||0
 const [,title,tint,shade]=editions[RANK_KEYS.indexOf(rank)]
 const lvl=opts.customLvl??getCardLevel(card.id)
 const stars=starCount(card,lvl)
 const tag=opts.onclick?'button':'div'
 return `<${tag} class="fcard collectible ${stars===5?'perfect':''} r-${rank} size-${opts.size||'md'} ${opts.forceUnlocked||count?'':'locked'}" style="--metal:${tint};--jewel:${shade};--element:${el.color}" aria-label="${card.name}, ${rank}, ${el.name}, уровень ${lvl}, звёзд ${stars} из 5" ${opts.onclick?`onclick="${opts.onclick}"`:''}>
 <span class="print" style="--lift:${card.male?soulForms.get(card.id).lift:[4,3,5,5,4,4,3,4,4,5,5,4,6,5,6,7,5,7,7,8,11,11,10,7,10,8,6][card.art]??card.lift??(card.art===33?9:5)}%;--bleed:url(${new URL(".",document.baseURI).href}${cardImage(card,opts.size==="lg")})">${renderCharacterArt(card,opts.size==='lg')}</span>
 <img class="rankFrame" alt="" src="art/frames/${rank}.webp">
 <span class="cardPlinth">
  <span class="elementSeal" role="img" aria-label="${el.name}" title="${el.name}"><svg aria-hidden="true" viewBox="0 0 104 104"><use href="art/card-emblems.svg?v=36#gem-${card.element}"/></svg></span>
  ${card.male?`<img class="cardTitle" alt="" src="art/souls/${card.id}-title.svg?v=nikt">`:`<svg class="cardTitle" viewBox="0 0 376 86" aria-hidden="true"><use href="art/card-emblems.svg?v=36#name${card.art}" fill="url(#cardLetterGold)"/></svg>`}
  ${levelSeal(lvl,stars,opts.size==='lg')}
 </span>
 ${opts.showDup&&count>1?`<span class="stockFlag" aria-label="Дубли: ${count-1}">${ico('cards',11)}${count-1}</span>`:''}</${tag}>`
}
function viewer(c){
 const i=RANK_KEYS.indexOf(c.rank)
 return `<div class="exhibit"><div class="spinspace" aria-label="Проведи пальцем, чтобы повернуть карту">
 <div class="slab" style="--metal:${editions[i][2]};--jewel:${editions[i][3]}"><div class="recto">${renderFramedCard(c,{forceUnlocked:true,size:'lg'})}</div>
 <div class="verso"><img decoding="async" alt="Рубашка ${c.rank} · ORVELUNE" src="art/backs/${c.rank}.webp"></div>
 <i class="core"></i></div></div>
 <div class="inspect"><button data-flip>↻ Перевернуть</button>${soulButton(c)}</div></div>`
}
function lowMotion(){
 return state.settings.light || matchMedia('(prefers-reduced-motion: reduce)').matches
}
function mountViewer(){
 const scene=document.querySelector('#cardModal .spinspace'),slab=scene.querySelector('.slab'),wrap=scene.parentElement
 let angle=0,drag=null
 function draw(tilt=0,glint=50){
   const back=Math.cos(angle*Math.PI/180)<0
   wrap.querySelector('[data-flip]').setAttribute('aria-pressed',String(back))
   slab.style.transform=`rotateX(${tilt}deg) rotateY(${angle}deg)`
   slab.style.setProperty('--beam',glint+'%')
 }
 scene.onpointerdown=e=>{
  if(drag||!e.isPrimary||lowMotion())return
  scene.setPointerCapture(e.pointerId)
  slab.classList.add('held')
  drag={x:e.clientX,y:e.clientY,a:angle}
 }
 scene.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=(e.clientX-drag.x)/scene.clientWidth
  angle=drag.a+dx*245
  draw(Math.max(-14,Math.min(14,(drag.y-e.clientY)*.38)),Math.max(0,Math.min(100,50+dx*100)))
 }
 scene.onlostpointercapture=()=>{
   drag=null;slab.classList.remove('held')
   angle=Math.round(angle/180)*180;draw()
 }
 wrap.querySelector('[data-flip]').onclick=()=>{angle+=180;draw()}
}
function openCardModal(id){
 const c=heroBy(id)
 if(!c)return
 const qty=state.owned[id]||0, lvl=getCardLevel(id),r=RANKS[c.rank],el=ELEMENTS[c.element]
 const cost=trainingCost(c),{copiesNeeded,maxed}=getCardUpgradeCost(c)
 const panel=byId('cardModalContent')
 panel.innerHTML=`<header class="folio-head"><div><strong>${c.name}</strong><small>${c.role}&nbsp;·&nbsp;${c.rank}</small></div><button class="dismiss" aria-label="Закрыть" onclick="hideModal('cardModal')">×</button></header>
 <section class="folio-scroll">${viewer(c)}
 ${qty?armSlot(c):""}<div class="ancestry">${c.race} · ${c.age} г.<span>${ico(el.icon,16,el.color)} ${el.name} · +25% против стихии «${ELEMENTS[el.beats].name}»</span></div>
 <div class="numbers">${metric('swords','Сила',formatNum(getCardPower(c)))}${metric('income','В час',formatNum(getCardIncomeHr(c)))}${metric('cards','Дубли',Math.max(0,qty-1))}</div>
 <div class="levelLine"><i style="width:${100*lvl/r.maxLvl}%"></i></div><div class="training">${stat('star',`Ур. ${lvl} / ${r.maxLvl}`)} <span>Предел силы ${formatNum(getCardPower(c,r.maxLvl))}</span></div>
 ${qty&&!maxed?`<div class="price"><strong>${formatNum(getCardPower(c))} → ${formatNum(getCardPower(c,lvl+1))} <em>+${formatNum(getCardPower(c,lvl+1)-getCardPower(c))}</em></strong>
 <div>${stat('cards',cost.spent+' / '+copiesNeeded)}　${stat('coin',formatNum(cost.total))}</div>
 ${cost.extra?`<small>Включено ${formatNum(cost.extra)} за недостающие дубли</small>`:''}
 ${state.coins<cost.total?`<small class="shortfall">Не хватает ${formatNum(cost.total-state.coins)} монет</small>`:''}</div>`:qty?'MAX · Высший уровень':'Пока нет в коллекции'}</section>
 <div class="actions">${qty?`<button class="btn" onclick="chooseHero('${id}')">${ico('heart',17)} В лобби</button>
 <button class="btn btn-primary" ${maxed||state.coins<cost.total?'disabled':''} onclick="upgradeCardLevel('${id}')">${maxed?'Максимум':'Улучшить'}</button>`:`<button class="btn btn-primary" onclick="hideModal('cardModal');switchTab('packs');selectPack('${c.rank}')">К пакам ${c.rank}</button>`}</div>`
 byId('cardModal').classList.add('open')
 mountViewer()
}
function metric(icon,label,value){
 return `<div><small>${label}</small><strong>${stat(icon,value)}</strong></div>`
}
function stat(icon,value){
 return `<span class="stat">${ico(icon,17)}${value}</span>`
}

document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${editions.map(([rank,,metal,jewel])=>`<linearGradient id="forge-${rank}" x1="0" x2="1" y1=".1" y2=".75">${[metal,'#fff9ce',jewel,metal,'#fffce2',jewel,metal].map((c,i)=>`<stop offset="${i/6}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs></svg>`)

// Facets and highlights share the same silhouette in every card size.
const gemCut={
 fire:['M15 1C25 7 19 13 24 15L26 10Q36 25 17 31Q0 30 4 15L8 19Q7 11 15 1Z','M16 12Q18 19 22 22Q23 27 16 30Q8 26 13 20Z'],
 water:['M16 1C14 8 4 15 5 21A11 10 0 0 0 27 21C27 15 19 8 16 1Z','M16 6L9 21L16 28L13 20Z'],
 nature:['M29 3C28 25 19 31 7 25C-1 9 15 8 29 3Z','M27 6L7 25L20 17L14 18Z'],
 light:['M16 1L19 10L27 5L22 13L31 16L22 19L27 27L19 22L16 31L13 22L5 27L10 19L1 16L10 13L5 5L13 10Z','M16 6L21 16L16 26L11 16Z'],
 dark:['M20 2C-4 0 -3 32 17 30Q27 29 30 19C18 27 7 10 20 2Z','M23 4L25 10L31 12L25 14L23 20L21 14L15 12L21 10Z']
}
function cardGem(el){
 const [body,shine]=gemCut[el.id]
 return `<svg viewBox="0 0 32 32" role="img" aria-label="${el.name}"><path fill="${el.color}" stroke="#fff1bc" stroke-width=".8" d="${body}"/><path fill="#fff9cd" d="${shine}"/></svg>`
}

;
const arsenal=[{"id": "w1_fire", "name": "Клинок Угля", "power": 140, "crit": 3, "defense": 0, "effect": "Первая атака +6%", "rank": 1, "element": "fire"},
{"id": "w1_water", "name": "Копьё Ручья", "power": 115, "crit": 0, "defense": 60, "effect": "Входящий урон −4%", "rank": 1, "element": "water"},
{"id": "w1_nature", "name": "Нож Лозы", "power": 125, "crit": 4, "defense": 0, "effect": "Лечение 4% нанесённого урона", "rank": 1, "element": "nature"},
{"id": "w1_light", "name": "Молот Зари", "power": 110, "crit": 0, "defense": 75, "effect": "Щит 6% HP", "rank": 1, "element": "light"},
{"id": "w1_dark", "name": "Кинжал Тени", "power": 145, "crit": 2, "defense": 0, "effect": "+7% урона при HP ниже половины", "rank": 1, "element": "dark"},
{"id": "w2_fire", "name": "Посох Искры", "power": 380, "crit": 6, "defense": 0, "effect": "Горение +10%", "rank": 2, "element": "fire"},
{"id": "w2_water", "name": "Лук Прилива", "power": 340, "crit": 0, "defense": 140, "effect": "Атака врага −8% на ход", "rank": 2, "element": "water"},
{"id": "w2_nature", "name": "Кинжалы Шипа", "power": 360, "crit": 8, "defense": 0, "effect": "Лечение 8% урона", "rank": 2, "element": "nature"},
{"id": "w2_light", "name": "Алебарда Рассвета", "power": 320, "crit": 0, "defense": 180, "effect": "Щит 10% HP", "rank": 2, "element": "light"},
{"id": "w2_dark", "name": "Копьё Сумерек", "power": 400, "crit": 5, "defense": 0, "effect": "+12% урона при HP ниже половины", "rank": 2, "element": "dark"},
{"id": "w3_fire", "name": "Жезл Феникса", "power": 950, "crit": 12, "defense": 0, "effect": "При крите +20% огненного урона", "rank": 3, "element": "fire"},
{"id": "w3_water", "name": "Кристальный Лук", "power": 880, "crit": 0, "defense": 320, "effect": "20% шанс заморозки: урон врага −35% на ход, без пропуска хода", "rank": 3, "element": "water"},
{"id": "w3_nature", "name": "Клинки Изумрудного Ветра", "power": 920, "crit": 14, "defense": 0, "effect": "Лечение команды 5% урона", "rank": 3, "element": "nature"},
{"id": "w3_light", "name": "Секира Соляриса", "power": 850, "crit": 0, "defense": 420, "effect": "Входящий урон −12%", "rank": 3, "element": "light"},
{"id": "w3_dark", "name": "Гримуар Бездны", "power": 1020, "crit": 10, "defense": 0, "effect": "Игнор 15% защиты", "rank": 3, "element": "dark"},
{"id": "w4_astral", "name": "Астральный Клинок", "power": 2800, "crit": 20, "defense": 0, "effect": "+25% урона по боссам, +10% силы команды только в гильдейском рейде", "rank": 4, "element": "all"},
{"id": "w4_valkyrie", "name": "Копьё Валькирии", "power": 2500, "crit": 0, "defense": 950, "effect": "Первый смертельный удар оставляет 1 HP и щит 25%", "rank": 4, "element": "all"},
{"id": "w4_eclipse", "name": "Корона Затмения", "power": 2650, "crit": 18, "defense": 0, "effect": "Каждая третья собственная атака удваивает критический множитель (предел 2,5)", "rank": 4, "element": "all"},
{"id": "w4_eternity", "name": "Меч Вечной Луны", "power": 2400, "crit": 15, "defense": 640, "effect": "+15% урона, лечение 10% HP каждый второй собственный ход", "rank": 4, "element": "all"},
{"id": "w4_chronos", "name": "Песочница Хроноса", "power": 2550, "crit": 16, "defense": 500, "effect": "+10 п.п. крита команды первые три раунда", "rank": 4, "element": "all"}]
const gradeW=['','I','II','III','IV'],needW=[0,0,50,80,100],wpct=[[3,4,5,6,8],[6,8,10,12,15],[10,13,16,19,21],[15,18,21,23,25]]
const utcDay=()=>Math.floor(Date.now()/86400000)
const weaponsById=new Map(arsenal.map(w=>[w.id,w]))
const armBy=id=>weaponsById.get(id)
const bag=w=>{if(!state.weapons)initArms(state);return state.weapons[w.id]},gear=c=>arsenal.find(w=>kitCopies(w).some(x=>x.equippedBy===c.id))
function initArms(s,p=s){
 p={...p};const owners=new Set(),book={}
 for(const w of arsenal){
  const a=p.weapons?.[w.id]||{},valid=a.owned&&s.owned[a.equippedBy]&&heroBy(a.equippedBy)&&!owners.has(a.equippedBy)
  if(valid)owners.add(a.equippedBy)
  book[w.id]={owned:!!a.owned,stars:Math.min(5,Math.max(1,a.stars|0)),duplicates:Math.max(0,a.duplicates|0),shards:Math.max(0,a.shards|0),equippedBy:valid?a.equippedBy:null,bought:a.bought|0}
 }
 s.weapons=book
 if(s.tower.maxFloor>=1||s.tower.floor>1)book.w1_fire.owned=true
 restoreKit(s,p)
}
function grantArm(w,n=0){
 const a=bag(w)
 if(n)a.shards+=n
 else if(a.owned)a.duplicates++
 else a.owned=true
 return w.name+(n?' · осколки +'+n:'')
}
function armStats(c,w,b,s){
 if(!w)return {power:b,crit:0,def:0,e:0}
 const k=(s||bag(w).stars)-1,m=[1,1.25,1.55,1.95,2.5][k],r=w.rank===4||w.element===c.element?1.2:1
 const raw=(b*wpct[w.rank-1][k]/100+Math.min(w.power*m,b*.05))*r
 return {id:w.id,r,raw,power:Math.round(b+raw),crit:w.crit*m*r/100,def:Math.round(w.defense*m*r),e:[1,1.15,1.3,1.5,1.8][k]}
}
function getCardPower(c,l=null){return kitStats(c,baseCardPower(c,l)).power}
function armDrop(f){
 if(f===1)return grantArm(armBy('w1_fire'))
 const j=(Math.random()<.3?10:5)+Math.floor(Math.random()*5)
 return grantArm(arsenal[j],f%10===0?15:f%5===0?10:3+Math.floor(Math.random()*5))
}
function armFighter(c){
 const b=baseCardPower(c),a=kitStats(c,b)
 return {arm:a,base:b,ward:Math.round(a.power*4.4*a.e*({w1_light:.06,w2_light:.1}[a.id]||0))}
}
const box35=byId('ledgerBox')
function sheet(title,html){
 box35.classList.remove('inGear');box35.innerHTML=`<header><strong>${title}</strong><button onclick="box35.close()" aria-label="Закрыть">×</button></header>${html}`
 if(!box35.open)box35.showModal()
 box35.scrollTop=0
}
function act(label,fn,enabled=true,primary=false){
 return `<button class="btn ${primary?'btn-primary':''}" ${enabled?'':'disabled'} onclick="${fn}">${label}</button>`
}
// Source WebPs are 543×724. Each tuple is the visible item's bounds and
// the last safe scanline before the next tile. Keep a single viewport in all menus.
const weaponBounds={
 w1_fire:[54,68,494,612,673],w1_water:[44,31,517,644,655],
 w1_nature:[70,34,491,652,715],w1_light:[63,73,470,596,621],w1_dark:[79,86,501,578,712],
 w2_fire:[49,28,512,633,665],w2_water:[54,19,518,645,655],
 w2_nature:[88,15,474,650,713],w2_light:[49,24,520,616,622],w2_dark:[27,32,520,597,630],
 w3_fire:[50,0,526,647,714],w3_water:[45,0,493,589,714],
 w3_nature:[37,23,494,666,714],w3_light:[32,0,515,641,714],w3_dark:[17,15,525,543,714],
 w4_astral:[37,0,531,656,714],w4_valkyrie:[6,0,532,591,714],
 w4_eclipse:[6,69,537,568,714],w4_eternity:[20,0,520,653,714],w4_chronos:[13,0,525,590,714]
}
function armArt(w,cls='armIcon'){
 const [l,t,r,b,cut]=weaponBounds[w.id]
 const scale=Math.min(490/(r-l),656/(b-t))
 const x=(543-(r+l)*scale)/2,y=(724-(b+t)*scale)/2
 return `<svg class="weaponView ${cls}" viewBox="0 0 543 724" role="img" aria-label="${w.name}">
 <rect width="543" height="724" fill="#05081b"/>
 <svg x="${x}" y="${y}" width="${543*scale}" height="${cut*scale}" viewBox="0 0 543 ${cut}" overflow="hidden">
 <image href="weapons/${w.id}.webp" width="543" height="724" style="--fade:${t?8:44}px;--end:${cut}px"/>
 </svg></svg>`
}
function armSlot(c){
 const w=gear(c)
 return `<button class="armSlot" onclick="fittingRoom('${c.id}')">${w?armArt(w):navigationEmblem('battle')}<span>Экипировка${w?'<small>'+w.name+' · '+kitCopy(kitLoad(c.id)[0]).stars+'★</small>':''}</span> ›</button>`
}
function canRaise(w){return kitCopies(w).some(x=>kitCanRaise(w,x))}
function afterArm(id){
 saveState();renderActiveView()
 if(id&&byId('cardModal').classList.contains('open'))openCardModal(id)
}
function craftArm(id){
 const w=armBy(id),a=bag(w),n=needW[w.rank]
 if(!n||a.shards<n)return
 a.shards-=n;grantArm(w);afterArm();armDetail(id);haptic('success')
}
function armDetail(id,cid=''){
 const m=armBy(id)
 const current=cid&&kitLoad(cid)[0]
 kitDetail(current&&kitModel(current)===m?current:kitKey(m),cid||kitHero()?.id)
}
function offers(){
 const day=utcDay()
 return [0,5,10,15].map((k,i)=>({w:arsenal[k+(day+i)%5],price:[1000,1500,4000,7500][i],count:[0,10,10,5][i]}))
}
function buyArm(id){
 const o=offers().find(o=>o.w.id===id)
 if(!o||state.coins<o.price||bag(o.w).bought===utcDay())return
 state.coins-=o.price;bag(o.w).bought=utcDay();grantArm(o.w,o.count);afterArm()
}
function armShop(){
 if(box35.open)box35.close()
 if(byId('cardModal').classList.contains('open'))hideModal('cardModal')
 shopSection='weapons'
 state.battleTab='shop'
 battlePositions.set('shop',0)
 switchTab('battle')
}
function armOffers(){
 return '<p class="stockTime">Обновление в 00:00 UTC</p>'+offers().map(({w,price,count})=>{
 const sold=bag(w).bought===utcDay()
 return `<article class="stockRow">${armArt(w,'stockArt')}<div>${w.name}<small>${gradeW[w.rank]} · ${count?count+' осколков':'Оружие'}</small></div>
 <button class="bt-buy" onclick="buyArm('${w.id}')" ${sold||price>state.coins?'disabled':''}>${sold?'Куплено':'<small>Купить</small><span>'+ico('coin',15)+formatNum(price)+'</span>'}</button></article>`
 }).join('')
}
function jewel(id){
 const el=ELEMENTS[id]
 return `<span class="facetGem" title="${el?.name||'Все стихии'}" style="--shineGem:${el?.color||'#ffd982'}">${el?cardGem(el):'<svg viewBox="0 0 32 32" role="img" aria-label="Все стихии"><path fill="#fff5c3" d="M16 0L20 12 32 16 20 20 16 32 12 20 0 16 12 12Z"/><path fill="#e1a553" d="M16 0V16L12 12M32 16H16L20 12M16 32V16L20 20M0 16H16L12 20"/></svg>'}</span>`
}
function relicInfo(w){
 return `<span class="relicInfo"><b>${gradeW[w.rank]}</b>${jewel(w.element)}<span>${'★'.repeat(bag(w).stars)}</span></span>`
}
function showRelic(w){
 const a=bag(w),c=heroBy(kitCopies(w).find(x=>x.equippedBy)?.equippedBy)
 return `<button class="ownedRelic" data-weapon="${w.id}" onclick="armDetail('${w.id}')">${armArt(w,'showArt')}
 <span class="showCopy"><strong>${w.name}</strong>${relicInfo(w)}
 <span class="wearer">${c?renderCharacterArt(c)+c.name:'Не надето'}<span>${canRaise(w)?'↑ ':''}›</span></span></span></button>`
}
let armRank='',armEl='',armState='all',selectedArm=''
const armTabs={all:'Все',worn:'Надето',free:'Свободно',raise:'К улучшению'}
function weaponEntry(w){
 const a=bag(w),n=needW[w.rank]
 const status=a.owned?'★'.repeat(a.stars):n?(a.shards>=n?'Собрать':a.shards+'/'+n):'Детали'
 const selection=a.owned?`data-arm="${w.id}" aria-pressed="${selectedArm===w.id}"`:''
 return `<button class="relicCard ore${w.rank}" ${selection} aria-label="${w.name}, ${gradeW[w.rank]}, ${status}" onclick="${a.owned?'selectArm':'armDetail'}('${w.id}')">
 <b>${gradeW[w.rank]}</b>${jewel(w.element)}${armArt(w,'relicArt')}
 <small>${status}</small></button>`
}
function selectArm(id){
 const w=armBy(id)
 if(!w||!bag(w).owned)return
 selectedArm=id
 byId('showcase').innerHTML=showRelic(w)
 for(const tile of byId('armory').querySelectorAll('[data-arm]')){
  tile.setAttribute('aria-pressed',String(tile.dataset.arm===id))
 }
}
function renderArsenal(reset=false){
 const panel=byId('armory'),scroll=reset?0:panel.scrollTop
 byId('view-weapons').querySelector('.book').innerHTML=document.querySelector('#view-inventory .book').innerHTML
 const opts=(rows,v)=>rows.map(([k,n])=>`<option value="${k}" ${v==k?'selected':''}>${n}</option>`).join('')
 const list=arsenal.filter(w=>(!armRank||w.rank==armRank)&&(!armEl||w.element===armEl)).reverse()
 const owned=list.filter(w=>{
  const a=bag(w)
  return a.owned&&(armState==='all'||(armState==='worn'&&kitCopies(w).some(x=>x.equippedBy))||(armState==='free'&&kitCopies(w).some(x=>!x.equippedBy))||(armState==='raise'&&canRaise(w)))
 })
 const locked=armState==='all'?list.filter(w=>!bag(w).owned):[]
 const current=owned.find(w=>w.id===selectedArm)||owned[0]
 selectedArm=current?.id||''
 byId('armory').innerHTML=`<button class="gearEntry" onclick="openEquipment()">${navigationEmblem('battle')} Экипировка <span>›</span></button>
 <div class="relicTools"><strong>${arsenal.filter(w=>bag(w).owned).length}/${arsenal.length}</strong>
 <select aria-label="Ранг" onchange="armRank=this.value;renderArsenal(true)">${opts(gradeW.map((n,i)=>[i||'',n||'Ранг']),armRank)}</select>
 <select aria-label="Стихия" onchange="armEl=this.value;renderArsenal(true)">${opts([['','Стихия'],...Object.entries(ELEMENTS).map(([k,e])=>[k,e.name]),['all','Все стихии']],armEl)}</select>
 </div>
 <div class="armFocus">
 <div id="showcase" aria-live="polite">${current?showRelic(current):''}</div>
 <div class="armTabs">${Object.entries(armTabs).map(([key,title])=>`<button aria-pressed="${armState===key}" onclick="armState='${key}';renderArsenal(true)">${title}</button>`).join('')}</div>
 </div>
 ${owned.length?`<div class="relicGrid">${owned.map(weaponEntry).join('')}</div>`:'<p class="stockTime">Нет подходящего оружия</p>'}
 ${locked.length?`<h3 class="goldRule">Не получено</h3><div class="relicGrid">${locked.map(weaponEntry).join('')}</div>`:''}`
 panel.scrollTop=scroll
}
journeys.arms=['Оружие']
for(const [k,n] of [1,3,5,10,15,20,1,3,5,1,3,5].entries()){
 const desc=k<6?'Собери оружие':k<9?'Надень оружие':'Улучши до 5★'
 ACHIEVEMENTS.push({id:'arm_'+k,type:'arms',title:['Первый клинок','Три реликвии','Кузница','Арсенал','Знаток стали','Оружейник','К бою','Снаряжение','Гвардия','Искра','Позолота','Мастер ковки'][k],desc,target:n,coins:n*200,read:()=>arsenal.filter(w=>k<6?bag(w).owned:k<9?kitCopies(w).some(x=>x.equippedBy):kitCopies(w).some(x=>x.stars===5)).length})
}
function arenaRating(){
 return Math.round(guildBuff('arena')*getTopSquad().reduce((sum,c)=>{
  const b=baseCardPower(c),t=kitStats(c,b)
  return sum+Math.round(t.power*(1+t.crit*.45+Math.min(.6,t.def/(t.def+.15*b))*.5+t.e*.04))
 },0))
}
function awardStandings(week){
 for(const [key,value,id] of [['tower',state.tower.maxFloor,'w4_eclipse'],['season',state.arena.trophies,'w4_valkyrie']]){
  const place=HOF_RIVALS.filter(x=>x[key]>=value).length+1
  if(place<=3)mailReward('ladder-'+key+week,0,place===1?0:35,null,id,place===1)
 }
}
// Full lobby art. Each entry is [width in % of the stage, eye line in % of the original].
// Anchor eyes at (69%,36%) regardless of the phone's aspect ratio.
const fittingFocus=[
 [104,29],[88,36],[108,21],[96,26],[102,23],[110,27],
 [100,28],[88,35],[110,24],[106,25],[100,24],[99,34],
 [95,15],[138,28],[90,40],[94,34],[95,25],[100,25],
 [100,21],[100,32],[99,25],[105,20],[102,24],[92,35],
 [97,25],[102,28],[97,26]
]
function openEquipment(){
 const current=armBy(selectedArm)
 const wearer=current&&heroBy(kitCopies(current).find(x=>x.equippedBy)?.equippedBy)
 const c=wearer||favorite()||CARDS_DB.find(card=>state.owned[card.id])
 if(c)fittingRoom(c.id)
 else showToast('Сначала получи карту из пака')
}

;
// The local simulator keeps player limits separate from membership.
const houses=['Лунная стража','Семь ветров','Роза сумерек','Песнь льда','Пепельный двор','Вестники зари','Крылья Орвелуна','Белый лотос','Дом грозы','Хрустальный лес','Тихая гавань','Орден огня','Звёздный дозор']
const raidNames=['Астарот','Игнисар','Левиафан','Элдрагор','Серафион'],raidEls=['dark','fire','water','nature','light']
const weekOf=d=>Math.floor((d+3)/7),guildXP=l=>1000+1000*l+200*l*l
const guild=()=>state.order?.home,order=()=>state.order??=newOrder()
const seedRoll=(x,y)=>Math.abs(Math.sin(x*918.3+y*45.78)*43546.84)%1
function newOrder(day=utcDay()){
 return {day,mail:[],attempts:0,home:null,until:0,tasks:{},badges:{},seed:Math.floor(Math.random()*99999),past:[],history:[]}
}
function mailReward(id,coins,shards,pack=null,weapon='w4_astral',whole=false){
 const s=order()
 if(!s.past.includes(id)){s.past.push(id);s.mail.push({id,coins,shards,pack,weapon,whole,day:s.day})}
}
function collectMail(){
 GuildService.tick()
 for(const m of order().mail){
  state.coins+=m.coins
  if(m.pack)state.packInventory[m.pack]=(state.packInventory[m.pack]||0)+1
  if(m.whole||m.shards)grantArm(armBy(m.weapon),m.whole?0:m.shards)
 }
 order().mail=[];saveState();renderTopbarAndIdle();guildUI()
}
function chron(text){
 const s=order();s.history.unshift(new Date(s.day*86400000).toISOString().slice(5,10)+' · '+text);s.history.length=Math.min(100,s.history.length)
}
function recruit(id,role=0,age=0){
 const seed=order().seed+id,f=seedRoll(seed,7),lvl=5+Math.floor(seedRoll(seed,2)*65)
 return {id,role,age:order().day-age,art:id%27,lvl,power:1500+lvl*lvl*38,rate:f<.15?.9:f<.5?.625:f<.85?.375:.1,last:order().day,life:0,score:0,week:0,days:0,today:0}
}
const memberName=m=>m.id?CARDS_DB[m.art].name:getMyDisplayName()
function makeHouse(i,name){
 const custom=i===0
 return {i,name:name||houses[i-1],crest:i%6,lvl:custom?1:i+1,xp:0,lang:'Русский',min:5,power:0,kind:0,motto:'',desc:'',notice:'',next:1,requests:[],members:[recruit(0,custom?3:0),...Array.from({length:custom?0:8+i*2},(_,j)=>recruit(j+1,j===0?3:0,10))],category:i>6?2:i>3?1:0}
}
function guildBuff(mode){
 return 1+(guild()?.lvl||0)*({arena:.0025,tower:.005,raid:.01}[mode]||0)
}
function giveXP(n){
 const g=guild()
 if(!g||g.lvl>=20)return
 g.xp+=n
 while(g.lvl<20&&g.xp>=guildXP(g.lvl)){
  g.xp-=guildXP(g.lvl);g.lvl++;chron('Уровень '+g.lvl)
 }
 if(g.lvl===20)g.xp=0
 order().badges.level=Math.max(order().badges.level||0,g.lvl)
}
const quests={packs:['Открыть паки',5,150,500],tower:['Бой в Башне',1,150,500],arena:['Бои Арены',3,200,700],donate:['Взнос',1,100,-1000],first:['Рейд I',1,50,0],second:['Рейд II',1,50,0]}
function mission(k,q=1){
 GuildService.tick()
 if(!guild()||!quests[k])return
 const [,goal,xp,coins]=quests[k],s=order(),v=s.tasks[k]||0
 if(v>=goal||state.coins+coins<0)return
 s.tasks[k]=Math.min(v+q,goal)
 if(s.tasks[k]===goal){
  const me=guild().members[0];me.score+=50;me.life+=50;giveXP(xp);state.coins+=coins
 }
 saveState()
}
function rankings(g,weekly=false,day=order().day){
 const key=weekly?'week':'today'
 const result=houses.map((name,i)=>({name,i:i+1,value:Array.from({length:weekly?(day+3)%7+1:1},(_,n)=>Math.round((8+i*2)*(120000+560000*seedRoll(i+order().seed,day-n)))).reduce((a,b)=>a+b,0)})).filter(m=>m.i!==g.i)
 result.push({name:g.name,i:g.i,value:g.members.reduce((v,m)=>v+m[key],0),mine:true})
 return result.sort((a,b)=>b.value-a.value||a.i-b.i)
}
function settleHouse(g,day,weekly){
 const rank=rankings(g,weekly,day).findIndex(m=>m.mine)+1,me=g.members[0]
 if(weekly?me.days<3:!me.today)return
 const group=rank===1?0:rank<=3?1:rank<=10?2:3
 const {coins,shards,pack}=guildPrize(group,weekly)
 if(!weekly)mailReward('day'+day,coins,shards)
 else{
  const mine=g.members.filter(m=>m.week>me.week||m.week===me.week&&m.id<me.id).length+1
  const p=mine===1?0:mine<=3?1:mine<=10?2:3
  mailReward('week'+weekOf(day),coins,shards,pack)
  mailReward('personal'+weekOf(day),0,(rank<=3?[0,50,10,5]:[25,15,5,3])[p],null,'w4_astral',rank<=3&&!p)
  if(rank===1)order().badges.champion=1
 }
 chron((weekly?'Неделя':'День')+' · место '+rank)
}
function simulate(g,day){
 let xp=0
 for(const m of g.members.slice(1)){
  if(seedRoll(order().seed+m.id,day)>=m.rate)continue
  m.last=day;m.life+=250;m.score+=250;m.power+=15;m.days++;xp+=580
  m.today=Math.round(m.power*(4+seedRoll(day,m.id)*8));m.week+=m.today
 }
 giveXP(Math.min(7000,xp))
 if(g.kind!==2&&g.members.length>=7&&g.members.length+g.requests.length<30&&g.requests.length<5){
  const applicant=recruit(++g.next)
  if(applicant.power>=g.power&&applicant.lvl>=g.min){
   if(g.members[0].role<2&&g.kind===0){g.members.push(applicant);order().badges.size=Math.max(order().badges.size||0,g.members.length)}
   else g.requests.push(applicant)
  }
 }
}
const GuildService={
 tick(){
  const s=order()
  if(!s||!Number.isInteger(s.day))return
  const now=utcDay()
  if(s.day>=now)return
  for(;s.day<now;s.day++){
   const d=s.day,g=guild(),weekly=weekOf(d)!==weekOf(d+1)
   if(weekly&&!g)delete s.tier
   if(weekly&&now-d<=7)awardStandings(weekOf(d))
   if(g){
    simulate(g,d)
    if(now-d<=30)settleHouse(g,d,false)
    if(weekly){
     if(now-d<=30)settleHouse(g,d,true)
     const top=g.members.filter(m=>m.role<2&&m.days>=4&&d-m.age>=6).sort((a,b)=>b.score-a.score||b.days-a.days||a.age-b.age).slice(0,6)
     for(const m of g.members){if(m.role<2)m.role=+top.includes(m);m.score=m.week=m.days=0}
     g.category=s.tier=raidTier()
    }
    for(const m of g.members)m.today=0
   }
   s.attempts=0;s.tasks={}
  }
  s.mail=s.mail.filter(m=>now-m.day<=30);s.past=s.past.slice(-150);saveState()
 },
 enter(i,name){
  this.tick()
  const s=order()
  if(guild()||s.until>Date.now()||state.level<(i?5:10)||!i&&(state.coins<50000||!name||name.length<3||name.length>20))return
  if(!i){state.coins-=50000;s.badges.founded=1}
  s.home=makeHouse(i,name);s.home.next=s.home.members.length-1
  s.tier??=raidTier();s.home.category=s.tier;chron('Вступление · '+s.home.name);guildSave()
 },
 async leave(disband=false,kicked=false){
  this.tick()
  const g=guild(),s=order()
  if(!g||disband!==(g.members[0].role===3))return
  if(disband){
   if(!await gameQuestionBox('Расформировать гильдию?')||await gameQuestionBox('Введи название для подтверждения','input')!==g.name||!await gameQuestionBox('Удалить гильдию окончательно?'))return
  }else if(!kicked&&!await gameQuestionBox('Покинуть гильдию? Следующее вступление через 24 часа.'))return
  // Lock earned standings to the departing membership. The week has only one reward ID.
  settleHouse(g,s.day,false);settleHouse(g,s.day,true)
  chron('Выход · '+g.name);s.home=null;s.until=Date.now()+(kicked?1:24)*3600000;guildSave()
 }
}
function raidTier(){
 return Math.max(0,...getTopSquad().map(c=>{const i=RANK_KEYS.indexOf(c.rank);return i>=7?2:i>=4?1:0}))
}
function guildSave(tab){
 const s=order(),g=guild()
 if(g){s.badges.size=Math.max(s.badges.size||0,g.members.length);s.badges.level=Math.max(s.badges.level||0,g.lvl)}
 saveState();renderTopbarAndIdle();if(state.activeTab==='home')renderLobby();guildUI(tab)
}
const gGoals=[['Рождение Ордена','founded',1],['Первые союзники','size',10],['Единое знамя','size',30],['Возвышение','level',5],['Золотой век','level',10],['Астральное величие','level',15],['Вечное наследие','level',20],['Охотники на титанов','fights',100],['Покорители стихий','bosses',5],['Небесные чемпионы','champion',1]]
journeys.guild=['Гильдия']
gGoals.forEach(([title,k,target],i)=>ACHIEVEMENTS.push({id:'guild'+i,title,type:'guild',desc:({size:'Участники гильдии',level:'Уровень гильдии',fights:'Бои в рейде',bosses:'Разные боссы',champion:'Первое место недели',founded:'Основать гильдию'})[k],target,coins:500+100*i,read:()=>order()?.badges[k]||0}))
let raidGroup=[],raidTimer,raidSpeed=1
const phaseHP=2500000
function raidRun(){
 GuildService.tick()
 if(raidDay!==undefined&&order().day!==raidDay)return raidPick()
 const s=order(),g=guild()
 if(!g||s.attempts>=2||new Set(raidGroup).size!==3||raidGroup.length!==3||raidGroup.some(id=>!state.owned[id]||!heroBy(id)))return
 const type=s.day%5,me=g.members[0],tier=g.category
 const boss={hp:1e15,maxHp:1e15,isBoss:true,element:raidEls[type],base:[180,8500,85000][tier]}
 const party=raidGroup.map(id=>({...armFighter(heroBy(id)),c:heroBy(id)}))
 const raidAura=()=>1+(Math.max(0,...party.filter(x=>x.hp===undefined||x.hp>0).map(x=>x.arm.id==='w4_astral'?x.arm.e:0)))*.10
 const initialAura=raidAura()
 party.forEach(t=>{t.power=Math.round(t.arm.power*guildBuff('raid')*initialAura);t.maxHp=t.hp=Math.round(t.power*4.4)})
 kitStart(party)
 let damage=0,steps=[]
 for(let r=1;r<=10&&party.some(t=>t.hp>0);r++){
  let critical=false
  let barrier=type===4&&r%3===0?boss.base:0
  for(const a of party.filter(t=>t.hp>0)){
   const raw=a.power*(raidAura()/initialAura)*.72*getElementMult(a.c.element,boss.element)*(r%3===0&&type===2?.8:1)*(type===3?.92:1)
   kitBegin(a,r)
   const crit=Math.random()<kitCrit(a,party,r)
   critical ||= crit
   boss.ward=barrier
   const hit=armedHit(a,boss,raw,crit,party,false,true)
   damage+=hit;barrier=boss.ward
  }
  if(type===3&&r%3===0)damage=Math.max(0,damage-Math.round(.2*boss.base))
  const weak=boss.weak||0
  for(const a of party.filter(t=>t.hp>0)){
   const def=a.arm.def
   if(!type&&r%3===0)a.arm.def*=.8
   boss.weak=weak
   const raw=[73,3500,35000][tier]*[1,1.1,1.2,1.3,1.4,1.65,1.9,2.15,2.4,2.65][r-1]*(type===1&&r>1?1.12:1)
   kitTake(a,armedHit(boss,a,raw,false,[boss]))
   a.arm.def=def
  }
  steps.push({damage,critical,hp:party.map(x=>Math.ceil(x.hp*100/x.maxHp))})
 }
 if(!me.today)me.days++
 const total=g.members.reduce((v,m)=>v+m.today,0)
 me.today+=damage;me.week+=damage
 if(Math.floor(total/phaseHP)!==Math.floor((total+damage)/phaseHP))chron('Рейд · фаза '+(1+Math.floor((total+damage)/phaseHP)))
 s.badges.fights=(s.badges.fights||0)+1;s.badges['b'+type]=1;s.badges.bosses=raidNames.filter((_,i)=>s.badges['b'+i]).length
 s.raidTeam=raidGroup.slice();s.attempts++;s.last={day:s.day,damage,type,steps}
 const forgeMarks=kitReward('raid')
 state.coins+=500;grantArm(armBy('w4_astral'),1)
 mission(s.attempts===1?'first':'second')
 saveState();renderTopbarAndIdle();renderLobby()
 function showRaidResult(){
  Steel.stop()
  clearTimeout(raidTimer)
  paintGuild()
  Steel.play('win')
  sheet('Итоги рейда',`<section class="spoils">${achievementMedal(17)}<small>${raidNames[type]} · ${steps.length} из 10 раундов</small>
   <h3>${formatNum(damage)} урона</h3><p>Фаза ${1+Math.floor(total/phaseHP)}${Math.floor(total/phaseHP)===Math.floor((total+damage)/phaseHP)?'':' → '+(1+Math.floor((total+damage)/phaseHP))}</p>
   <div><span>${stat('coin','+500')}</span><span>${achievementMedal(47)} +1 осколок Клинка</span></div><p>+${forgeMarks} знаков кузницы</p><p>Осталось атак · ${2-s.attempts}</p>
   ${act('К рейду',"guildUI('raid')",true,true)}</section>`)
 }
 let frame=0
 paintGuild()
 sheet(raidNames[type],`<section class="encounter" style="--flare:${ELEMENTS[raidEls[type]].color}">
  <div class="raidCanvas">${raidArt(type)}<span id="raidRound"></span><div id="raidBlow"></div><div class="elementWave" id="counterWave"></div><div id="bossVitals"></div></div>
  <div class="totalHit">Урон отряда <b id="raidSum"></b></div>
  <div class="raidSquad">${party.map((a,j)=>`<div id="fighter${j}">${renderFramedCard(a.c,{})}<progress aria-label="Здоровье · ${a.c.name}" id="fighterHp${j}" max="100" value="100"></progress><small id="fighterPct${j}">100%</small></div>`).join('')}</div>
  <div class="raidControls"><button id="raidRate" aria-label="Скорость боя">×${raidSpeed}</button><button id="skipRaid">Пропустить　»</button></div>
 </section>`)
 byId('skipRaid').onclick=showRaidResult
 byId('raidRate').onclick=()=>{raidSpeed=3-raidSpeed;byId('raidRate').textContent='×'+raidSpeed}
 function replay(){
  clearTimeout(raidTimer)
  const row=steps[frame],previous=steps[frame-1]
  if(!row){showRaidResult();return}
  frame++
  const scale=1/raidSpeed
  Steel.play('swing',0,1.35)
  Steel.play(row.critical?'crit':'hit',.08)
  Steel.play(type===4&&frame%3===0?'block':'boss',.43*scale,[.79,1.12,.91,.85,1.23][type])
  byId('raidRound').textContent='Раунд '+frame+' / 10'
  byId('bossVitals').innerHTML=raidGauge(total+row.damage)
  byId('raidSum').textContent=formatNum(row.damage)
  byId('raidBlow').innerHTML=`<b style="animation-duration:${scale*.89}s">${row.critical?'✦ ':''}−${formatNum(row.damage-(previous?.damage||0))}</b>`
  const motion=!state.settings.calm&&!state.settings.light&&typeof matchMedia!=='undefined'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  if(motion){
   const wave=byId('counterWave')
   wave.animate?.([{opacity:0,transform:'scale(.25)'},{opacity:.85,offset:.42},{opacity:0,transform:'scale(1.3) translateY(28%)'}],{duration:420*scale,delay:410*scale})
  }
  if(motion)box35.querySelector('.raidArt')?.animate?.([{filter:'brightness(1.55)'},{transform:'scale(1.045) translateY(-1%)'},{transform:'none'}],{duration:480*scale,delay:80})
  party.forEach((a,i)=>{
   const fighter=byId('fighter'+i)
   if(motion&&(!previous||previous.hp[i]))fighter.animate?.([{transform:'none'},{transform:'translateY(-7%)',filter:'brightness(1.23)'},{transform:'none'}],{duration:260*scale,delay:48*i*scale})
   byId('fighterHp'+i).value=row.hp[i]
   byId('fighterPct'+i).textContent=row.hp[i]+'%'
   fighter.classList.toggle('fallen',row.hp[i]===0)
  })
  raidTimer=setTimeout(replay,1000*scale)
 }
 replay()
}

box35.addEventListener('close',()=>{clearTimeout(raidTimer);Steel.stop()})
function raidFocus(i){
 const [x,y,overview,strip]=[[50,12,8,14],[52,17,14,20],[55,14,10,14],[50,15,12,17],[53,20,19,24]][i]
 return `--bx:${x}%;--by:${y}%;--overview:${overview}%;--strip:${strip}%`
}
function raidArt(i){return `<div class="raidArt" style="${raidFocus(i)};background-image:url(art/raid/${i}.webp?v=38)"></div>`}
let raidSlot=0,raidSort='power',raidDay
function raidPick(){
 GuildService.tick()
 const s=order()
 if(!guild()||s.attempts>=2)return guildUI('raid')
 raidDay=s.day
 raidSort='power'
 raidGroup=[...new Set((s.raidTeam||[]).filter(id=>state.owned[id]&&heroBy(id)))].slice(0,3)
 if(raidGroup.length<3)raidGroup=raidCandidates('best').slice(0,3).map(c=>c.id)
 raidSlot=raidGroup.length%3
 sheet('Подготовка к рейду','<section id="muster"></section>')
 renderMuster(true)
}
function raidCandidates(sort){
 const mult=c=>getElementMult(c.element,raidEls[raidDay%5])
 const power=powerLookup()
 const score=c=>power(c)*(sort==='best'?mult(c):1)
 return CARDS_DB.filter(c=>state.owned[c.id]).sort((a,b)=>
  (sort==='rank'?RANK_KEYS.indexOf(b.rank)-RANK_KEYS.indexOf(a.rank):sort==='element'?mult(b)-mult(a):0)||score(b)-score(a))
}
function changeRaid(action,value){
 if(action==='auto')raidGroup=raidCandidates('best').slice(0,3).map(c=>c.id)
 if(action==='slot')raidSlot=value
 if(action==='sort')raidSort=value
 if(action==='pick'){
  const pos=raidGroup.indexOf(value)
  if(pos>=0)raidSlot=pos
  else{
   raidGroup[raidSlot]=value
   raidSlot=(raidSlot+1)%3
  }
 }
 renderMuster(action==='sort')
}
function renderMuster(reset){
 const el=byId('muster'),offset=reset?0:byId('reserves').scrollTop
 const i=raidDay%5,boss=raidEls[i],g=guild()
 const weak=Object.values(ELEMENTS).filter(e=>e.beats===boss).map(e=>e.name).join(', ')
 const team=raidGroup.map(id=>armFighter(heroBy(id)).arm)
 const aura=(Math.max(0,...team.map(a=>a.id==='w4_astral'?a.e:0)))*.10
 const power=a=>Math.round(a.power*guildBuff('raid')*(1+aura))
 const total=team.reduce((v,a)=>v+power(a),0)
 const damage=g.members.reduce((v,m)=>v+m.today,0)
 el.innerHTML=`
 <div class="scout">${raidArt(i)}<strong>${raidNames[i]} · ${ELEMENTS[boss].name}</strong>
 ${raidGauge(damage)}<small>Уязвимость · ${weak} +25%</small></div>
 <div class="musterLine"><span>Сила <b>${formatNum(total)}</b></span><button onclick="kitPresets('raid')">Сборки</button><button onclick="changeRaid('auto')">Авто</button></div>
 <div class="raidSquad">${[0,1,2].map(j=>`<div class="${raidSlot===j?'aimed':''}">${team[j]?renderFramedCard(heroBy(raidGroup[j]),{onclick:"changeRaid('slot',"+j+")"}):'<button class="vacant" onclick="changeRaid(\'slot\','+j+')">+</button>'}</div>`).join('')}</div>
 <small>Гильдия +${g.lvl}%${aura?' · Аура +'+Math.round(aura*100)+'%':''} · Замена карты №${raidSlot+1}</small>
 <nav>${[['power','Сила'],['rank','Ранг'],['element','Стихия']].map(([key,title])=>`<button aria-pressed="${raidSort===key}" onclick="changeRaid('sort','${key}')">${title}</button>`).join('')}</nav>
 <div id="reserves">${raidCandidates(raidSort).map(c=>{
  const j=raidGroup.indexOf(c.id),mult=getElementMult(c.element,boss)
  return `<div class="${j>=0?'inTeam':''}">${renderFramedCard(c,{onclick:"changeRaid('pick','"+c.id+"')"})}${j>=0?'<i>✓ '+(j+1)+'</i>':''}<small>${formatCompact(power(armFighter(c).arm))}${mult>1?' <em>+25%</em>':''}</small></div>`
 }).join('')}</div>
 <footer>Атаки · ${2-order().attempts}/2${act('В бой','raidRun()',team.length===3,true)}</footer>`
 byId('reserves').scrollTop=offset
}
const heraldry=['crown','swords','heart','star','shield','trophy'],titlesG=['Неофит','Авангард','Хранитель','Архонт']
const orderSteps=['Основание','Возвышение','Величие','Астральный орден','Вечное наследие']
const orderSigns=['Корона','Мечи','Сердце','Звезда','Щит','Кубок']
function crest(i,l){
 const step=Math.min(4,Math.floor(l/5))
 return `<span class="orderSeal grade${step}" role="img" aria-label="${orderSigns[i]} · ${orderSteps[step]}"><img src="art/order/seal${step}.webp" alt="">${achievementMedal([7,14,46,39,15,17][i])}</span>`
}
function crestSteps(i){
 return `<div class="crestSteps">${[1,5,10,15,20].map(l=>`<div>${crest(i,l)}<small>Ур. ${l}</small></div>`).join('')}</div>`
}
function inspectCrest(){
 const g=guild()
 sheet('Герб гильдии',`<div class="regent">${crest(g.crest,g.lvl)}<h3>${orderSigns[g.crest]} · ${orderSteps[Math.floor(g.lvl/5)]}</h3>
 ${crestSteps(g.crest)}<p>${g.lvl===20?'Достигнута высшая ступень':'Следующая ступень с уровня '+(Math.floor(g.lvl/5)+1)*5}</p>
 ${g.members[0].role===3?act('Сменить герб','guildForm()',true,true):'<small>Выбор герба доступен Архонту</small>'}</div>`)
}
function boons(g){
 return `<div class="boons">${['Арена','Башня','Рейд'].map((name,j)=>{
  const factor=[.25,.5,1][j]
  return `<div>${achievementMedal([14,21,8][j])}${name}<b>+${g.lvl*factor}%</b>${g.lvl<20?`<small>Далее +${(g.lvl+1)*factor}%</small>`:''}</div>`
 }).join('')}</div>`
}
function questGo(k){
 if(k==='packs')navTo('packs')
 else if(k==='tower'||k==='arena'){state.battleTab=k;navTo('battle')}
 else guildUI('raid')
}
function growth(g,s,me){
 const limit=g.lvl===20?0:guildXP(g.lvl)
 return `<section class="growth"><div class="growthTop"><button onclick="inspectCrest()">${crest(g.crest,g.lvl)}</button>
 <div><h2>Уровень ${g.lvl}</h2><progress aria-label="Опыт гильдии" max="${limit||1}" value="${limit?g.xp:1}"></progress>
 ${limit?formatNum(g.xp)+' / '+formatNum(limit)+' XP':'Высший уровень'}</div></div>
 ${boons(g)}
 <div class="contrib"><span>Мой вклад за неделю</span><strong>${me.score} / 2 100</strong></div>
 <progress aria-label="Вклад за неделю" max="2100" value="${me.score}"></progress>
 <small>За всё время · ${formatNum(me.life)}</small></section>
 <div class="ordersTitle">Задания дня</div><small>За каждое задание +50 вклада · награды начисляются сразу</small>
 <div class="orders">${Object.entries(quests).map(([k,[label,goal,xp,coins]],idx)=>{
  const n=s.tasks[k]||0,done=n>=goal,pay=k==='donate',locked=k==='second'&&!s.tasks.first
  return `<article class="${done?'claimed':''}">${achievementMedal([1,21,14,12,8,18][idx])}
   <div><strong>${['Открыть паки','Бой в Башне','Бои на Арене','Взнос в казну','Первая атака','Вторая атака'][idx]}</strong>
   <div class="tally"><progress max="${goal}" value="${n}"></progress>${n}/${goal}</div>
   <small>+${xp} XP ${pay?'':stat('coin','+'+formatNum(coins||500))}</small></div>
   ${done?'<span class="completeOrder">✓<small>Готово</small></span>':pay?act(state.coins<1000?'Нужно 1 000':'Внести 1 000',"mission('donate');guildSave('quests')",state.coins>=1000,true):act(locked?'После первой':'Перейти ›',`questGo('${k}')`,!locked)}
   </article>`
 }).join('')}</div>`
}

// Guild navigation is transient. Earnings, attempts and roster belong to GuildService.
let guildPage='home',guildPeriod=false,memberSort='score',guildRewards=false
const guildTitles={home:'Гильдия',members:'Состав',manage:'Совет',quests:'Развитие',raid:'Рейд гильдии',top:'Топ гильдий',personal:'Личный топ и награда'}
function hallBack(){
 if(guildPage==='home')switchTab('home')
 else guildUI(['top','personal'].includes(guildPage)?'raid':'home')
}
function hallLink(page,label){return `<button onclick="guildUI('${page}')">${label}</button>`}
function guildUI(tab='home',option){
 clearTimeout(raidTimer)
 if(box35.open)box35.close()
 GuildService.tick()
 const g=guild(),s=order()
 guildPage=g&&Object.hasOwn(guildTitles,tab)?tab:'home'
 if(typeof option==='boolean')guildPeriod=option
 if(typeof option==='string')memberSort=option
 if(tab!=='top'||option!==undefined)guildRewards=false
 if(state.activeTab!=='guild'){switchTab('guild');return}
 paintGuild()
}
function guildDoor(){
 const s=order(),wait=Math.ceil((s.until-Date.now())/60000)
 if(state.level<5||wait>0)return `<div class="gateHall"><img src="art/raid/5.webp" alt=""><h2>${state.level<5?'Доступно с 5-го уровня':'Вступление через '+wait+' мин.'}</h2><p>Твой уровень · ${state.level}</p>${act('На главную',"switchTab('home')")}</div>`
 return `<p>Найди союзников для совместных рейдов</p>
 <input type="search" aria-label="Поиск гильдии" placeholder="Поиск по названию" oninput="filterHouses(this.value)">
 ${act('Создать · 50 000 монет','guildForm()',state.level>=10&&state.coins>=50000,true)}
 <small>Создание с уровня 10 · доступно ${formatNum(state.coins)} монет</small>
 <p hidden id="noHouses">По этому запросу гильдий нет</p>
 ${houses.slice(0,10).map((name,k)=>`<div class="houseEntry" data-house="${name}">${crest((k+1)%6,k+2)}<div><strong>${name}</strong><small>Ур. ${k+2} · ${11+2*k}/30 · +${k+2}%</small><small>Открытая · рейд</small></div>${act('Вступить',`GuildService.enter(${k+1})`)}</div>`).join('')}`
}
function filterHouses(q){
 let count=0
 for(const el of document.querySelectorAll('[data-house]')){
  el.hidden=!el.dataset.house.toLowerCase().includes(q.trim().toLowerCase())
  if(!el.hidden)count++
 }
 byId('noHouses').hidden=!!count
}
function raidGauge(dmg,compact=false){
 const hp=phaseHP-dmg%phaseHP
 return `<progress aria-label="Здоровье босса" max="${phaseHP}" value="${hp}"></progress><small>HP ${formatNum(hp)} / ${formatNum(phaseHP)}${compact?'':' · Фаза '+(1+Math.floor(dmg/phaseHP))}</small>`
}
function hallRow(row,k,personal=false,home=false){
 const m=row.m
 const portrait=m?(m.id?renderCharacterArt(CARDS_DB[m.art]):accountPortrait()):crest(row.mine?guild().crest:row.i%6,row.mine?guild().lvl:row.i+1)
 const note=m?titlesG[m.role]:row.mine?'Твоя гильдия':''
 return `<div class="hallRow ${home&&!row.value?"void":""} ${row.mine?'ourRow leagueMine':''}"><b class="placeNum">${home&&!row.value?'–':k+1}</b>${portrait}<div><strong>${safeText(row.name)}</strong>${note?'<small>'+note+'</small>':''}</div><b>${home?ico('swords',14):''}${formatNum(row.value)}${personal?'<small>урон</small>':''}</b>${personal?armArt(armBy('w4_astral')):''}</div>`
}
function hallMembers(g,key){
 return [...g.members].sort((a,b)=>b[key]-a[key]||a.id-b.id).map(m=>({m,name:memberName(m),mine:!m.id,value:m[key]}))
}
function guildHome(g,i,damage){
 const top=hallMembers(g,'today').slice(0,3)
 return `<div class="guildSky"><button class="winged" onclick="inspectCrest()" aria-label="Посмотреть развитие герба">${crest(g.crest,g.lvl)}</button>
 <h2>${safeText(g.name)}</h2><span>◇　Ур. ${g.lvl} · ${g.members.length}/30　◇</span></div>
 <details class="blessings"><summary class="buffBand">${achievementMedal(4)} +${g.lvl}% к урону в рейде　⌄</summary>${boons(g)}</details>
 <div class="raidInvite" style="${raidFocus(i)};--boss:url(${new URL(".",document.baseURI).href}art/raid/${i}.webp?v=38)"><strong>${raidNames[i]}</strong>
 <small>Фаза ${1+Math.floor(damage/phaseHP)} · ${2-order().attempts}/2 атак</small>
 ${raidGauge(damage,true)}<time id="guildClock"></time>
 ${act('Рейд гильдии',"guildUI('raid')",true,true)}</div>
 <div class="hallPanel guildLeaders"><header><button onclick="guildUI('personal',false)">Топ участников ›</button>${hallLink('members','Состав ›')}</header>
 <div class="dayLabel">${damage?'Урон за сегодня':'Сегодня ещё не было атак'}</div>
 ${top.map((r,k)=>hallRow(r,k,false,true)).join('')}
 ${g.members.length===1?hallLink('manage','Пригласить союзников'):''}</div>
 <div class="hallActions">${hallLink('quests','Развитие')+hallLink('manage','Совет'+(g.notice?' •':''))}</div>`
}

function raidPage(g,i,damage){
 const s=order(),canFight=s.attempts<2&&getUniqueCount()>=3
 return `<div class="raidStage" style="${raidFocus(i)};--boss:url(${new URL(".",document.baseURI).href}art/raid/${i}.webp?v=38)">
 <small>◇ Мировой босс · смена в 00:00 UTC ◇</small>
 <div><h2>${raidNames[i]}</h2>${raidGauge(damage)}<small>${ELEMENTS[raidEls[i]].name} · ${['Ослабляет защиту','Поджигает','Снижает атаку','Регенерация','Барьер'][i]}</small></div></div>
 <div class="hallPanel raidScore"><time id="guildClock"></time>
 <p>Твой урон <b>${formatNum(g.members[0].today)}</b></p>
 <p>Урон гильдии <b>${formatNum(damage)} · №${rankings(g).findIndex(x=>x.mine)+1}</b></p>
 <p>Осталось попыток <b>${2-s.attempts} / 2</b></p>
 ${act(navigationEmblem('battle')+' Собрать отряд','raidPick()',canFight,true)}</div>
 <small>${canFight?'Бонус рейда +'+g.lvl+'%':s.attempts===2?'Попытки восстановятся в 00:00 UTC':'Нужны три карты'} · ${['Обычный','Героический','Астральный'][g.category]}</small>
 <div class="hallActions">${hallLink('top','Топ гильдий')+hallLink('personal','Личный топ')}</div>`
}
const guildRanges=['1','2–3','4–10','11+']
function guildPrize(k,week){
 return {coins:(week?[10000,6000,3000,1500]:[2000,1500,1000,500])[k],shards:(week?[20,15,10,5]:[3,2,1,0])[k],pack:week?['S','A','C',null][k]:null}
}
function guildBoard(list,place,week,me){
 const tier=place===1?0:place<=3?1:place<=10?2:3
 const ready=week?me.days>=3:me.today>0
 const banner=`<section class="leagueHead"><button onclick="byId('guildScroll').querySelector('.leagueMine')?.scrollIntoView({block:'center'})"><strong>Твоя гильдия · №${place} ↓</strong>${formatNum(list[place-1].value)} урона</button><div>До итогов<time id="${week?'weekClock':'guildClock'}"></time></div></section>
 <div class="hallActions">${['Рейтинг','Награды'].map((t,j)=>`<button aria-pressed="${guildRewards===!!j}" onclick="guildRewards=${!!j};paintGuild()">${t}</button>`).join('')}</div>`
 if(guildRewards)return banner+`<section class="guildPayouts"><header><span>Место</span><span>Монеты</span><span>Осколки</span><span>Пак</span></header>
 ${guildRanges.map((range,k)=>{
  const {coins,shards,pack}=guildPrize(k,week)
  return `<div class="${k===tier?'leagueMine':''}"><b>${range}</b><span>${ico('coin',17)} ${formatNum(coins)}</span><span>${shards?achievementMedal(47)+' '+shards:'—'}</span><span>${pack?renderPackVisual({id:pack})+' '+pack:'—'}</span></div>`
 }).join('')}</section>
 <div class="qualify"><strong>${ready?'✓ Условия выполнены':week?'Участвуй в рейде в 3 разных дня':'Нанеси урон боссу сегодня'}</strong>
 ${week?`<div>Дней участия <progress max="3" value="${Math.min(me.days,3)}"></progress> ${Math.min(me.days,3)}/3</div>`:''}
 <small>Награда за итоговое место придёт в почту ${week?'в понедельник':'завтра'} в 00:00 UTC при выполнении условий.</small></div>`
 return banner+`<div class="podium">${list.slice(0,3).map((r,k)=>`<article class="${r.mine?'leagueMine':''}">${crest(r.mine?guild().crest:r.i%6,r.mine?guild().lvl:r.i+1)}<b>№${k+1}</b><strong>${safeText(r.name)}</strong>${formatNum(r.value)}</article>`).join('')}</div>
 <div class="leagueBody">${list.slice(3).map((r,k)=>hallRow(r,k+3)).join('')}</div>`
}
function personalRules(){
 sheet('Недельная награда',`<p>Наноси урон в три разных дня недели. Итоги в понедельник в 00:00 UTC. Место определяется по недельному урону внутри гильдии.</p>
 ${guildRanges.map((r,k)=>`<div class="rune">Место ${r}<br>Гильдия в тройке · ${k?[0,50,10,5][k]+' оск.':'целый Клинок'}<br>Остальные · ${[25,15,5,3][k]} оск.</div>`).join('')}`)
}
function standingsPage(g,i,personal){
 const week=guildPeriod,me=g.members[0],w=armBy('w4_astral')
 const list=personal?hallMembers(g,week?'week':'today'):rankings(g,week)
 const place=list.findIndex(r=>r.mine)+1
 const period=`<div class="hallActions">${['День','Неделя'].map((t,j)=>`<button aria-pressed="${week===!!j}" onclick="guildUI(guildPage,${!!j})">${t}</button>`).join('')}</div>`
 if(!personal)return period+guildBoard(list,place,week,me)
 const hero=`<section class="prizeBlade">${armArt(w,'armLarge')}<div><h3>${w.name}</h3><small>IV · Любой персонаж</small>Сила +${w.power} · Крит +${w.crit}%<small>Первое место недели в гильдии из топ-3</small></div></section><small>${bag(w).shards} / 100 осколков · Активность ${me.days} / 3 дн.</small>`
 return period+hero+`<button class="myPlace" onclick="byId('hallRows').querySelector('.ourRow')?.scrollIntoView({block:'nearest'})">Твоё место · №${place} ↓</button><div id="hallRows">${list.map((r,k)=>hallRow(r,k,true)).join('')}</div>`+`<small>До итогов недели <time id="weekClock"></time></small>${order().mail.length?act('Забрать награды','mailView()',true,true):act('Условия награды','personalRules()',true,true)}`
}
function paintGuild(){
 const root=byId('view-guild'),g=guild(),s=order(),i=s.day%5
 if(!g)guildPage='home'
 const title=g?guildTitles[guildPage]:'Гильдии'
 let content=''
 if(!g)content=guildDoor()
 else{
  const me=g.members[0],damage=g.members.reduce((v,m)=>v+m.today,0)
  switch(guildPage){
   case 'raid':content=raidPage(g,i,damage);break
   case 'personal':case 'top':content=standingsPage(g,i,guildPage==='personal');break
   case 'members':content=membersUI(memberSort);break
   case 'manage':content=`<div class="hallPanel"><h2>${safeText(g.name)}</h2>${safeText(g.motto)}<p>${safeText(g.desc)} · ${safeText(g.lang)}</p><p>${safeText(g.notice)||'Объявлений пока нет'}</p></div>
    ${me.role>=2?act('Настройки','guildForm()')+recruitUI():''}
    <details><summary>Хроника</summary>${s.history.map(safeText).join('<br>')}</details>
    ${me.role===3?act('Расформировать','GuildService.leave(true)'):act('Выйти из гильдии','GuildService.leave()')}`;break
   case 'quests':content=growth(g,s,me);break
   default:content=guildHome(g,i,damage)
  }
 }
 root.innerHTML=`<header class="hallHead"><button onclick="hallBack()" aria-label="Назад">‹</button><h1>${title}</h1><button aria-label="Почта гильдии" onclick="mailView()">✉${s.mail.length?'<sup>'+s.mail.length+'</sup>':''}</button></header>
 <div id="guildScroll" data-page="${guildPage}">${content}
 ${g&&guildPage==='home'?'<small>'+(s.mail.length?'В почте есть награды · ':'')+(s.attempts<2?'Осталось атак: '+(2-s.attempts)+' · ':'')+(!s.tasks.donate?'Доступен взнос':'Взнос сделан')+'</small>':''}
 <small class="simLabel">Локальная симуляция · союзники и соперники — боты</small></div>`
 guildClockTick()
}
function guildClockTick(){
 const ms=86400000-Date.now()%86400000
 const time=new Date(ms).toISOString().slice(11,19)
 if(byId('guildClock'))byId('guildClock').textContent=time
 if(byId('weekClock'))byId('weekClock').textContent=(6-(utcDay()+3)%7)+' д. '+time
}
setInterval(()=>{
 if(document.hidden)return
 if(state.activeTab==='guild')guildClockTick()
 if(order().day<utcDay()){
  GuildService.tick()
  if(!isBusy){renderTopbarAndIdle();if(state.activeTab==='guild')paintGuild()}
 }
},1000)
function mailView(){
 const mail=order().mail
 sheet('Почта гильдии',mail.length?mail.map(m=>`<div class="rune">${m.id.startsWith('day')?'За день':m.id.startsWith('personal')?'Личный топ':m.id.startsWith('week')?'За неделю':'Награда'} · ${new Date(m.day*86400000).toISOString().slice(0,10)}<br>
 ${formatNum(m.coins)} мон. ${m.pack?' · Пак '+m.pack:''}${m.whole||m.shards?' · '+armBy(m.weapon).name+(m.whole?'':' ×'+m.shards+' оск.'):''}<br>Хранение · ещё ${Math.max(0,30-order().day+m.day)} д.</div>`).join('')+act('Получить всё','collectMail()',true,true):'<p>Новых наград пока нет</p>')
}

function membersUI(key){
 const g=guild(),me=g.members[0]
 return act(key==='score'?'Сортировка · по вкладу':'Сортировка · по урону',`guildUI('members','${key==='score'?'week':'score'}')`)+[...g.members].sort((a,b)=>b[key]-a[key]).map(m=>`<div class="rune"><div class="member35">${m.id?renderCharacterArt(CARDS_DB[m.art]):accountPortrait()}<strong>${safeText(memberName(m))}</strong> · ${titlesG[m.role]}</div>Ур. ${m.id?m.lvl:state.level} · Сила ${formatNum(m.id?m.power:getSquadPower())}<br>Вклад ${m.score} / ${m.life} · Урон ${formatNum(m.week)}<small> · ${m.id?order().day-m.last:0} д. назад</small>
 ${m.id&&me.role===3?act(m.role===2?'Снять звание':'Хранитель',`role35(${m.id},2)`,m.role===2||order().day-m.age>=7&&g.members.filter(x=>x.role===2).length<3)+act('Передать лидерство',`role35(${m.id},3)`):''}
 ${m.id&&(me.role===3||me.role===2&&!m.role)?act('Исключить',`role35(${m.id},0)`):''}</div>`).join('')
}
async function role35(id,role){
 const g=guild(),me=g.members[0],m=g.members.find(m=>m.id===id)
 if(!id||!m||me.role!==3&&!(me.role===2&&!role&&!m.role))return
 if(role===3){if(!await gameQuestionBox('Передать управление?'))return;me.role=0;m.role=3}
 else if(!role){if(!await gameQuestionBox('Исключить участника?'))return;g.members.splice(g.members.indexOf(m),1)}
 else if(m.role===2)m.role=0
 else if(order().day-m.age>=7&&g.members.filter(x=>x.role===2).length<3)m.role=2
 else return
 chron(memberName(m)+' · '+(role?titlesG[m.role]:'исключён'));guildSave('members')
}
function recruitUI(){
 const g=guild()
 return g.members.length<7?act('Пригласить союзника · '+(g.members.length-1)+'/6','accept35(-1)'):g.requests.map((m,i)=>act('Принять · '+memberName(m),`accept35(${i})`)).join('')||'<p>Новых заявок нет</p>'
}
function accept35(index){
 const g=guild()
 if(g.members[0].role<2||g.members.length>=30||index===-1&&g.members.length>=7)return
 const m=index===-1?recruit(++g.next):g.requests.splice(index,1)[0]
 if(!m)return
 m.age=order().day;g.members.push(m);chron('Вступление · '+memberName(m));guildSave('manage')
}
function guildForm(){
 const g=guild(),v=g||makeHouse(0,'')
 if(g&&v.members[0].role<2)return
 const field=(k,n,max)=>`<label>${n}<input name="${k}" maxlength="${max}" value="${safeText(v[k])}"></label>`
 const sel=(k,n,opts)=>`<label>${n}<select name="${k}">${opts.map((a,i)=>`<option value="${i}" ${v[k]===i?'selected':''}>${a}</option>`).join('')}</select></label>`
 sheet('Знамя ордена',`<form onsubmit="event.preventDefault();edit35(this)">${!g||v.members[0].role===3?field('name',g?'Название · смена 10 000 раз в 7 дней':'Название · 3–20 символов',20)+`<div class="housePreview">${crest(v.crest,v.lvl)}<strong>${safeText(v.name)}</strong></div><div class="crestList">${heraldry.map((h,i)=>`<label><input type="radio" name="crest" value="${i}" aria-label="${['Корона','Мечи','Сердце','Звезда','Щит','Кубок'][i]}" ${v.crest===i?'checked':''}>${crest(i,v.lvl)}<small>${orderSigns[i]}</small></label>`).join('')}</div><div id="evolution">${crestSteps(v.crest)}</div>`+field('motto','Девиз',60)+field('desc','Описание',200)+field('lang','Язык',20)+field('min','Уровень от',3)+field('power','Сила от',10)+sel('kind','Доступ',['Открытая','Заявки','Закрытая']):''}${field('notice','Объявление',300)}<p id="guildError"></p><button class="btn btn-primary">${g?'Сохранить':'Основать · 50 000'}</button></form>`)
 const form=box35.querySelector('form')
 form.oninput=()=>{
  const preview=form.querySelector('.housePreview')
  if(preview)byId('evolution').innerHTML=crestSteps(Number(form.elements.crest.value))
  if(preview)preview.innerHTML=crest(Number(form.elements.crest.value),v.lvl)+safeText(form.elements.name.value)
 }
}
async function edit35(form){
 const v=Object.fromEntries(new FormData(form)),day=order().day
 let g=guild()
 const err=t=>byId('guildError').textContent=t
 if(g&&g.members[0].role===2){g.notice=v.notice;guildSave();return}
 if(g&&g.members[0].role!==3)return
 v.name=v.name.trim()
 if(v.name.length<3||v.name.length>20||houses.includes(v.name)&&g?.name!==v.name)return err('Проверь название')
 for(const k of ['crest','kind','min','power'])v[k]=Number(v[k])
 if(!Number.isInteger(v.min)||v.min<5||v.min>100||!Number.isInteger(v.power)||v.power<0)return err('Проверь силу и уровень (5–100)')
 if(!g){GuildService.enter(0,v.name);g=guild();if(!g)return}
 else{
  if(g.crest!==v.crest&&g.changed===day)return err('Смена герба завтра')
  if(g.name!==v.name){
   if(day-g.renamed<7||state.coins<10000)return err('Смена недоступна')
   if(!await gameQuestionBox('Списать 10 000 монет за переименование?'))return
   state.coins-=10000;g.renamed=day
  }
  if(g.crest!==v.crest)g.changed=day
 }
 Object.assign(g,v);chron('Обновлено знамя · '+g.name);guildSave()
}
function restoreOrder(raw){
 const s=raw||newOrder()
 if(!Number.isSafeInteger(s.attempts)||s.attempts<0||s.attempts>2||s.last&&(!Number.isSafeInteger(s.last.damage)||!Number.isInteger(s.last.day))||!Number.isInteger(s.day)||s.day<utcDay()-3650||s.day>utcDay()+7||!Array.isArray(s.history)||!Array.isArray(s.mail)||!Array.isArray(s.past)||!s.tasks||!s.badges)throw Error('guild')
 for(const m of s.mail)if(!armBy(m.weapon)||m.pack&&!RANK_KEYS.includes(m.pack)||![m.coins,m.shards,m.day].every(Number.isSafeInteger))throw Error('mail')
 if(s.home){
  const g=s.home
  if(!Array.isArray(g.members)||!g.members.length||g.members.length>30||!Array.isArray(g.requests)||g.members[0].id!==0||!heraldry[g.crest])throw Error('members')
  for(const m of [...g.members,...g.requests])if(![m.id,m.role,m.age,m.art,m.lvl,m.power,m.last,m.score,m.life,m.week,m.today,m.days].every(Number.isSafeInteger)||!CARDS_DB[m.art])throw Error('member')
  for(const k of ['lvl','i','next','xp','min','power','kind','category','crest'])if(!Number.isSafeInteger(g[k]))throw Error('house')
 }
 for(const k of Object.keys(s.tasks))if(!Object.hasOwn(quests,k)||!Number.isInteger(s.tasks[k]))throw Error('task')
 for(const v of Object.values(s.badges))if(!Number.isInteger(v))throw Error('badge')
 return s
}

;
// Keep transient navigation out of saved game data.
let passportSource=null,leagueReturn=false,returning=false,tipPending=false
const tipKey=STORAGE_KEY+'_passport'
function rememberPage(){
 const tab=state.activeTab,root=byId('view-'+tab)
 const scroll=[root,...root.querySelectorAll('[id]')].filter(el=>el.scrollTop||el.scrollLeft)
 return {tab,focus:document.activeElement,y:window.scrollY,x:window.scrollX,
  offsets:scroll.map(el=>[el.id,el.scrollLeft,el.scrollTop])}
}
function restorePage(page){
 returning=true
 try{switchTab(page?.tab||'home')}finally{returning=false}
 if(!page)return
 requestAnimationFrame(()=>{
  if(state.activeTab!==page.tab)return
  for(const [id,x,y] of page.offsets)byId(id)?.scrollTo(x,y)
  window.scrollTo(page.x,page.y)
  if(page.focus?.isConnected)page.focus.focus({preventScroll:true})
 })
}
function trackRoute(tab){
 document.querySelector('#passportHint')?.remove?.()
 if(returning)return
 if(tab==='profile'&&state.activeTab!=='profile')passportSource=rememberPage()
 if(tab!=='profile'&&!leagueReturn)passportSource=null
}
function navTo(tab){
 if(isBusy)return
 leagueReturn=false
 passportSource=null
 if(tab==='guild')guildUI()
 else switchTab(tab)
}
function openPassport(){
 if(isBusy)return
 if(leagueReturn){leagueReturn=false;restorePage({tab:'profile',offsets:[],x:0,y:0});return}
 state.profileTab='main'
 switchTab('profile')
 byId('profileSubContent').scrollTop=0
}
function passportLeague(){
 if(isBusy)return
 leagueReturn=true
 state.battleTab='ranks'
 switchTab('battle')
}
function overlayTop(){
 return document.querySelector('#gameQuestion[open]')||document.querySelector('dialog[open]')||Array.from(document.querySelectorAll('.modal-backdrop.open')).pop()
}
function canReturn(){
 return state.activeTab==='guild'||state.activeTab==='profile'||leagueReturn||!!overlayTop()
}
function gameQuestionBox(message,kind='confirm'){
 const box=byId('gameQuestion')
 if(box.open)return Promise.resolve(null)
 const input=box.querySelector('input'),cancel=box.querySelector('[type=button]'),ok=box.querySelector('[type=submit]')
 const ask=kind==='input',notice=kind==='notice'
 byId('questionTitle').textContent=notice?'Уведомление':ask?'Название гильдии':'Подтверждение'
 byId('questionMessage').textContent=message
 input.hidden=!ask
 input.value=''
 cancel.hidden=notice
 ok.textContent=notice?'Понятно':'Подтвердить'
 box.returnValue=''
 return new Promise(resolve=>{
  box.onclose=()=>{
   box.onclose=null
   resolve(box.returnValue==='accept'?(ask?input.value:true):null)
  }
  box.showModal()
  const target=ask?input:notice?ok:cancel
  target.focus()
 })
}
function routeBack(){
 if(byId('gameQuestion').open){byId('gameQuestion').close();return}
 if(isBusy)return
 const layer=overlayTop()
 if(layer){
  if(layer.id==='battleModal')return
  if(layer.id==='soulBox'){backSoul();return}
  if(layer===box35&&box35.classList.contains("inGear")&&kgBack)kgBack();else if(layer.tagName==="DIALOG")layer.close()
  else hideModal(layer.id)
 }else if(leagueReturn){
  leagueReturn=false
  returning=true
  try{switchTab('profile')}finally{returning=false}
 }else if(state.activeTab==='profile'){
  if(state.profileTab!=='main')switchProfileTab('main')
  else{const page=passportSource;passportSource=null;restorePage(page)}
 }else if(state.activeTab==='guild')hallBack()
 syncRoutes()
}
// A single browser entry represents all layers. At the root, let Back exit.
let poppingRoute=false,telegramVisible=false
function syncRoutes(){
 const active=canReturn(),button=tg?.BackButton
 if(button&&telegramVisible!==active){
  try{
   if(active){button.onClick(routeBack);button.show()}
   else{button.offClick(routeBack);button.hide()}
   telegramVisible=active
  }catch{}
 }
 if(poppingRoute)return
 try{
  if(active&&!history.state?.orveluneDetail)history.pushState({orveluneDetail:true},'')
  else if(!active&&history.state?.orveluneDetail){poppingRoute=true;history.back()}
 }catch{poppingRoute=false}
}
function initRoutes(){
 try{
  tipPending=!!qaStorage.getItem(STORAGE_KEY)&&!qaStorage.getItem(tipKey)
  if(!tipPending)qaStorage.setItem(tipKey,'1')
 }catch{}
 window.addEventListener('popstate',()=>{
  if(poppingRoute)poppingRoute=false
  else if(canReturn()&&!history.state?.orveluneDetail)routeBack()
  syncRoutes()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&canReturn()){e.preventDefault();routeBack()}
 })
 if(typeof MutationObserver!=='undefined'){
  const observer=new MutationObserver(syncRoutes)
  document.querySelectorAll('.modal-backdrop,dialog').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['open','class']}))
 }
}
function passportTip(){
 if(!tipPending||state.activeTab!=='home'||isBusy||overlayTop())return
 tipPending=false
 const hint=document.createElement('button')
 hint.id='passportHint'
 hint.textContent='Профиль и награды теперь здесь'
 hint.onclick=()=>hint.remove()
 byId('view-home').appendChild(hint)
 setTimeout(()=>hint.remove(),5000)
 try{qaStorage.setItem(tipKey,'1')}catch{}
}

;
// Original stereo recordings rendered for ORVELUNE. Offsets in seconds.
const Steel=(()=>{
 const cues={swing:0,hit:3,crit:6,block:9,boss:12,ult:15,heal:18,win:19,lose:20}
 const tracks={},voices=new Set(),last={}
 let unlocked=false,epoch=0,music=null,bus=null,offset=0,started=0,duckTimer
 function load(name){
  const ctx=SoundFX.ctx
  if(!tracks[name])tracks[name]=fetch('audio/'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error('Missing audio')
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).catch(()=>{delete tracks[name];return null})
  return tracks[name]
 }
 function volume(duck=false){
  if(bus)bus.gain.setTargetAtTime((duck?.16:.34)*Math.min(1.5,Math.max(0,state.settings.musicVolume/60)),SoundFX.ctx.currentTime,.12)
 }
 function pause(){
  if(!music)return
  offset=(offset+SoundFX.ctx.currentTime-started)%72
  music.stop();music.disconnect();music=null
 }
 async function sync(){
  if(!unlocked||document.hidden||!state.settings.music){pause();return}
  if(music){volume();return}
  const ctx=SoundFX.ctx,buffer=await load('moon')
  if(!buffer||document.hidden||!state.settings.music||music)return
  if(!bus){bus=ctx.createGain();bus.connect(ctx.destination)}
  bus.gain.setValueAtTime(0,ctx.currentTime)
  music=ctx.createBufferSource()
  music.buffer=buffer;music.loop=true;music.loopEnd=Math.min(buffer.duration,72)
  music.connect(bus);started=ctx.currentTime;music.start(started,offset)
  volume()
 }
 function activate(){
  if(document.hidden||!(state.settings.music||state.settings.battleSounds))return
  try{
   SoundFX.init()
   if(!SoundFX.ctx)return
   unlocked=true
   if(state.settings.battleSounds&&!tracks.steel)load('steel')
   if(!music)sync().catch(()=>{})
  }catch{}
 }
 async function play(kind,delay=0,pitch=1){
  if(!state.settings.battleSounds||document.hidden)return
  try{
   activate()
   if(!unlocked)return
   const ctx=SoundFX.ctx,id=epoch,time=ctx.currentTime+delay,buffer=await load('steel')
   if(!buffer||id!==epoch||document.hidden||!state.settings.battleSounds||ctx.currentTime-time>.18)return
   const src=ctx.createBufferSource()
   src.buffer=buffer
   const variant=cues[kind]>=18?0:((last[kind]??0)+1+Math.floor(Math.random()*2))%3
   last[kind]=variant
   src.playbackRate.value=pitch*(.975+.05*Math.random())
   const gain=ctx.createGain()
   gain.gain.value=.64
   src.connect(gain);gain.connect(ctx.destination)
   voices.add(src)
   src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect()}
   src.start(Math.max(time,ctx.currentTime),cues[kind]+variant,.997)
   volume(true);clearTimeout(duckTimer);duckTimer=setTimeout(()=>volume(),1050)
  }catch{}
 }
 function stop(){
  epoch++
  for(const src of voices){try{src.stop()}catch{}}
  voices.clear();clearTimeout(duckTimer);volume()
 }
 for(const evt of ['pointerup','click','keydown'])document.addEventListener(evt,activate,{capture:true,passive:true})
 function hide(){stop();pause()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else if(unlocked)activate()})
 window.addEventListener('pagehide',hide)
 window.addEventListener('pageshow',()=>{if(unlocked)activate()})
 return {play,stop,sync,activate,volume}
})()

;
// Equipment catalogue. Atlas columns are sets, rows are armour slots.
const kitSlots=['Оружие','Шлем','Доспехи','Перчатки','Сапоги','Амулет']
const kitSets=[
 ['guard','Ночная стража',4,'Защита +5%','Защита +10%, щит 8% при 35% здоровья'],
 ['grove','Сердце природы',1,'Лечение 2% перед ходом','Лечение 4%, излишек идёт в щит до 4%'],
 ['rage','Гнев небес',1,'Критический множитель +0,08','Множитель +0,16, после двух обычных ударов шанс крита +15 п.п.'],
 ['blood','Кровавая луна',2,'Вампиризм 5%','Вампиризм 12%, лечение 6% за первое убийство или пятое попадание в рейде'],
 ['frost','Вечная мерзлота',2,'Следующий удар врага слабее на 5%','Ослабление 10%, при крите 15%'],
 ['barrier','Астральный барьер',2,'Щит 6% в начале боя','Щит 12% в начале и ещё 5% перед четвёртым ходом'],
 ['phoenix','Ярость Феникса',3,'Входящее лечение +8%','Лечение +12%, одно воскрешение с 15% здоровья'],
 ['dawn','Благословение солнца',3,'Крит союзников +3 п.п.','Крит союзников +5 п.п., первый крит лечит их на 3%'],
 ['abyss','Владыка бездны',3,'Урон +6% при здоровье ниже 50%','Урон +12% ниже 50% здоровья, +18% ниже 25%'],
 ['time','Хранитель времени',4,'Заряд +6, в рейде каждый третий удар +12%','Заряд +16, первая ульта +8%. В рейде каждый третий удар +24%, первый такой +32%'],
 ['dragon','Наследие дракона',4,'По боссам +8%','По боссам +16%, каждый третий удар +24%'],
 ['crown','Королевская воля',1,'Урон отряда +3%','Урон отряда +5%, общий стартовый щит 4%']
]
const kitCharms=[
 ['dew','Лунная капля','Однократное лечение при здоровье ниже 70%',5],
 ['ember','Искра зари','Урон первого удара',8],['stone','Сердце утёса','Стартовый щит',5],
 ['fang','Алый клык','Вампиризм',3],['eye','Око ночи','Шанс крита',3],['feather','Перо рассвета','Получаемое лечение',8],
 ['tide','Печать прилива','Снижение первого удара',12],['comet','Осколок кометы','Бонус к множителю крита',8],
 ['ash','Пепел звёзд','Щит при здоровье ниже 30%',8],['eternity','Око вечности','Урон каждого четвёртого удара',20],
 ['wyrm','Зуб дракона','Урон по боссам',8],['moon','Слеза Селены','Лечение перед ходом',2]
]
const kitItems=kitSets.flatMap(([set,title,rank],i)=>[1,2,3,4].map(slot=>({
 id:set+slot,name:kitSlots[slot]+' · '+title,slot,rank,set,atlas:Math.floor(i/3),tile:(slot-1)*3+i%3
}))).concat(kitCharms.map(([id,name,effect,value],i)=>({id,name,effect,value,slot:5,rank:1+Math.floor(i/3),atlas:4,tile:i})))
const kitAll=[...arsenal,...kitItems],kitBy=new Map(kitAll.map(m=>[m.id,m]))
const kitNames=['Арена','Башня','Рейд','Своя']
const kitModel=key=>kitBy.get(key?.split(':')[0])
const kitKey=(m,i=0)=>m.id+':'+i
const kitBook=(m,s=state)=>m.slot?s.kit.items[m.id]:s.weapons[m.id]
const kitCopies=(m,s=state)=>{const a=kitBook(m,s);return a?.owned?[a,...(a.extra||[])]:[]}
function kitCopy(key,s=state){
 const m=kitModel(key)
 return m&&kitCopies(m,s)[key.split(':')[1]]
}
function restoreKit(s,p){
 const old=p.kit
 if(old&&old.version!==1)throw Error('Неизвестная версия снаряжения')
 const valid=(n,max=Number.MAX_SAFE_INTEGER)=>{
  if(n==null)return 0
  if(!Number.isSafeInteger(n)||n<0||n>max)throw Error('Ошибка данных снаряжения')
  return n
 }
 const k={version:1,items:{},marks:valid(old?.marks),preferred:heroBy(old?.preferred)?.id||null,
 starter:old?.starter===true,pity:{},saved:{},daily:{},revision:valid(old?.revision)}
 const occupied=new Set()
 for(const m of kitAll){
  const raw=(m.slot?old?.items:p.weapons)?.[m.id]||{}
  const item=m.slot?{owned:!!raw.owned,duplicates:valid(raw.duplicates)}:s.weapons[m.id]
  if(m.slot)k.items[m.id]=item
  const read=x=>{
   const id=x.equippedBy,key=id+':'+(m.slot||0),ok=id&&heroBy(id)&&s.owned[id]>0&&!occupied.has(key)
   if(ok)occupied.add(key)
   else if(id)k.repaired=true
   return {stars:Math.max(1,valid(x.stars,5)),equippedBy:ok?id:null}
  }
  if(raw.extra&&(!Array.isArray(raw.extra)||raw.extra.length>2||raw.extra.length&&!item.owned))throw Error('Ошибка копий')
  Object.assign(item,read(item.owned?raw:{}),{extra:(raw.extra||[]).map(read)})
 }
 const d=old?.daily
 if(d)k.daily={day:valid(d.day),gift:!!d.gift,shop:!!d.shop,tower:valid(d.tower,30),raid:valid(d.raid,10),arena:valid(d.arena,5),exchange:valid(d.exchange,10)}
 for(const [key,x] of Object.entries(old?.pity||{})){
  const m=kitBy.get(x.target)
  if(!m?.slot||key!==m.rank+'-'+m.slot)throw Error('Ошибка гарантии')
  k.pity[key]={target:x.target,miss:valid(x.miss,2)}
 }
 const validHero=id=>!!heroBy(id)||id==='c4'
 for(const [key,rows] of Object.entries(old?.saved||{})){
  const [id,idx]=key.split('/')
  if((id!=='team'&&!validHero(id))||!/^([0-3])$/.test(idx)||key!==id+'/'+idx||
   !Array.isArray(rows)||!rows.length||rows.length>(id==='team'?3:1))throw Error('Ошибка сборки')
  k.saved[key]=rows.map(({hero,slots})=>{
   if(!validHero(hero)||(id!=='team'&&hero!==id)||!Array.isArray(slots)||slots.length!==6||
    slots.some((v,i)=>v!==null&&(typeof v!=='string'||!/^\w+:[012]$/.test(v)||!kitModel(v)||(kitModel(v).slot||0)!==i)))throw Error('Ошибка слотов')
   return {hero,slots}
  })
 }
 s.kit=k
}
function kitLoad(id){
 const slots=Array(6).fill(null)
 for(const m of kitAll){
  const first=kitBook(m)
  if(!first?.owned)continue
  if(first.equippedBy===id)slots[m.slot||0]=kitKey(m)
  else if(first.extra?.length){
   const i=first.extra.findIndex(a=>a.equippedBy===id)
   if(i>=0)slots[m.slot||0]=kitKey(m,i+1)
  }
 }
 return slots
}
function kitCounts(slots){
 const n={}
 for(const key of slots){const set=kitModel(key)?.set;if(set)n[set]=(n[set]||0)+1}
 return n
}
const kitFactor=n=>[.6,.8,1,1.25,1.5][n-1]
const charmRate=(m,n)=>m.value*[1,1.1,1.2,1.35,1.5][n-1]/100
function kitStats(c,b=baseCardPower(c),slots=kitLoad(c.id),up=null){
 const star=key=>kitCopy(key).stars+(up===key?1:0)
 const w=kitModel(slots[0]),stats=armStats(c,w,b,w?star(slots[0]):1)
 const sets=kitCounts(slots),fx={}
 for(const [key,n] of Object.entries(sets))if(n>=2)fx[key]=n===4?2:1
 let bonus=stats.raw||0,def=stats.def
 for(const key of slots.slice(1)){
  if(!key)continue
  const m=kitModel(key),n=star(key),scale=kitFactor(n)*m.rank
  bonus+=b*scale/100
  if(m.slot===1||m.slot===2)def+=b*scale/200
  if(m.slot===5)fx[m.id]=charmRate(m,n)
 }
 return {...stats,fx,power:b+Math.min(Math.floor(2*b/3),Math.round(bonus+1e-8)),crit:Math.min(.45,stats.crit+(fx.eye||0)),def:Math.round(def*(1+.05*(fx.guard||0)))}
}
function kitDay(){
 const k=state.kit,day=utcDay()
 if(k.daily.day!==day)k.daily={day,gift:false,shop:false,tower:0,raid:0,arena:0,exchange:0}
 return k.daily
}
function kitReward(mode,floor=0){
 const d=kitDay(),n=Math.min(({tower:30,raid:10,arena:5})[mode]-d[mode],mode==='tower'?(floor%10===0?12:floor%5===0?6:3):5)
 d[mode]+=n;state.kit.marks+=n
 return n
}
function kitGrant(m){
 const a=kitBook(m)
 if(a.owned)a.duplicates++
 else a.owned=true
}
function kitTransaction(work){
 if(isBusy||battle&&!battle.finished)return false
 const before=JSON.stringify([state.kit,state.weapons,state.coins,state.squadOrder,state.order?.raidTeam])
 try{
  if(work()===false)throw Error('Условия изменились')
  if(!saveState())throw Error('Изменения не сохранены')
 }catch(e){
  let raid
  ;[state.kit,state.weapons,state.coins,state.squadOrder,raid]=JSON.parse(before)
  if(state.order)state.order.raidTeam=raid
  showToast(e.message);return false
 }
 renderActiveView()
 if(byId('cardModal').classList.contains('open')&&state.kit.preferred)openCardModal(state.kit.preferred)
 haptic('success')
 return true
}
function kitRows(ids){return ids.map(hero=>({hero,slots:kitLoad(hero)}))}
async function kitApply(rows,team=false){
 const ids=new Set(),keys=new Set(),notes=[]
 for(const {hero,slots} of rows){
  if(!heroBy(hero)||!state.owned[hero]||ids.has(hero)||slots.length!==6)return false
  ids.add(hero)
  for(const [i,key] of slots.entries()){
   if(!key)continue
   const x=kitCopy(key),m=kitModel(key)
   if(!x||keys.has(key)||(m.slot||0)!==i)return false
   keys.add(key)
  }
 }
 const plan=kitRows(Array.from(new Set([...ids,...Array.from(keys,key=>kitCopy(key).equippedBy).filter(Boolean)])))
 for(const {hero,slots} of plan){
  const next=rows.find(x=>x.hero===hero)?.slots||slots.map(k=>keys.has(k)?null:k)
  const c=heroBy(hero)
  if(slots.some((k,i)=>k!==next[i]))notes.push(c.name+' · '+formatNum(kitStats(c).power)+' → '+formatNum(kitStats(c,baseCardPower(c),next).power)+'\n'+kitSummary(slots)+' → '+kitSummary(next)+'\n'+slots.map((k,i)=>k!==next[i]?kitSlots[i]+' → '+(next[i]?kitModel(next[i]).name+' '+kitCopy(next[i]).stars+'★':'снять'):'').filter(Boolean).join('\n'))
 }
 if((notes.length||team)&&!await gameQuestionBox('Применить бесплатно?\n'+notes.join('\n')+(team?'\nСостав: '+[...ids].map(id=>heroBy(id).name).join(', '):'')))return null
 return kitTransaction(()=>{
  for(const m of kitAll)kitCopies(m).forEach(a=>{if(ids.has(a.equippedBy))a.equippedBy=null})
  for(const row of rows)for(const key of row.slots)if(key)kitCopy(key).equippedBy=row.hero
  if(team){state.squadOrder=[...ids];if(ids.size===3)state.order.raidTeam=[...ids]}
 })
}

;
// Combat-only snapshots. Never write temporary effects into the player's inventory.
const kitFx=f=>f.arm?.fx||{}
function kitWard(f,amount){
 f.ward=Math.min(Math.round(f.maxHp*.45),(f.ward||0)+Math.round(amount))
}
function kitHeal(f,amount,round){
 if(f.hp<=0||!amount)return
 if(f.healRound!==round){f.healRound=round;f.healed=0}
 const x=kitFx(f)
 const allowed=Math.min(Math.round(amount*(1+(x.feather||0)+[0,.08,.12][x.phoenix||0])),Math.round(.15*f.maxHp)-f.healed)
 const gain=Math.min(allowed,f.maxHp-f.hp)
 f.healed+=gain;f.hp+=gain
 return allowed-gain
}
function kitStart(team){
 const crown=team.some(x=>kitFx(x).crown===2)
 for(const f of team){
  const x=kitFx(f)
  kitWard(f,f.maxHp*((x.stone||0)+(x.barrier||0)*.06+(crown?.04:0)))
 }
}
function kitBegin(f,r){
 const x=kitFx(f)
 f.kitRound=r;f.actions=(f.actions||0)+1
 if(x.dew&&!f.dewUsed&&f.hp<.7*f.maxHp){f.dewUsed=true;kitHeal(f,f.maxHp*x.dew,r)}
 if(x.barrier===2&&f.actions===4)kitWard(f,.05*f.maxHp)
 if(x.grove){
  const extra=kitHeal(f,f.maxHp*.02*x.grove,r)
  if(extra&&x.grove===2)kitWard(f,Math.min(extra,.04*f.maxHp))
 }
 if(x.moon)kitHeal(f,x.moon*f.maxHp,r)
}
function kitCrit(f,team,r){
 const live=team.filter(t=>t.hp>0)
 const chrono=r<=3?Math.max(0,...live.map(t=>t.arm?.id==='w4_chronos'?.1*t.arm.e:0)):0
 const dawn=Math.max(0,...live.filter(t=>t!==f).map(t=>[0,.03,.05][kitFx(t).dawn||0]))
 const rage=kitFx(f).rage===2&&f.streak>=2?.15:0
 return Math.min(.95,.17+Math.min(.45,(f.arm?.crit||0)+chrono+dawn+rage)+(f.furyHits>0?.4:0))
}
function armedHit(a,d,n,crit,team,ult=false,raid=false){
 const w=a.arm||{},t=d.arm||{},i=w.id,k=w.e,h=t.id,l=t.e
 const x=kitFx(a),y=kitFx(d),r=a.kitRound||d.kitRound||1
 const count=a.strikes=(a.strikes||0)+1
 a.streak=crit||a.streak>=2?0:(a.streak||0)+1
 if(crit)n*=Math.min(2.5,i==='w4_eclipse'&&count%3===0?2.5:1.45+.08*(x.rage||0)+(x.comet||0))
 let add=Math.max(0,...team.filter(z=>z.hp>0).map(z=>[0,.03,.05][kitFx(z).crown||0]))
 if(count===1)add+=(x.ember||0)+(i==='w1_fire'?.06*k:0)
 if(i==='w3_fire'&&crit)add+=.2*k
 if(a.hp<a.maxHp/2){
  if(['w1_dark','w2_dark'].includes(i))add+=(i==='w1_dark'?.07:.12)*k
  if(x.abyss)add+=x.abyss===1?.06:a.hp<a.maxHp/4?.18:.12
 }
 if(d.isBoss){
  if(i==='w4_astral')add+=.25*k
  add+=(x.wyrm||0)+(x.dragon===2?(count%3===0?.24:.16):x.dragon?.08:0)
 }
 if(x.time&&raid&&count%3===0)add+=.12*x.time+(x.time===2&&count===3?.08:0)
 if(x.time===2&&ult&&!a.firstUlt){add+=.08;a.firstUlt=true}
 if(i==='w4_eternity')add+=.15*k
 if(x.eternity&&count%4===0)add+=x.eternity
 n*=1+Math.min(.4,add)
 const armor=(t.def||0)*(i==='w3_dark'?1-.15*k:1)
 const block=armor?Math.min(.6,armor/(armor+.15*d.base)):0
 const scale=Math.max(.25,(1-Math.min(.40,a.weak||0))*(1-block)*(1-(h==='w1_water'?.04*l:h==='w3_light'?.12*l:0))*(d.tideUsed?1:1-(y.tide||0)))
 d.tideUsed=true;a.weak=0
 const burn=d.burn||0
 d.burn=i==='w2_fire'?Math.round(n*.1*k):0
 const absorb=Math.min(Math.round((n+burn)*scale),d.ward||0)
 d.ward=(d.ward||0)-absorb
 let hit=Math.round((n+burn)*scale)-absorb
 if(hit>=d.hp&&h==='w4_valkyrie'&&!d.saved){d.saved=true;kitWard(d,.25*l*d.maxHp);hit=d.hp-1}
 const life=Math.min(d.hp,hit,Math.max(0,Math.round(n*scale)-absorb))
 const left=d.hp-hit
 d.rose=false
 if(left<=0&&y.phoenix===2&&!d.reborn){
  d.rose=d.reborn=true;d.burn=d.ward=d.weak=d.ult=d.furyHits=0
 }else if(left>0){
  if(y.guard===2&&!d.guardUsed&&left<=.35*d.maxHp){d.guardUsed=true;kitWard(d,.08*d.maxHp)}
  if(y.ash&&!d.ashUsed&&left<.3*d.maxHp){d.ashUsed=true;kitWard(d,y.ash*d.maxHp)}
 }
 if(life){
  a.landed=(a.landed||0)+1
  if(!d.rose)d.weak=Math.max(d.weak||0,i==='w2_water'?.08*k:i==='w3_water'&&Math.random()<.2*k?.35:0,x.frost===2?(crit?.15:.1):x.frost?.05:0)
  const vamp=(x.fang||0)+[0,.05,.12][x.blood||0]+(i==='w1_nature'?.04*k:i==='w2_nature'?.08*k:0)
  kitHeal(a,Math.min(.2,vamp)*life,r)
  if(i==='w3_nature')team.forEach(f=>kitHeal(f,.05*k*life,r))
  if(x.blood===2&&!a.bloodUsed&&(raid?a.landed===5:left<=0&&!d.rose)){
   a.bloodUsed=true;kitHeal(a,.06*a.maxHp,r)
  }
  if(crit&&x.dawn===2&&!a.dawnUsed){
   a.dawnUsed=true;team.filter(f=>f!==a).forEach(f=>kitHeal(f,.03*f.maxHp,r))
  }
 }
 if(i==='w4_eternity'&&count%2===0)kitHeal(a,.1*k*a.maxHp,r)
 return hit
}
function kitTake(f,damage){
 f.hp=f.rose?Math.max(1,Math.round(.15*f.maxHp)):Math.max(0,f.hp-damage)
}

;
function stopGearLoad(error){
 document.body.textContent='Не удалось безопасно загрузить профиль. Исходные данные сохранены. Освободите место или откройте последнюю версию игры.'
 throw error
}
const kitOwn=()=>CARDS_DB.filter(c=>state.owned[c.id]>0)
function kitHero(){const owned=kitOwn();return owned.find(c=>c.id===state.kit.preferred)||owned.find(c=>c.id===state.favorite)||owned[0]}
const kitFilter={slot:'',rank:'',set:'',search:'',status:''}
const kitAvatar=c=>`<img class="kgFace" loading="lazy" decoding="async" alt="${c.name}" src="${cardImage(c,false)}">`
const kgBtn=(title,fn,primary=false,enabled=true)=>`<button class="kgBtn ${primary?'kgGold':''}" onclick="${fn}" ${enabled?'':'disabled'}>${title}</button>`
const kgOptions=(rows,current)=>rows.map(([k,title])=>`<option value="${k}" ${current==k?'selected':''}>${title}</option>`).join('')
let kgBack=null
function kgSheet(title,html,back){
 sheet(title,`<div class="kg">${html}</div>`)
 box35.classList.add('inGear')
 kgBack=back
 if(back)box35.querySelector('header').insertAdjacentHTML('afterbegin','<button aria-label="Назад" onclick="kgBack()">‹</button>')
}
box35.addEventListener('cancel',e=>{
 if(box35.classList.contains('inGear')&&kgBack){e.preventDefault();kgBack()}
})
function kitSummary(slots){
 const n=kitCounts(slots)
 const list=Object.keys(n).sort((a,b)=>n[b]-n[a])
 return list.filter((s,i)=>!i||n[s]>=2).map(s=>kitSets.find(a=>a[0]===s)[1]+' · '+n[s]+'/4').join(' / ')||'Нет комплекта'
}
function kitIcon(m,on=false){
 if(!m)return '<span class="kgOrb kgEmpty">+</span>'
 return `<span class="kgOrb ${on?'resonate':''} metal${m.rank}">${m.slot?
 `<i style="background-image:url(art/kits/${m.atlas}.webp);background-position:${m.tile%3*50}% ${Math.floor(m.tile/3)*100/3}%"></i>`:armArt(m,'kgSword')}</span>`
}
function kitCost(m,x){
 const k=x.stars-1
 return {d:[1,2,3,5][k],price:(m.slot?200:1000)*[1,3,8,20][m.rank-1]*[1,2.5,5,10][k]}
}
function kitCanRaise(m,x){
 const {d,price}=kitCost(m,x)
 return x.stars<5&&kitBook(m).duplicates>=d&&state.coins>=price
}
function kitFilterBar(){
 const select=(name,label,opts)=>`<select aria-label="${label}" onchange="kitFilter.${name}=this.value;renderKit(true)">${kgOptions([['',label],...opts],kitFilter[name])}</select>`
 return `<div class="kgFilters">${select('slot','Тип',kitSlots.slice(1).map((n,i)=>[i+1,n]))}${select('rank','Ранг',gradeW.slice(1).map((n,i)=>[i+1,n]))}${select('set','Комплект',[['none','Без комплекта'],...kitSets])}<button aria-label="Поиск и фильтры" onclick="kgSearch()">${ico('gear',18)}</button></div>`
}
function kgSearch(){
 kgSheet('Поиск и фильтры',`<input id="kgQ" placeholder="Название или комплект" maxlength="60"><select id="kgState">${kgOptions(['Все','Получено','Свободно','Надето','Можно улучшить','Не получено'].map((n,i)=>[i,n]),kitFilter.status)}</select>`+
 kgBtn('Показать',"kitFilter.search=byId('kgQ').value;kitFilter.status=byId('kgState').value;box35.close();renderKit(true)",true)+kgBtn('Сбросить','kgClear()'))
 byId('kgQ').value=kitFilter.search
}
function kgClear(){Object.keys(kitFilter).forEach(k=>kitFilter[k]='');box35.close();renderKit(true)}
function kitGrid(c,only=null){
 const f=kitFilter,sets=c?kitCounts(kitLoad(c.id)):{}
 const items=(only===0?arsenal:kitItems).map(m=>{
  const copies=kitCopies(m),owned=copies.length>0,free=copies.filter(a=>!a.equippedBy).length
  const i=copies.findIndex(a=>c&&a.equippedBy===c.id)
  const priority=i>=0?0:free?1:owned?2:3
  const idx=i>=0?i:free?copies.findIndex(a=>!a.equippedBy):0
  return {m,copies,free,idx,priority,x:copies[idx]}
 }).filter(({m,priority,free,copies})=>{
  if(only!==null)return (m.slot||0)===only&&copies.length
  return (!f.slot||m.slot==f.slot)&&(!f.rank||m.rank==f.rank)&&(!f.set||(m.set||'none')===f.set)&&m.name.toLowerCase().includes(f.search.trim().toLowerCase())&&
   [true,priority<3,free,copies.length>free,copies.some(a=>kitCanRaise(m,a)),priority===3][+f.status]
 }).sort((a,b)=>a.priority-b.priority||b.m.rank-a.m.rank||(b.x?.stars||0)-(a.x?.stars||0)||a.m.id.localeCompare(b.m.id))
 if(!items.length)return only===null?kgBtn('Ничего не найдено · Сбросить','kgClear()'):'<p>Пока нет подходящих предметов</p>'
 return '<div class="kgGrid">'+items.map(({m,x,idx,free,copies,priority})=>{
  const wearer=heroBy(x?.equippedBy)
  return `<button class="kgTile ${x?'':'kgLocked'}" onclick="kitDetail('${kitKey(m,idx)}','${c?.id||''}',${only!==null})" aria-label="${m.name} · ${wearer?.name||(x?'Свободно':'Не получено')}">
  <b>${gradeW[m.rank]}</b>${kitIcon(m,priority===0&&sets[m.set]>=2)}${wearer?kitAvatar(wearer):''}
  <span>${kitSlots[m.slot||0]}</span><small>${x?'★'.repeat(x.stars)+(copies.length>1?' · '+free+' своб.':''):Math.min(state.kit.marks,kitPrices[m.rank])+' / '+kitPrices[m.rank]+' ✧'}</small></button>`
 }).join('')+'</div>'
}
function renderKit(reset=false){
 const el=byId('gearPane'),c=kitHero(),y=reset?0:el.querySelector('.kgScroll')?.scrollTop||0
 const book=byId('view-kits').querySelector('.book')
 if(!book.children.length)book.innerHTML=byId('view-inventory').querySelector('.book').innerHTML
 const slots=c?kitLoad(c.id):[],count=Math.max(0,...Object.values(kitCounts(slots)))
 el.innerHTML=`<section class="kg"><button class="kgHero" onclick="${c?'kitPickHero()':"switchTab('packs')"}">${c?kitAvatar(c):''}<span>${c?.name||'Открыть пак'}<small>${kitSummary(slots)}</small></span><i>${[1,2,3,4].map(n=>n<=count?'✦':'✧').join('')}</i>›</button>
 ${kitFilterBar()}<div class="kgScroll" id="kitList">${kitGrid(c)}<p>${kitItems.filter(m=>kitBook(m).owned).length}/60 · ${state.kit.marks} знаков кузницы</p></div>
 ${c?kgBtn('Экипировка　›',`fittingRoom('${c.id}')`,true):''}</section>`
 el.querySelector('.kgScroll').scrollTop=y
}
function kitPickHero(room=false){
 kgSheet('Выбрать персонажа',`<input placeholder="Имя, ранг или стихия" oninput="kgFind(this.value,${room})"><div id="kgPeople"></div>`,room?()=>fittingRoom(kitHero().id):null)
 kgFind('',room)
}
function kgFind(q,room){
 byId('kgPeople').innerHTML=kitOwn().filter(c=>(c.name+' '+c.rank+' '+ELEMENTS[c.element].name).toLowerCase().includes(q.trim().toLowerCase())).map(c=>
 kgBtn(kitAvatar(c)+c.name+' · '+c.rank,`state.kit.preferred='${c.id}';saveState();renderActiveView();${room?"fittingRoom('"+c.id+"')":"box35.close()"}`)).join('')||'Ничего не найдено'
}
function kgStats(t){
 return `<div class="kgStats"><span>Сила<b>${formatNum(t.power)}</b></span><span>Крит<b>+${+(t.crit*100).toFixed(1)}%</b></span><span>Защита<b>${t.def}</b></span></div>`
}
function kitLines(slots){
 const n=kitCounts(slots),pos=[[10,27],[10,53],[10,79],[90,27],[90,53],[90,79]]
 return `<svg class="kgLines" viewBox="0 0 100 100" preserveAspectRatio="none">${Object.keys(n).filter(s=>n[s]>=2).map((s,i)=>{
 const pts=[1,2,4,3].filter(j=>kitModel(slots[j])?.set===s).map(j=>pos[j])
 return `<path d="M${pts.map((p,j)=>j&&p[0]!==pts[j-1][0]?'Q50 '+(110+i*8)+' '+p:p).join(' ')}" fill="none" stroke="${i?'#86f4ff':'#ffe69c'}" stroke-width=".45" ${i?'stroke-dasharray="2 1"':''}/>`
 }).join('')}</svg>`
}
function fittingRoom(id,slot=0){
 const c=heroBy(id)
 if(!c||!state.owned[id])return
 state.kit.preferred=id
 const slots=kitLoad(id),t=kitStats(c),n=kitCounts(slots),key=slots[slot],m=kitModel(key)
 const focus=c.male?soulForms.get(id).focus:portraitFocus[c.art]??.5
 const eyes=c.male?soulForms.get(id).eye:c.lobbyEyes??(c.art===31?33:fittingFocus[c.art]?.[1]||24)
 const size=Math.max(116,51/Math.min(focus,1-focus))
 const selected=key?m.name+' · '+kitCopy(key).stars+'★':kitSlots[slot]+' · Свободно'
 const pick=`kitPicker('${id}',${slot})`
 kgSheet('Экипировка',`<div class="kgRoom"><section class="kgScene" style="--eye:${eyes}%;--side:${focus*100}%;--sceneSize:${size}%">${heroScene(c)}
 <button class="kgName" onclick="kitPickHero(true)">${jewel(c.element)} ${c.name} ‹›<small>${c.rank} · Ур. ${getCardLevel(c.id)}</small></button>
 ${kitLines(slots)}${slots.map((k,i)=>`<button aria-label="${kitSlots[i]} · ${kitModel(k)?.name||'Свободно'}" class="kgSlot ${i===slot?'chosen':''}" style="top:${27+i%3*26}%;left:${i<3?10:90}%" onclick="${slot===i?(k?`kitDetail('${k}','${id}',true)`:pick):`fittingRoom('${id}',${i})`}">${kitIcon(kitModel(k),n[kitModel(k)?.set]>=2)}</button>`).join('')}</section>
 <button class="kgSetName" onclick="kitInfo('${id}')">${kitSummary(slots)}<small>${selected} ›</small></button>
 ${kgStats(t)}
 <div class="kgActions">${kgBtn(key?'Сменить':'Надеть',pick)}${kgBtn(key?(kitCopy(key).stars===5?'Свойства':'Улучшить'):'Сборки',key?`kitDetail('${key}','${id}',true)`:`kitPresets('${id}')`,true)}</div>
 <div class="kgLinks">${key?kgBtn('Снять',`kitWear('${key}','${id}',true)`)+kgBtn('Сборки',`kitPresets('${id}')`):''}${kgBtn('Герои','kitPickHero(true)')}</div></div>`)
}
function kitInfo(id){
 const c=heroBy(id),t=kitStats(c),n=kitCounts(kitLoad(id))
 kgSheet('Бонусы',kgStats(t)+`<p>Сила от вещей +${formatNum(t.power-baseCardPower(c))} · ${(100*(t.power-baseCardPower(c))/t.power).toFixed(1)}% из 40%<br>Крит с базой ${+((.17+t.crit)*100).toFixed(1)}%</p>`+kitSets.filter(([k])=>n[k]).map(([k,name,,two,four])=>`<article>${name} · ${n[k]}/4<p>2/4 · ${two}</p><p>4/4 · ${four}</p></article>`).join(''),()=>fittingRoom(id))
}
function kitPicker(id,slot){
 kgSheet(kitSlots[slot],kitGrid(heroBy(id),slot)+kgBtn('Перейти в лавку',slot?'kitShop()':'armShop()'),()=>fittingRoom(id,slot))
}
async function kitWear(key,id,room){
 const slots=kitLoad(id),slot=kitModel(key).slot||0
 slots[slot]=slots[slot]===key?null:key
 const ok=await kitApply([{hero:id,slots}])
 if(ok){if(room)fittingRoom(id,slot);else box35.close()}
 else if(ok===false)showToast('Проверьте доступность предмета')
}
function kitDetail(key,id='',room=false){
 const m=kitModel(key),slot=m.slot||0,a=kitBook(m),x=kitCopy(key),copies=kitCopies(m)
 const c=heroBy(id),owner=heroBy(x?.equippedBy),on=c&&owner===c
 const back=room?()=>fittingRoom(id,slot):null
 const set=kitSets.find(s=>s[0]===m.set)
 const stars=x?.stars||1
 const args=`'${key}','${id}',${room}`
 const source=({w4_astral:'Рейды гильдии',w4_valkyrie:'Топ Арены',w4_eclipse:'Топ Башни',w3_fire:'Колесо и Башня',w1_fire:'Первый этаж Башни'})[m.id]||'Лавка оружия'
 let body=`<div class="kgDetail">${kitIcon(m)}<div>${gradeW[m.rank]} · ${x?'★'.repeat(stars):'Не получено'}<p>${slot?'Сила +'+Number((m.rank*kitFactor(stars)).toFixed(2))+'%':source+' · '+(ELEMENTS[m.element]?.name||'Все стихии')}</p>
 ${x?(owner?'Носит · '+owner.name:'Свободно')+'<br>Дубли · '+a.duplicates:''}</div></div>`
 if(copies.length>1)body+='<div class="kgLinks">'+copies.map((v,i)=>kgBtn((heroBy(v.equippedBy)?.name||'№'+(i+1))+' '+v.stars+'★',`kitDetail('${kitKey(m,i)}','${id}',${room})`,x===v)).join('')+'</div>'
 body+=set?`<article>2/4 · ${set[3]}<p>4/4 · ${set[4]}</p></article>`:`<article>${slot?m.effect+' +'+ +(100*charmRate(m,stars)).toFixed(2)+'%':m.effect+' · ×'+armStats(c||{},m,1,stars).e+(c&&armStats(c,m,1,stars).r>1?' · Резонанс +20%':'')}</article>`
 if(c&&x){
  const before=kitLoad(id),after=before.slice()
  after[slot]=key
  const compare=kitStats(c,baseCardPower(c),after)
  body+=`<p>${c.name} · ${formatNum(kitStats(c).power)} → ${formatNum(compare.power)}<br>${kitSummary(after)}</p>`+kgStats(compare)
  if(owner&&!on){
   const lost=kitLoad(owner.id)
   lost[slot]=null
   body+='<p>'+owner.name+' · '+formatNum(kitStats(owner).power)+' → '+formatNum(kitStats(owner,baseCardPower(owner),lost).power)+'<br>'+kitSummary(kitLoad(owner.id))+' → '+kitSummary(lost)+'</p>'
  }
  body+=kgBtn(on?'Снять':(before[slot]?'Заменить · ':'Надеть · ')+c.name,`kitWear(${args})`,!on)
  if(!room)body+=kgBtn('Выбрать персонажа',`kgChooseOwner('${key}','${id}')`)
 }
 if(x&&stars<5){
  const {price,d}=kitCost(m,x)
  if(c){const next=kitLoad(id);next[slot]=key;body+='<p>После улучшения · '+(stars+1)+'★</p>'+kgStats(kitStats(c,baseCardPower(c),next,key))}
  body+=kgBtn('Улучшить · '+a.duplicates+'/'+d+' дубл. · '+formatNum(price)+' мон.',`kgSpend('raise',${args})`,!!on,kitCanRaise(m,x))
  if(state.coins<price)body+='<p>Не хватает '+formatNum(price-state.coins)+' мон.</p>'
 }
 if(copies.length===3)body+='<p>Достигнут предел · 3 копии</p>'
 if(x&&copies.length<3)body+=kgBtn('Создать копию 1★ · 1 дубль',`kgSpend('copy',${args})`,false,a.duplicates>0)
 if(copies.length===3&&copies.every(z=>z.stars===5))body+=kgBtn('Обменять дубль · +'+kgTrade(m)+' ✧',`kgSpend('trade',${args})`,false,a.duplicates>0&&kgTrade(m)>0)
 if(!slot&&needW[m.rank])body+=kgBtn('Собрать · '+a.shards+'/'+needW[m.rank],`craftArm('${m.id}')`,false,a.shards>=needW[m.rank])
 if(!room)body+=kgBtn('Лавка',slot?`kitShop('${m.id}')`:'armShop()')
 if(room)body+=kgBtn('Сменить',`kitPicker('${id}',${slot})`)
 kgSheet(m.name,body,back)
}
function kgChooseOwner(key,id){
 kgSheet('Выбрать персонажа',kitOwn().map(c=>kgBtn(kitAvatar(c)+c.name,`kitDetail('${key}','${c.id}')`)).join(''),()=>kitDetail(key,id))
}
function kgTrade(m){return m.slot?Math.floor(kitPrices[m.rank]/4):Math.min(m.rank,10-kitDay().exchange)}
async function kgSpend(mode,key,id,room){
 const m=kitModel(key),x=kitCopy(key),a=kitBook(m),copies=kitCopies(m)
 if(!x)return
 const {d,price}=kitCost(m,x),need=mode==='raise'?d:1
 if(a.duplicates<need||mode==='raise'&&!kitCanRaise(m,x)||mode==='copy'&&copies.length>=3||
  mode==='trade'&&(copies.length!==3||!copies.every(z=>z.stars===5)||!kgTrade(m)))return
 const title=mode==='raise'?'Улучшить до '+(x.stars+1)+'★ за '+formatNum(price)+' мон.':mode==='copy'?'Создать отдельную копию 1★':'Обменять на знаки'
 if(!await gameQuestionBox(title+'? '+m.name+' · №'+(copies.indexOf(x)+1)+' · '+(heroBy(x.equippedBy)?.name||'Свободно')+'\nОстанется дублей: '+(a.duplicates-need)+'. Действие необратимо.'))return
 if(kitTransaction(()=>{
  a.duplicates-=need
  if(mode==='raise'){state.coins-=price;x.stars++}
  else if(mode==='copy'){a.extra.push({stars:1,equippedBy:null});key=kitKey(m,copies.length)}
  else{const n=kgTrade(m);state.kit.marks+=n;if(!m.slot)kitDay().exchange+=n}
 }))kitDetail(key,id,room)
}
function kitPresets(origin,team=['raid','prep'].includes(origin)){
 const id=kitHero()?.id
 const ids=origin==='raid'?raidGroup:team?state.squadOrder:[origin]
 const base=(team?'team':origin)+'/'
 const back=origin==='raid'?()=>{sheet('Подготовка к рейду','<section id="muster"></section>');renderMuster(true)}:origin==='prep'?()=>{box35.close();renderPrepModal()}:()=>fittingRoom(origin)
 let body=`<p>${ids.map(i=>heroBy(i)?.name).join(' · ')||'Сначала выберите отряд в подготовке к бою'}</p>`
 if(!['raid','prep'].includes(origin))body+=kgBtn(team?'Личные сборки':'Сборки отряда',`kitPresets('${origin}',${!team})`)
 kitNames.forEach((name,i)=>{
  const key=base+i,rows=state.kit.saved[key]
  const args=`'${origin}','${key}'`
  body+=`<article>${name}<p>${rows?rows.map(r=>(heroBy(r.hero)?.name||'Недоступно')+' · '+kitSummary(r.slots)).join('<br>'):'Свободно'}</p><div class="kgLinks">${kgBtn('Записать',`kgPresetAct('save',${args})`,false,ids.length>0&&(!team||i!==2||ids.length===3))}${rows?kgBtn('Применить',`kgPresetAct('apply',${args})`,true)+kgBtn('Очистить',`kgPresetAct('clear',${args})`):''}</div></article>`
 })
 kgSheet('Сборки · '+(team?'отряд':heroBy(origin)?.name),body,back)
}
async function kgPresetAct(action,origin,key){
 const saved=state.kit.saved,team=key.startsWith('team/'),rows=saved[key]
 if(action==='apply'){
  if(origin==='raid'&&rows.length!==3)return gameQuestionBox('Для рейда нужны три персонажа','notice')
  const used=new Set(rows.flatMap(r=>r.slots).filter(Boolean)),changes=[]
  const resolved=rows.map(({hero,slots})=>({hero,slots:slots.map(key=>{
   if(!key||kitCopy(key))return key
   const m=kitModel(key)
   const other=kitCopies(m).map((a,i)=>kitKey(m,i)).find(k=>!used.has(k)&&!kitCopy(k).equippedBy)
   if(!other)return key
   used.add(other);changes.push(m.name+' · '+kitCopy(other).stars+'★')
   return other
  })}))
  if(changes.length&&!await gameQuestionBox('Заменить недостающие экземпляры свободными копиями той же модели?\n'+changes.join('\n')))return
  const result=await kitApply(resolved,team)
  if(result===false)return gameQuestionBox('Сборка недоступна. Проверьте владельцев и копии, затем запишите её заново.','notice')
  if(result){if(origin==='raid')raidGroup=rows.map(r=>r.hero);kgBack()}
  return
 }
 if(rows&&!await gameQuestionBox(action==='save'?'Перезаписать сборку?':'Очистить только запись сборки?'))return
 const ids=origin==='raid'?raidGroup:team?state.squadOrder:[origin]
 if(kitTransaction(()=>{if(action==='save')saved[key]=kitRows(ids);else delete saved[key]}))kitPresets(origin,team)
}
function kitCheat(){
 for(const m of kitItems){kitGrant(m);kitBook(m).duplicates+=36}
 state.kit.marks+=2000
 hideModal('cheatModal');switchTab('kits')
}

// Compare with the pre-equipment formula only during the first local migration.
function kitMigrationSummary(){
 const rates=[[3,4,5,6,8],[6,8,10,12,15],[10,13,16,20,25],[15,20,25,30,40]]
 const rows=[]
 for(const m of arsenal){
  const a=kitBook(m),c=heroBy(a.equippedBy)
  if(!c)continue
  const b=baseCardPower(c),i=a.stars-1,f=[1,1.25,1.55,1.95,2.5][i]
  const before=Math.round(b+(b*rates[m.rank-1][i]/100+Math.min(m.power*f,b*.3))*armStats(c,m,b,a.stars).r)
  rows.push('<article>'+c.name+' · '+m.name+'<p>'+formatNum(before)+' → '+formatNum(getCardPower(c))+'</p></article>')
 }
 if(rows.length)kgSheet('Снаряжение','<p>Оружие, звёзды и владельцы сохранены. Теперь можно добавить четыре части брони и амулет. Вместе с оружием они дают до 40% итоговой силы.</p>'+rows.join('')+kgBtn('К снаряжению',"box35.close();switchTab('kits')",true))
}

;
const kitPrices=[0,10,20,40,80],kitCoins=[0,2000,8000,32000,128000]
let kgTarget='crown1',kgOffer=0
async function kitShop(id){
 if(id&&!await kgChange(kitBy.get(id),true))return
 box35.close()
 if(byId('cardModal').classList.contains('open'))hideModal('cardModal')
 shopSection='kits';state.battleTab='shop';battlePositions.set('shop',0);switchTab('battle')
}
function kitGroup(m){
 return kitItems.filter(t=>t.rank===m.rank&&t.slot===m.slot)
}
function kgStarter(){return !state.kit.starter&&(state.tower.maxFloor>=1||state.tower.floor>1)}
async function kgSelect(rank,slot,target){
 const m=target?kitBy.get(target):kitItems.find(t=>t.rank==rank&&t.slot==slot)
 await kgChange(m,!!target)
 chooseStock('kits')
}
async function kgChange(m,explicit){
 if(!m)return false
 const p=state.kit.pity[m.rank+'-'+m.slot]
 if(p&&p.target!==m.id&&p.miss){
  if(!explicit){kgTarget=p.target;return true}
  if(!await gameQuestionBox('Сменить цель и обнулить '+p.miss+' из 2 промахов?'))return false
  if(!kitTransaction(()=>{p.target=m.id;p.miss=0}))return false
 }
 kgTarget=m.id
 return true
}
function kitStore(tabs){
 const k=state.kit,d=kitDay(),m=kitBy.get(kgTarget),r=m.rank,group=kitGroup(m),p=k.pity[r+'-'+m.slot]
 const price=kitPrices[r],coin=kitCoins[r],miss=p?.miss||0,serial=++kgOffer
 const buy=(text,method,enabled=true,gold=false,n=1)=>kgBtn(text,`kgBuy('${method}',${serial},${d.day},${n})`,gold,enabled)
 const owned=kitBook(m).owned
 return `<section class="bt-shop"><div class="stockTabs">${tabs}</div><div class="kg kgShop">
 <div class="kgMerchant"><strong>Лавка снаряжения</strong><span>✧ ${k.marks} · Знаки кузницы</span></div>
 <div class="kgLinks">${buy(d.gift?'Получено':'Забрать +5 ✧','gift',!d.gift)}${kgBtn('Где получить?','kgSources()')}</div>
 ${kgStarter()?'<p>За первый этаж · выберите любой предмет I ранга</p>':''}
 <div class="kgFilters"><select aria-label="Ранг" onchange="kgSelect(this.value,${m.slot})">${kgOptions([1,2,3,4].map(i=>[i,'Ранг '+gradeW[i]]),r)}</select>
 <select aria-label="Тип" onchange="kgSelect(${r},this.value)">${kgOptions(kitSlots.slice(1).map((s,i)=>[i+1,s]),m.slot)}</select></div>
 <div class="kgGrid">${group.map(t=>`<button class="kgTile" aria-pressed="${m===t}" onclick="kgSelect(0,0,'${t.id}')">${kitIcon(t,m===t)}<span>${t.name.split(' · ').pop()}</span><small>${kitBook(t).owned?'Дубль':'Новый'}</small></button>`).join('')}</div>
 <article><strong>${m.name}</strong><p>${owned?'Дубль':'Новый предмет · 1★'} · ${m.effect||kitSets.find(a=>a[0]===m.set)[3]}</p>
 ${kgStarter()&&r===1?buy('Забрать за первый этаж','starter',true,true):''}
 <div class="kgActions">${buy('Выбрать · '+price+' ✧','direct',k.marks>=price,true)}${buy(d.shop?'Куплено':ico('coin',16)+' '+formatNum(coin),'coins',!d.shop&&state.coins>=coin)}</div>
 <small>Одна покупка за монеты в сутки · сброс 00:00 UTC</small></article>
 <article><strong>Сундук · ${kitSlots[m.slot]} ${gradeW[r]}</strong>
 <p>${miss===2?'Следующий предмет — цель (100%)':'Каждый из трёх · 1/3'}<br>Гарантия цели через ${3-miss} · ${m.name.split(' · ').pop()}</p>
 <div class="kgActions">${[1,3].map(n=>buy('×'+n+' · '+price*.6*n+' ✧','chest',k.marks>=price*.6*n,false,n)).join('')}</div></article>
 </div></section>`
}
function kgSources(){
 kgSheet('Знаки кузницы','<article>Каждый день<p>Лавка · 5 бесплатно<br>Первая победа Арены · 5<br>Рейд · 5 за попытку, до 10<br>Новые этажи Башни · 3, 6 или 12, до 30</p></article><p>Выберите нужный предмет или откройте сундук. После двух промахов подряд выпадет цель. У каждого типа и ранга свой счётчик. Обмен за знаки не сбрасывает гарантию.</p>')
}
async function kgBuy(mode,serial,day,n=1){
 if(serial!==kgOffer||day!==utcDay()){chooseStock('kits');return}
 const k=state.kit,d=kitDay(),m=kitBy.get(kgTarget),r=m.rank,key=r+'-'+m.slot,group=kitGroup(m)
 const price=kitPrices[r],coin=kitCoins[r],cost=mode==='chest'?price*.6*n:mode==='direct'?price:0
 if(![1,3].includes(n)||k.marks<cost||!['gift','direct','chest','coins','starter'].includes(mode))return
 if(mode==='gift'&&d.gift||mode==='coins'&&(d.shop||state.coins<coin)||mode==='starter'&&(!kgStarter()||r!==1))return
 if(mode!=='gift'&&!await gameQuestionBox((mode==='chest'?'Открыть сундук ×'+n:m.name+(kitBook(m).owned?' · дубль':''))+' · '+(mode==='coins'?formatNum(coin)+' мон.':cost+' ✧')+'?'))return
 if(day!==utcDay()){chooseStock('kits');return}
 const results=[]
 if(!kitTransaction(()=>{
  if(mode==='gift'){d.gift=true;k.marks+=5;return}
  if(mode==='coins'){d.shop=true;state.coins-=coin}
  if(mode==='starter')k.starter=true
  k.marks-=cost
  for(let i=0;i<(mode==='chest'?n:1);i++){
   let item=m
   if(mode==='chest'){
    const p=k.pity[key]??={target:m.id,miss:0}
    if(!p.miss)p.target=m.id
    if(p.target!==m.id)return false
    item=p.miss===2?m:group[Math.floor(Math.random()*group.length)]
    p.miss=item===m?0:p.miss+1
   }
   results.push(kitIcon(item)+item.name+(kitBook(item).owned?' · дубль':' · 1★'))
   kitGrant(item)
  }
 }))return
 if(results.length)kgSheet('Получено',results.map(t=>'<div class="kgDetail">'+t+'</div>').join('')+kgBtn('Продолжить','box35.close()',true))
 else showToast('+5 знаков кузницы')
}

;
const showKitUpdate=!!state.weapons&&!state.kit
applySouls()
try{initArms(state)}catch(error){stopGearLoad(error)}
if(state.kit.repaired)showToast('Снаряжение недоступных героев возвращено в инвентарь')
try { state.order=restoreOrder(state.order) }
catch { try{qaStorage.setItem(STORAGE_KEY+'_order_backup',JSON.stringify(state.order))}catch{} state.order=newOrder() }
GuildService.tick()
initStaticIcons()
document.querySelector('.topbar').innerHTML=`<button id="player" onclick="openPassport()"></button><button id="leagueShortcut" onclick="state.battleTab='ranks';switchTab('battle')"></button><span id="cash"></span><button class="tool" aria-label="Тест" onclick="openCheatModal()">${ico('wrench',19)}</button><button class="tool" aria-label="Настройки" onclick="openSettingsModal()">${ico('gear',22)}</button>`
if (tg) {try {tg.ready();tg.expand()}catch{}}
if(tg?.disableVerticalSwipes){try{if(!tg.isVersionAtLeast||tg.isVersionAtLeast("7.7"))tg.disableVerticalSwipes()}catch{}}
if(!['home','inventory','packs','battle','guild','kits','weapons','upgrader','profile'].includes(state.activeTab))state.activeTab='home'
if(!['main','hof','ach'].includes(state.profileTab))state.profileTab='main'
initRoutes()
switchTab(state.activeTab)
setInterval(()=>{if(!document.hidden&&!isBusy)renderTopbarAndIdle()},3000)
window.addEventListener('pagehide',()=>{if(!isBusy)saveState()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!isBusy)saveState();else if(!isBusy)renderTopbarAndIdle()
})

// A Telegram sheet can retain a previous stable height while its visible area shrinks.
function syncVisibleArea(){
 const area=window.visualViewport
 if(area && area.scale>1.01)return
 const heights=[window.innerHeight,area?.height,tg?.viewportHeight].filter(n=>Number.isFinite(n)&&n>0)
 if(!heights.length)return
 const height=Math.floor(Math.min(...heights))+'px'
 const style=document.documentElement.style
 if(style.getPropertyValue('--visible-height')!==height)style.setProperty('--visible-height',height)
}
syncVisibleArea()
window.visualViewport?.addEventListener('resize',syncVisibleArea)
window.addEventListener('resize',syncVisibleArea)
window.addEventListener('pageshow',syncVisibleArea)
tg?.onEvent?.('viewportChanged',syncVisibleArea)
if(showKitUpdate)kitMigrationSummary()

;for(const c of CARDS_DB)state.owned[c.id]=1
state.level=10;state.coins=4e6;state.favorite='ur4';state.kit.preferred='ur4';state.squadOrder=['ur4','a2','f1'];state.settings.music=false;state.settings.uiSounds=false;state.settings.battleSounds=false;state.tower.maxFloor=1
kitCheat();grantArm(arsenal[0]);for(let m of [...kitItems.slice(0,4),kitItems.at(-1),arsenal[0]])kitBook(m).equippedBy='ur4'
const demo=new URLSearchParams(location.search).get('scene')
switchTab('home')
if(['inventory','weapons','kits','battle','guild','profile','packs','upgrader'].includes(demo))navTo(demo)
if(demo==='heroes')pickFavorite()
if(demo==='room')fittingRoom('ur4')
if(demo==='gearStore')kitShop('guard1')
if(demo==='item')kitDetail('guard1:0','ur4',true)
if(demo==='prepare'){switchTab('battle');openBattlePrep('arena',0)}
if(['shop','tower'].includes(demo)){switchTab('battle');switchBattleTab(demo)}
