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
CARDS_DB.push({
 id:'sp1',art:37,name:'Леона',role:'Королевская охотница',race:'Странница иных миров',lift:7,
 rank:'SP',element:'dark',title:'Королевская охотница · Странница иных миров'
},{
 id:'sp2',art:38,name:'Тория',role:'Хранительница страниц',race:'Странница иных миров',lift:9,
 rank:'SP',element:'nature',title:'Хранительница страниц · Странница иных миров'
},{
 id:'sp3',art:39,name:'Дракейра',role:'Нефритовый дракон',race:'Владычица драконов',lift:14,
 rank:'SP',element:'water',title:'Нефритовый дракон · Владычица драконов'
},{
 id:'sp4',art:40,name:'Квина',role:'Стражница Севера',race:'Человек',lift:10,
 rank:'SP',element:'nature',title:'Стражница Севера · Человек'
},{
 id:'sp5',art:41,name:'Таора',role:'Хозяйка ночи',race:'Человек',lift:14,
 rank:'SP',element:'dark',title:'Хозяйка ночи · Человек'
})
const cardsById=new Map(CARDS_DB.map(card=>[card.id,card]))
const heroBy=id=>cardsById.get(id)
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
