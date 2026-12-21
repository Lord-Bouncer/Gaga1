from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
from concurrent.futures import ThreadPoolExecutor
n,id,name,rank=sys.argv[1:5]
folder=Path('../staging/new'+n+'/qa')
folder.mkdir(exist_ok=True,parents=True)
def check(size):
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
  w,h=size
  p=b.new_page(viewport=dict(width=w,height=h));p.set_default_timeout(10000)
  p.route('https://**',lambda route:route.abort())
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
  p.goto('http://127.0.0.1:8808/'+(sys.argv[5] if len(sys.argv)>5 else 'template.html'))
  def shot(key):
   p.wait_for_timeout(365)
   p.screenshot(path=str(folder/f'{w}x{h}-{key}.jpg'),quality=92)
  assert p.evaluate("id=>{chooseHero(id);return !state.owned[id] && state.favorite!==id}",id)
  p.evaluate("""id=>{state.settings.heroAvatar=true;state.owned.ur1=2;state.cardLevels.ur1=3;state.owned[id]=1;state.settings.uiSounds=false;chooseHero(id)}""",id)
  p.evaluate("""()=>{const p=JSON.parse(localStorage.getItem(STORAGE_KEY));p.owned.c4=1;p.squadOrder=['c4','ur1'];localStorage.setItem(STORAGE_KEY,JSON.stringify(p))}""")
  p.reload()
  assert p.evaluate("!heroBy('c4') && !state.squadOrder.includes('c4') && heroBy('ur1').name==='Селена'")
  assert p.evaluate("state.favorite")==id and p.evaluate("state.owned.ur1===2&&state.cardLevels.ur1===3")
  p.locator('#lobby img.illustration').evaluate('e=>e.decode()')
  shot('1')
  p.locator('.nav-btn[data-tab=inventory]').click()
  p.locator('#searchInput').fill(name)
  card=p.locator('#inventoryGrid .fcard').first
  card.wait_for()
  assert name in card.get_attribute("aria-label")
  p.wait_for_function("() => {const e=document.querySelector('#inventoryGrid .portrait');return e && e.complete && e.naturalWidth>0}",timeout=12000)
  card.locator('img.portrait').evaluate('e=>e.decode()')
  shot('2')
  card.click()
  p.locator('.recto img.portrait').evaluate('e=>e.decode()')
  shot('3')
  assert p.locator('#cardModalContent .folio-head strong').inner_text()==name
  assert p.locator('.recto .cardTitle use').evaluate("e=>e.getBBox().width>0 && e.getBBox().width<=376")
  assert p.locator('#cardModalContent .folio-head strong,#cardModalContent .folio-head small,.ancestry').evaluate_all("els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)")
  assert p.locator('.verso img').get_attribute('src')=='art/backs/'+rank+'.webp'
  p.locator('[data-flip]').click()
  p.wait_for_timeout(330)
  assert '180deg' in p.locator('.slab').get_attribute('style')
  shot('4')
  p.locator('[data-flip]').click()
  p.wait_for_timeout(670)
  box=p.locator('.spinspace').bounding_box()
  x,y=box['x']+box['width']*.15,box['y']+box['height']*.5
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+box['width']*.7,y,steps=6);p.mouse.up()
  assert p.locator('[data-flip]').get_attribute('aria-pressed')=='true'
  p.locator('.ancestry').scroll_into_view_if_needed()
  shot('5')
  print(w,h,errors,p.locator('.folio-head strong,.folio-head small,.ancestry,.ancestry span').evaluate_all("els=>els.map(e=>[e.innerText,e.scrollWidth-e.clientWidth])"),flush=True)
  p.evaluate("hideModal('cardModal');switchTab('home');pickFavorite()")
  p.locator('.sample img').evaluate('e=>e.decode()')
  shot('6')
  p.evaluate("hideModal('cardModal');switchTab('kits');kitPickHero()")
  p.locator('#kgPeople .kgFace[alt="'+name+'"]').evaluate('e=>e.decode()')
  shot('7')
  p.evaluate("id=>{box35.close();fittingRoom(id)}",id)
  p.locator('.kgScene img.illustration').evaluate('e=>e.decode()')
  shot('8')
  p.evaluate("id=>{box35.close();state.squadOrder=[id,'ur1'];openBattlePrep('tower',1)}",id)
  shot('9')
  assert not errors,errors
  p.close()
  b.close()

with ThreadPoolExecutor(max_workers=4) as pool:
 list(pool.map(check,[(360,580),(390,844),(360,640),(430,932)]))
