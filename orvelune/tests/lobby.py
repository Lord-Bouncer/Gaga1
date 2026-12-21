from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page();p.route('https://**',lambda route:route.abort());p.set_default_timeout(5000)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.goto('http://127.0.0.1:8808/')
 p.evaluate("""()=>{state.favorite='a4';state.owned.a4=2;state.squadOrder=['a4','ur1'];saveState()}""")
 p.reload()
 assert p.evaluate("!state.favorite && !state.squadOrder.includes('a4') && !heroBy('a4') && !heroBy('c4') && !('a4' in state.owned)")
 def shot(key):
  p.evaluate("document.fonts.ready");p.wait_for_timeout(420);p.screenshot(path=str(out/(str(h)+'-'+key+'.jpg')),quality=95)
 for w,h in [(360,580),(360,640),(390,844),(430,932)]:
  p.set_viewport_size(dict(width=w,height=h))
  for id in ['f1','a2','ur2','ur1','d5','s4']:
   r=p.evaluate("""async id=>{state.owned[id]=1;state.souls.forms[id]={male:true};applySouls();chooseHero(id);const img=document.querySelector('#lobby img.illustration');await img.decode();return [getComputedStyle(img).filter,getComputedStyle(img.parentElement,'::after').backgroundImage,getComputedStyle(img).opacity]}""",id)
   if id in ['f1','a2','ur2']:
    assert r==['none','none','1'],r
    assert p.evaluate("""()=>{const img=document.querySelector('#lobby .soulArt');state.settings.brightness=55;applyComfort();const ok=getComputedStyle(img).filter==='none'&&getComputedStyle(img.parentElement,'::after').content==='none';delete state.settings.brightness;applyComfort();return ok}""")
   print(w,h,id,r[0],flush=True)
   shot(id)
   if id=='ur2':
    assert p.evaluate("heroBy('ur2').name==='Никт' && !soulSearch(heroBy('ur2')).includes('Нект')")
    p.locator('.heroPlate').click()
    assert p.locator('#cardModalContent .folio-head strong').inner_text()=='Никт'
    p.locator('.recto img.cardTitle').evaluate('e=>e.decode()')
    shot('nikt-card')
    p.locator('#cardModalContent .dismiss').click()

  p.evaluate("""()=>{delete state.owned.d5;state.favorite='ur1';renderLobby()}""")
  p.locator('.touchHero').click()
  assert p.locator('.choice',has_text='Меркатия').count()==0
  p.locator('#cardModalContent .dismiss').click()
  assert p.evaluate("()=>{chooseHero('d5');return state.favorite==='ur1'&&!state.owned.d5}")
  p.evaluate("state.owned.d5=1")
  p.locator('.touchHero').click()
  shot('picker')
  p.locator('.choice',has_text='Меркатия').click()
  shot('preview')
  p.locator('#cardModalContent .btn-primary').click()
  p.reload()
  assert p.evaluate("state.owned.d5===1 && !heroBy('a4') && favorite()?.id==='d5'")
  shot('saved')

 print(errors);assert not errors
 b.close()
