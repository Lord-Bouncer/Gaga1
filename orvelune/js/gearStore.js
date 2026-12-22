const kitPrices=[0,10,20,40,80],kitCoins=[0,2000,8000,32000,128000]
let kgTarget='crown1',kgOffer=0,keepChest=false
async function kitShop(id){
 keepChest=false
 if(id&&!await kgChange(kitBy.get(id),false))return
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
 const buy=(text,method,enabled=true,gold=false,n=1,item=m)=>kgBtn(text,`kgBuy('${method}',${serial},${d.day},${n},'${item.id}')`,gold,enabled)
 const title=t=>t.name.split(' · ').pop()
 return `<section class="bt-shop"><div class="stockTabs">${tabs}</div>
 <header class="forgeBanner"><h2>Лавка<br>снаряжения</h2></header>
 <div class="kg kgShop forgeShop">
 <div class="markRow"><button onclick="kgSources()" aria-label="Где получить знаки кузницы">✧ Знаки кузницы　${formatNum(k.marks)} ⓘ</button>${buy(d.gift?'Получено':'Забрать +5','gift',!d.gift)}</div>
 <div class="kgFilters"><select aria-label="Ранг" onchange="kgSelect(this.value,${m.slot})">${kgOptions([1,2,3,4].map(i=>[i,'Ранг '+gradeW[i]]),r)}</select>
 <select aria-label="Тип" onchange="kgSelect(${r},this.value)">${kgOptions(kitSlots.slice(1).map((s,i)=>[i+1,s]),m.slot)}</select></div>
 ${kgStarter()&&r!==1?kgBtn('Выбрать награду за первый этаж',`kgSelect(1,${m.slot})`):''}
 ${group.map(t=>`<div class="forgeRow">
 <button class="forgeInspect" onclick="kitDetail('${kitKey(t)}')">${kitMini(t,{stars:1})}<span>${title(t)}<small>2/4 · ${kitSets.find(a=>a[0]===t.set)[3]}</small>${kitBook(t).owned?'<small>Дубль</small>':''}</span></button>
 <div class="forgePrices">${kgStarter()&&r===1?buy('Забрать','starter',true,true,1,t):''}
 ${buy(price+' ✧','direct',k.marks>=price,true,1,t)}
 ${buy(d.shop?'Куплено':ico('coin',15)+' '+formatNum(coin),'coins',!d.shop&&state.coins>=coin,false,1,t)}</div></div>`).join('')}
 <details class="forgeChest" ${keepChest?'open':''} ontoggle="keepChest=this.open"><summary>✦　Сундук снаряжения</summary>
 <label>Цель · ${kitSlots[m.slot]} ${gradeW[r]}<select aria-label="Цель сундука" onchange="kgSelect(0,0,this.value)">${kgOptions(group.map(t=>[t.id,title(t)]),m.id)}</select></label>
 <p>${miss===2?'Следующий предмет — цель (100%)':'Каждый из трёх · 1/3 · Гарантия через '+(3-miss)}</p>
 <div class="kgActions">${[1,3].map(n=>buy('×'+n+' · '+price*.6*n+' ✧','chest',k.marks>=price*.6*n,false,n)).join('')}</div></details>
 <p>Одна покупка за монеты в сутки · сброс 00:00 UTC</p>
 </div></section>`
}
function kgSources(){
 kgSheet('Знаки кузницы','<article>Каждый день<p>Лавка · 5 бесплатно<br>Первая победа Арены · 5<br>Рейд · 5 за попытку, до 10<br>Новые этажи Башни · 3, 6 или 12, до 30</p></article><p>Выберите нужный предмет или откройте сундук. После двух промахов подряд выпадет цель. У каждого типа и ранга свой счётчик. Обмен за знаки не сбрасывает гарантию.</p>')
}
async function kgBuy(mode,serial,day,n=1,itemId=kgTarget){
 if(serial!==kgOffer||day!==utcDay()){chooseStock('kits');return}
 const k=state.kit,d=kitDay(),m=kitBy.get(itemId)
 if(!m?.set||!kitGroup(kitBy.get(kgTarget)).includes(m)||mode==='chest'&&itemId!==kgTarget)return
 const r=m.rank,key=r+'-'+m.slot,group=kitGroup(m)
 const price=kitPrices[r],coin=kitCoins[r],cost=mode==='chest'?price*.6*n:mode==='direct'?price:0
 if(![1,3].includes(n)||k.marks<cost||!['gift','direct','chest','coins','starter'].includes(mode))return
 if(mode==='gift'&&d.gift||mode==='coins'&&(d.shop||state.coins<coin)||mode==='starter'&&(!kgStarter()||r!==1))return
 if(mode!=='gift'&&!await gameQuestionBox((mode==='chest'?'Открыть сундук ×'+n:m.name+(kitBook(m).owned?' · дубль':''))+' · '+(mode==='coins'?formatNum(coin)+' мон.':cost+' ✧')+'?'))return
 if(serial!==kgOffer||k!==state.kit||day!==utcDay()){chooseStock('kits');return}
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
