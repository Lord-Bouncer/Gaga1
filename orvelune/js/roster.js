function heroArtVersion(i){return [0,13,24,25].includes(i)?"":"?v=dawn23"}
const CARDS_DB = [
{"id": "f1", "rank": "F", "name": "Фрея", "role": "Капитан прилива", "age": "25", "race": "Человек", "element": "water", "title": "Капитан прилива · Человек · 25 г.", "art": 0, "talentId": 0, "combatRole": 0, "factionId": null},
{"id": "f2", "rank": "F", "name": "Ида", "role": "Хранительница рукописей", "age": "32", "race": "Человек", "element": "light", "title": "Хранительница рукописей · Человек · 32 г.", "art": 1, "talentId": 12, "combatRole": 4, "factionId": null},
{"id": "f3", "rank": "F", "name": "Мио", "role": "Ловец жемчуга", "age": "23", "race": "Нэкомата", "element": "nature", "title": "Ловец жемчуга · Нэкомата · 23 г.", "art": 2, "talentId": 6, "combatRole": 2, "factionId": null},
{"id": "e1", "rank": "E", "name": "Эстель", "role": "Сад утренних рос", "age": "147", "race": "Эльф", "element": "nature", "title": "Сад утренних рос · Эльф · 147 г.", "art": 3, "talentId": 9, "combatRole": 3, "factionId": null},
{"id": "e2", "rank": "E", "name": "Наоми", "role": "Песнь полудня", "age": "33", "race": "Человек", "element": "fire", "title": "Песнь полудня · Человек · 33 г.", "art": 4, "talentId": 3, "combatRole": 1, "factionId": null},
{"id": "e3", "rank": "E", "name": "Люме", "role": "Пыльца сна", "age": "64", "race": "Фея", "element": "light", "title": "Пыльца сна · Фея · 64 г.", "art": 5, "talentId": 14, "combatRole": 4, "factionId": null},
{"id": "d1", "rank": "D", "name": "Аой", "role": "Стрела ледника", "age": "36", "race": "Человек", "element": "water", "title": "Стрела ледника · Человек · 36 г.", "art": 6, "talentId": 7, "combatRole": 2, "factionId": null},
{"id": "d2", "rank": "D", "name": "Тильда", "role": "Мастер дирижаблей", "age": "52", "race": "Гном", "element": "fire", "title": "Мастер дирижаблей · Гном · 52 г.", "art": 7, "talentId": 15, "combatRole": 5, "factionId": null},
{"id": "d3", "rank": "D", "name": "Нерис", "role": "Голос отмели", "age": "78", "race": "Русалка", "element": "water", "title": "Голос отмели · Русалка · 78 г.", "art": 8, "talentId": 10, "combatRole": 3, "factionId": null},
{"id": "c1", "rank": "C", "name": "Найра", "role": "Танец шёлка", "age": "30", "race": "Человек", "element": "fire", "title": "Танец шёлка · Человек · 30 г.", "art": 9, "talentId": 4, "combatRole": 1, "factionId": null},
{"id": "c2", "rank": "C", "name": "Рен", "role": "Закатная клятва", "age": "215", "race": "Вампир", "element": "dark", "title": "Закатная клятва · Вампир · 215 г.", "art": 10, "talentId": 5, "combatRole": 1, "factionId": null},
{"id": "c3", "rank": "C", "name": "Альба", "role": "Белый шквал", "age": "41", "race": "Гарпия", "element": "light", "title": "Белый шквал · Гарпия · 41 г.", "art": 11, "talentId": 8, "combatRole": 2, "factionId": null},
{"id": "a1", "rank": "A", "name": "Кагура", "role": "Гнев горы", "age": "98", "race": "Они", "element": "fire", "title": "Гнев горы · Они · 98 г.", "art": 12, "talentId": 16, "combatRole": 5, "factionId": null},
{"id": "a2", "rank": "A", "name": "Мэй", "role": "Настоятельница храма", "age": "71", "race": "Человек", "element": "light", "title": "Настоятельница храма · Человек · 71 г.", "art": 13, "talentId": 11, "combatRole": 3, "factionId": null},
{"id": "a3", "rank": "A", "name": "Фаэль", "role": "Покровительница рощ", "age": "314", "race": "Дух леса", "element": "nature", "title": "Покровительница рощ · Дух леса · 314 г.", "art": 14, "talentId": 1, "combatRole": 0, "factionId": null},
{"id": "s1", "rank": "S", "name": "Рокси", "role": "Громовые струны", "age": "26", "race": "Человек", "element": "fire", "title": "Громовые струны · Человек · 26 г.", "art": 15, "talentId": 7, "combatRole": 2, "factionId": null},
{"id": "s2", "rank": "S", "name": "Ио", "role": "Протокол прилива", "age": "35", "race": "Андроид", "element": "water", "title": "Протокол прилива · Андроид · 35 г.", "art": 16, "talentId": 17, "combatRole": 5, "factionId": null},
{"id": "s3", "rank": "S", "name": "Веспера", "role": "Графиня ночи", "age": "402", "race": "Демон", "element": "dark", "title": "Графиня ночи · Демон · 402 г.", "art": 17, "talentId": 4, "combatRole": 1, "factionId": null},
{"id": "ss1", "rank": "SS", "name": "Аврелия", "role": "Солнечный обет", "age": "44", "race": "Жрица", "element": "light", "title": "Солнечный обет · Жрица · 44 г.", "art": 18, "talentId": 2, "combatRole": 0, "factionId": null},
{"id": "ss2", "rank": "SS", "name": "Юэ", "role": "Хитрость луны", "age": "365", "race": "Кицунэ", "element": "nature", "title": "Хитрость луны · Кицунэ · 365 г.", "art": 19, "talentId": 13, "combatRole": 4, "factionId": null},
{"id": "ss3", "rank": "SS", "name": "Сафира", "role": "Страж небосвода", "age": "521", "race": "Ангел", "element": "light", "title": "Страж небосвода · Ангел · 521 г.", "art": 20, "talentId": 10, "combatRole": 3, "factionId": null},
{"id": "sss1", "rank": "SSS", "name": "Ириса", "role": "Слёзы севера", "age": "113", "race": "Ледяная ведьма", "element": "water", "title": "Слёзы севера · Ледяная ведьма · 113 г.", "art": 21, "talentId": 8, "combatRole": 2, "factionId": null},
{"id": "sss2", "rank": "SSS", "name": "Брюн", "role": "Сталь рассвета", "age": "48", "race": "Валькирия", "element": "fire", "title": "Сталь рассвета · Валькирия · 48 г.", "art": 22, "talentId": 15, "combatRole": 5, "factionId": null},
{"id": "sss3", "rank": "SSS", "name": "Каэдэ", "role": "Последний снег", "age": "850", "race": "Богиня", "element": "nature", "title": "Последний снег · Богиня · 850 г.", "art": 23, "talentId": 5, "combatRole": 1, "factionId": null},
{"id": "ur1", "rank": "UR", "name": "Селена", "role": "Корона Орвелюна", "age": "999", "race": "Лунная богиня", "element": "light", "title": "Корона Орвелюна · Лунная богиня · 999 г.", "art": 24, "talentId": 9, "combatRole": 3, "factionId": null},
{"id": "ur2", "rank": "UR", "name": "Никта", "role": "Императрица бездны", "age": "776", "race": "Драконица", "element": "dark", "title": "Императрица бездны · Драконица · 776 г.", "art": 25, "talentId": 16, "combatRole": 5, "factionId": null},
{"id": "ur3", "rank": "UR", "name": "Серафина", "role": "Первое пламя", "age": "668", "race": "Серафим", "element": "fire", "title": "Первое пламя · Серафим · 668 г.", "art": 26, "talentId": 3, "combatRole": 1, "factionId": null},
{"id": "s4", "art": 31, "name": "Велисса", "role": "Переплётница ветров", "race": "Сильфида", "age": "94", "rank": "S", "element": "nature", "title": "Переплётница ветров · Сильфида · 94 г.", "talentId": 12, "combatRole": 4, "factionId": null},
{"id": "d5", "art": 33, "name": "Меркатия", "role": "Судья противовесов", "race": "Ламия", "age": "154", "rank": "D", "element": "light", "title": "Судья противовесов · Ламия · 154 г.", "talentId": 2, "combatRole": 0, "factionId": null},
{"id": "e4", "art": 28, "name": "Сайра", "role": "Похитительница оваций", "race": "Человек", "age": "27", "lobbyEyes": 39, "lift": 8, "rank": "E", "element": "dark", "title": "Похитительница оваций · Человек · 27 г.", "talentId": 6, "combatRole": 2, "factionId": null},
{"id": "ss4", "art": 29, "name": "Марис", "role": "Искательница жемчуга гроз", "race": "Нереида", "age": "96", "lobbyEyes": 44, "lift": 12, "rank": "SS", "element": "water", "title": "Искательница жемчуга гроз · Нереида · 96 г.", "talentId": 17, "combatRole": 5, "factionId": null},
{"id": "f4", "art": 30, "name": "Руна", "role": "Выдувающая рассвет", "race": "Человек", "age": "26", "lobbyEyes": 27, "lift": 8, "rank": "F", "element": "fire", "title": "Выдувающая рассвет · Человек · 26 г.", "talentId": 13, "combatRole": 4, "factionId": null},
{"id": "d4", "art": 32, "name": "Вивьен", "role": "Парфюмер снов", "race": "Полуэльф", "age": "48", "lobbyEyes": 26, "lift": 4, "rank": "D", "element": "dark", "title": "Парфюмер снов · Полуэльф · 48 г.", "talentId": 11, "combatRole": 3, "factionId": null},
{"id": "sss4", "art": 35, "name": "Ивона", "role": "Дуэлянтка затмения", "race": "Человек", "age": "34", "lobbyEyes": 27, "lift": 14, "rank": "SSS", "element": "dark", "title": "Дуэлянтка затмения · Человек · 34 г.", "talentId": 4, "combatRole": 1, "factionId": null},
{"id": "ur4", "art": 36, "name": "Лианора", "role": "Повелительница приливов", "race": "Дух океана", "age": "417", "lobbyEyes": 31, "lift": 12, "rank": "UR", "element": "water", "title": "Повелительница приливов · Дух океана · 417 г.", "talentId": 1, "combatRole": 0, "factionId": null},
{"id": "sp1", "art": 37, "name": "Леона", "role": "Королевская охотница", "race": "Странница иных миров", "lift": 7, "rank": "SP", "element": "dark", "title": "Королевская охотница · Странница иных миров", "talentId": 8, "combatRole": 2, "factionId": null},
{"id": "sp2", "art": 38, "name": "Тория", "role": "Хранительница страниц", "race": "Странница иных миров", "lift": 9, "rank": "SP", "element": "nature", "title": "Хранительница страниц · Странница иных миров", "talentId": 14, "combatRole": 4, "factionId": null},
{"id": "sp3", "art": 39, "name": "Дракейра", "role": "Нефритовый дракон", "race": "Владычица драконов", "lift": 14, "rank": "SP", "element": "water", "title": "Нефритовый дракон · Владычица драконов", "talentId": 16, "combatRole": 5, "factionId": null},
{"id": "sp4", "art": 40, "name": "Квина", "role": "Стражница Севера", "race": "Человек", "lift": 10, "rank": "SP", "element": "nature", "title": "Стражница Севера · Человек", "talentId": 1, "combatRole": 0, "factionId": null, "releaseVersion": 1},
{"id": "sp5", "art": 41, "name": "Таора", "role": "Хозяйка ночи", "race": "Человек", "lift": 14, "rank": "SP", "element": "dark", "title": "Хозяйка ночи · Человек", "talentId": 4, "combatRole": 1, "factionId": null, "releaseVersion": 1}
]
const cardsById=new Map(CARDS_DB.map(card=>[card.id,card]))
const heroBy=id=>cardsById.get(id)
const roleNames=['Страж','Дуэлянт','Стрелок','Целитель','Тактик','Крушитель'];
const roleStats=[[1.32,.75],[1,1.08],[.87,1.24],[.96,.80],[1,.94],[1.05,.90]];
const talentNames=['Оплот','Дозор','Бастион','Натиск','Охота','Отвага','Прицел','Залп','Дальний бой','Роса','Источник','Спасение','Приказ','Знамя','Заслон','Таран','Раскол','Прорыв'];
const talentText=['Стартовый щит себе 12% HP','На фронте щит себе 16% HP на старте','При HP ≤50% ещё −10% входящего','+20% урона в раундах 1–2','+16% по целям с HP ≤50%','+17% урона при своих HP ≤65%','+42% урона первым ударом','+20% урона в каждый 3-й раунд','+9% урона, пока живы все трое','Лечение +10% ATK','В раунд ульты лечение +36% ATK','Если у цели <45% HP, лечение +26% ATK','Всем +4% урона в раундах 1–2','Всем +6% урона ультой','Стартовый щит переднему на 9% его HP','Дополнительно +40% по щиту','+19% урона по стражу','+24% урона ультой']
// Eye line in percent of the original images: card x/y, then lobby x/y.
// Keep alternate forms independent from the collection ID.
const faceAnchors={
 40:[51,23,54,24],sp4:[54,23,53,23],41:[52,16,50,25],sp5:[50,21,49,23],
 39:[53,22,50,21],sp3:[47,25,52,24],
 37:[55,22,52,26],38:[52,31,52,30],sp1:[52,25,54,27],sp2:[51,22,52,30],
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
 if(p.id==='SP')return '<span class="wrapper riftFoil"></span>'
 const i=RANK_KEYS.indexOf(p.id)
 return `<span class="wrapper" style="background-position:${[6.1,50,94][i%3]}% ${[2.2,48.3,94.6][Math.floor(i/3)]}%"><b>${p.id}</b></span>`
}
