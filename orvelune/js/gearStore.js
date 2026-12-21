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
