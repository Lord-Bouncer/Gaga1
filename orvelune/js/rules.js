    // =========================================================================
    // 2. РАНГИ, ПАКИ, РУЛЕТКА, УРОВНИ (100 ТИТУЛОВ) И БАЗА КАРТ
    // =========================================================================
    const STANDARD_RANKS = ['F', 'E', 'D', 'C', 'A', 'S', 'SS', 'SSS', 'UR'];
    const RANK_KEYS = [...STANDARD_RANKS,'SP'];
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

    RANKS.SP = {...RANKS.UR, order:10, color:'#a6bcff', palette:['#5475ff','#e1baff','#ffd082','#ffffff']};
    const PACKS = [
      { id: 'F',   series: 'BASE TIER',    name: 'Пак F',   price: 150,    xp: 12,   oddsLabel: 'F 70% • E 22% • D 7% • C 1%',            weights: { F:70, E:22, D:7, C:1 } },
      { id: 'E',   series: 'COMMON TIER',  name: 'Пак E',   price: 450,    xp: 28,   oddsLabel: 'F 22% • E 52% • D 20% • C 5% • A 1%',    weights: { F:22, E:52, D:20, C:5, A:1 } },
      { id: 'D',   series: 'RARE TIER',    name: 'Пак D',   price: 1350,   xp: 65,   oddsLabel: 'E 22% • D 50% • C 20% • A 7% • S 1%',    weights: { E:22, D:50, C:20, A:7, S:1 } },
      { id: 'C',   series: 'ELITE TIER',   name: 'Пак C',   price: 4000,   xp: 150,  oddsLabel: 'D 22% • C 50% • A 20% • S 7% • SS 1%',   weights: { D:22, C:50, A:20, S:7, SS:1 } },
      { id: 'A',   series: 'EPIC TIER',    name: 'Пак A',   price: 12000,  xp: 340,  oddsLabel: 'C 24% • A 48% • S 20% • SS 7% • SSS 1%', weights: { C:24, A:48, S:20, SS:7, SSS:1 } },
      { id: 'S',   series: 'LEGEND TIER',  name: 'Пак S',   price: 35000,  xp: 750,  oddsLabel: 'A 26% • S 48% • SS 19% • SSS 6% • UR 1%',weights: { A:26, S:48, SS:19, SSS:6, UR:1 } },
      { id: 'SS',  series: 'MYTHIC TIER',  name: 'Пак SS',  price: 100000, xp: 1600, oddsLabel: 'S 28% • SS 48% • SSS 20% • UR 4%',       weights: { S:28, SS:48, SSS:20, UR:4 } },
      { id: 'SSS', series: 'APEX TIER',    name: 'Пак SSS', price: 280000, xp: 3500, oddsLabel: 'SS 32% • SSS 52% • UR 16%',              weights: { SS:32, SSS:52, UR:16 } },
      { id: 'UR',  series: 'DIVINE TIER',  name: 'Пак UR',  price: 750000, xp: 8500, oddsLabel: 'SSS 35% • UR 65%',                       weights: { SSS:35, UR:65 } },
      {id:'SP',series:'SP',name:'Разлом миров',shards:100,xp:3500,weights:{SS:50,SSS:35,UR:10,SP:5}}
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

    // One spin per UTC day.
    const ROULETTE_SECTORS=[['c200',40,200],['c400',30,400],['c1000',10,1000],['packE',10,'E'],['packD',6,'D'],['packC',4,'C']].map(([id,weight,x])=>({
 id,weight,short:String(x),apply(){
 if(typeof x==='number'){state.coins+=x;return '+'+x+' монет'}
 state.packInventory[x]++;return 'Пак '+x
 }}))
const oldRanks=structuredClone(RANKS), oldOdds=Object.fromEntries(PACKS.map(p=>[p.id,p.weights]))
const oldLadder=ARENA_LEAGUES.map(l=>l.min)
const seasonLevels=[5,11,17,23,29,35,41,47,53,59,65,71,77,83,90,97]
const summon03={"F": {"price": 350, "weights": {"F": 66, "E": 24, "D": 8, "C": 2}, "group": null}, "E": {"price": 800, "weights": {"F": 16, "E": 52, "D": 24, "C": 7, "A": 1}, "group": null}, "D": {"price": 1650, "weights": {"E": 14, "D": 49, "C": 26, "A": 9, "S": 2}, "group": null}, "C": {"price": 3300, "weights": {"D": 14, "C": 48, "A": 26, "S": 10, "SS": 2}, "group": null}, "A": {"price": 6500, "weights": {"C": 16, "A": 46, "S": 26, "SS": 10, "SSS": 2}, "group": null}, "S": {"price": 12250, "weights": {"A": 16, "S": 46, "SS": 26, "SSS": 10, "UR": 2}, "group": "ur"}, "SS": {"price": 24500, "weights": {"S": 18, "SS": 46, "SSS": 28, "UR": 8}, "group": "ur"}, "SSS": {"price": 49000, "weights": {"SS": 20, "SSS": 50, "UR": 30}, "group": "ur"}, "UR": {"price": 85750, "weights": {"SSS": 35, "UR": 65}, "group": "ur"}, "SP": {"price": null, "weights": {"SS": 50, "SSS": 35, "UR": 10, "SP": 5}, "group": "rift"}}

const rankCurve={F:100,E:102,D:104,C:106,A:108,S:110,SS:112,SSS:114,UR:117,SP:115}
for(const [id,k] of Object.entries(rankCurve)){
 const veteran=['F','E','D','C','A'].includes(id)?4:0
 Object.assign(RANKS[id],{basePower:k,maxPower:Math.round((k+veteran)*4.25611),maxLvl:100,veteran,hpFactor:1,incomeHr:0,maxIncomeHr:0})
}
for(const pack of PACKS){
 const data=summon03[pack.id]
 if(!data||Object.values(data.weights).reduce((a,b)=>a+b,0)!==100)throw Error('Проверь шансы '+pack.id)
 pack.xp=0;pack.version=3;pack.pityGroup=data.group
 if(data.price)pack.price=data.price
 pack.weights=data.weights
 pack.oddsLabel=Object.entries(pack.weights).map(([k,v])=>k+' '+v+'%').join(' · ')
}
ARENA_LEAGUES.forEach((g,i)=>Object.assign(g,{min:[0,80,180,300,450,620,810,1020,1250,1510,1800,2130,2500,2920,3400,3950][i],reward:{},winCup:18,loseCup:i<3?0:8}))
ITEM_KEYS.forEach((id,i)=>Object.assign(ITEMS_DB[id],{price:[250,300,350,400,600][i],desc:['Первому ниже 50% здоровья +12%','Щит 10% перед раундом 4','Урон +12% в раундах 3–4','Первая ульта +20%','Одно воскрешение с 12% здоровья'][i]+' · рейд'}))
function legacyXP(lvl){return Math.round(180*Math.pow(lvl,2.35)+350*lvl)}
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

// Local leaderboard entries use the same order of magnitude as the player.
HOF_RIVALS.forEach((r,i)=>{
 r.power=Math.round(340*(1+.022*r.level+.00011*r.level*r.level))
 r.season=Math.round(r.season*.7)
 r.alltime=Math.round(r.alltime*.7)
})
    const ACHIEVEMENTS = [
      { id: 'p_1',   type: 'packs', target: 1,   title: 'Первый шаг',        desc: 'Открой 1 пак',          coins: 100,   pack: null },
      { id: 'p_15',  type: 'packs', target: 15,  title: 'Коллекционер',      desc: 'Открой 15 паков',       coins: 350,   pack: 'E' },
      { id: 'p_50',  type: 'packs', target: 50,  title: 'Азартный игрок',    desc: 'Открой 50 паков',       coins: 1200,  pack: 'D' },
      { id: 'p_150', type: 'packs', target: 150, title: 'Мастер гачи',       desc: 'Открой 150 паков',      coins: 5000,  pack: 'C' },
      { id: 'b_1',   type: 'wins',  target: 1,   title: 'Первая кровь',      desc: 'Выиграй 1 бой на Арене',coins: 150,   pack: null },
      { id: 'b_15',  type: 'wins',  target: 15,  title: 'Гладиатор',         desc: 'Выиграй 15 боёв',       coins: 900,   pack: 'D' },
      { id: 't_10',  type: 'tower', target: 10,  title: 'Победитель Босса',  desc: 'Пройди 10-й этаж Башни',coins: 1200,  pack: 'D' },
      { id: 't_50',  type: 'tower', target: 50,  title: 'Покоритель Башни',  desc: 'Пройди 50-й этаж Башни',coins: 8000,  pack: 'A' }
    ];
    function getXpForNextLevel(lvl) {
      return 40+3*(lvl-1);
    }

// Keep existing IDs stable so claimed rewards survive updates.
const journeys={
 packs:['Призыв','Открыто паков',[250,500,750,1000],['Алое письмо','Круг призыва','Сокровищница','Звёздные врата']],
 wins:['Арена','Победы на арене',[30,60,100,200,350,500],['Скрещение клинков','Львиный щит','Триумф','Лавры чемпиона','Феникс','Орёл империи']],
 tower:['Башня','Пройдено этажей',[5,25,75,100,200],['Кристальные ступени','Лунная башня','Небесный бастион','Парящие острова','Повелитель времени']],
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
