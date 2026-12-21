"""Run against the --test build served on localhost:8808, pass screenshot directory."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import sys,os
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
def check(size):
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
  w,h=size
  p=b.new_page(viewport=dict(width=w,height=h));p.set_default_timeout(10000)
  p.route('https://**',lambda r:r.abort())
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
  p.goto('http://127.0.0.1:8808/')
  p.get_by_label('Тест',exact=True).click()
  p.get_by_text('Получить карты с двумя обликами',exact=True).click()
  p.locator('#cheatModal').get_by_text('Закрыть',exact=True).click()
  p.evaluate("state.settings.heroAvatar=true;state.settings.uiSounds=false")
  for id,name in [('f4','Рунар'),('d4','Виан'),('ur1','Селерион')]:
   def shot(key):
    p.wait_for_timeout(300)
    p.screenshot(path=out/f'{h}-{id}-{key}.jpg',quality=92)
   p.evaluate('id=>{chooseHero(id);openCardModal(id)}',id)
   p.locator('.soulEntry').click()
   p.locator('.soulOption').last.click()
   p.locator('.soulOption img.cardTitle').evaluate('e=>e.decode()')
   shot(1)
   assert p.locator('#soulBox section').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
   p.get_by_text('Просмотр в лобби ›',exact=True).click()
   assert id+'-home.webp' in p.locator('.soulScene img').get_attribute('src')
   p.get_by_text('К выбору',exact=True).click()
   p.locator('#soulBox footer .btn-primary').click()
   p.locator('#soulBox footer .btn-primary').click()
   p.wait_for_function("id=>heroBy(id).male===true",arg=id)
   p.locator('.recto img.portrait').evaluate('e=>e.decode()')
   assert p.locator('#cardModalContent .folio-head strong').inner_text()==name
   shot(2)
   p.reload()
   assert p.evaluate("id=>state.favorite===id&&heroBy(id).male&&state.owned[id]===1",id)
   p.locator('#lobby img.soulArt').evaluate('e=>e.decode()')
   assert p.evaluate("""()=>{const e=document.querySelector('#lobby img.soulArt'),r=e.getBoundingClientRect(),a=e.parentElement.getBoundingClientRect();return getComputedStyle(e).filter==='none'&&r.width>=a.width-1&&r.height>=a.height-1}""")
   shot(3)
   p.evaluate('pickFavorite()')
   p.locator('.choice.current img').evaluate('e=>e.decode()')
   assert p.locator('.choice.current b').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
   shot(4)
   p.evaluate("hideModal('cardModal');switchTab('inventory')")
   p.locator('#searchInput').fill(name)
   p.locator('#inventoryGrid img.portrait').first.evaluate('e=>e.decode()')
   shot(5)
   p.evaluate("switchTab('kits');kitPickHero()")
   p.locator('#kgPeople .kgFace[alt="'+name+'"]').evaluate('e=>e.decode()')
   shot(6)
   p.evaluate('id=>{box35.close();fittingRoom(id)}',id)
   p.locator('.kgScene img.illustration').evaluate('e=>e.decode()')
   shot(7)
   p.evaluate("id=>{box35.close();switchTab('home');openCardModal(id)}",id)
   p.locator('.soulEntry').click()
   p.locator('.soulOption').first.click()
   p.locator('#soulBox footer .btn-primary').click()
   p.locator('#soulBox footer .btn-primary').click()
   p.wait_for_function("id=>heroBy(id).male===false",arg=id)
   p.evaluate("hideModal('cardModal')")
   assert not errors,errors
   print(w,h,name,'OK',flush=True)
  b.close()
with ThreadPoolExecutor(max_workers=4) as pool:
 list(pool.map(check,[(360,580),(360,640),(390,844),(430,932)]))
