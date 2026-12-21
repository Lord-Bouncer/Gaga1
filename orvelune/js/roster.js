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
function renderCharacterArt(c,hq=false){
 if(!c)return relic("star")
 const focus=c.male?50:[64,55,54,34,81,63,59,48,65,56,60,55,46,55,57,38,51,46,60,54,51,52,68,56][c.art]??50
 return `<img loading="${hq?"eager":"lazy"}" decoding="async" class="portrait" style="--focus:${focus}%" src="${cardImage(c,hq)}" alt="${c.name}">`
}
function renderPackVisual(p){
 const i=RANK_KEYS.indexOf(p.id)
 return `<span class="wrapper" style="background-position:${[6.1,50,94][i%3]}% ${[2.2,48.3,94.6][Math.floor(i/3)]}%"><b>${p.id}</b></span>`
}
