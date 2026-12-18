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
      heal:   { id: 'heal',   name: 'Зелье лечения',    short: 'Хил',    desc: 'Восстанавливает 40% HP активной карте',              price: 350,   limit: 2, color: '#10b981', icon: 'heart' },
      shield: { id: 'shield', name: 'Щит Эгиды',        short: 'Щит',    desc: 'Полностью блокирует следующую атаку врага',          price: 450,   limit: 1, color: '#38bdf8', icon: 'shield' },
      fury:   { id: 'fury',   name: 'Эликсир ярости',   short: 'Ярость', desc: '+35% урона и +40% крита на следующие 2 удара',       price: 550,   limit: 1, color: '#f43f5e', icon: 'el_fire' },
      ult:    { id: 'ult',    name: 'Зелье ульты',      short: 'Ульта',  desc: 'Мгновенно заряжает 100% шкалы ульты активной карте', price: 750,   limit: 1, color: '#facc15', icon: 'bolt' },
      revive: { id: 'revive', name: 'Зелье воскрешения',short: 'Воскр.', desc: 'Возвращает павшую карту в строй с 60% HP (редкое!)', price: 12000, limit: 1, color: '#e879f9', icon: 'phoenix', rare: true }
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
 unique:['Коллекция','Уникальные героини',[1,3,6,9,12,15,21,27],['Первая встреча','Начало летописи','Золотой свиток','Витраж судеб','Хранитель альбома','Архивариус','Звездочёт','Полное созвездие']],
 stars:['Прокачка','Звёзды всех героинь',[1,3,5,10,20,40,75],['Бутон','Звёздная брошь','Комета','Светоч','Рождение солнца','Галактика','Крылья вечности']],
 rare:['Редкие','Героини ранга',[1,1,1,1,3],['Солнечная печать','Рубиновое сердце','Призма','Сияние небес','Небесный трон']]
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
