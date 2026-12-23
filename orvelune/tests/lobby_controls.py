"""Run against the --test build on port 8808. Pass a screenshot directory."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=360,height=580))
 p.set_default_timeout(5000)
 p.route("https://**",lambda r:r.abort())
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.goto(os.getenv('LOBBY_URL','http://127.0.0.1:8808/'))
 ev=p.evaluate
 ev("""()=>{state.settings.uiSounds=false;state.settings.music=false;
 for(const c of CARDS_DB)state.owned[c.id]=1
 state.favorite='f1';saveState();renderActiveView()}""")
 def shot(name):
  ev("document.fonts.ready")
  if not name[0].isdigit():p.wait_for_timeout(300)
  p.screenshot(path=out/(name+'.jpg'),quality=85)
 ev("state.souls.forms.sp1={male:true};applySouls();chooseHero('sp1');saveState()")
 tab=p.locator('.plateTab')
 assert tab.get_attribute('aria-expanded')=='false'
 tab.click()
 p.reload()
 assert tab.get_attribute('aria-expanded')=='true'
 p.locator('.heroPlate').click()
 ev("hideModal('cardModal')")
 tab.click()
 p.wait_for_timeout(350)
 assert ev("document.querySelector('.heroPlate').getBoundingClientRect().right<1")
 assert tab.bounding_box()['width']>=44
 ev("state.souls.forms.sp1={male:false};applySouls();chooseHero('sp1')")
 assert tab.get_attribute('aria-expanded')=='true'
 cases=ev("[...CARDS_DB.map(c=>[c.id,false]),...[...soulForms.keys()].map(id=>[id,true])]")
 assert len(cases)==45
 for w,h in [(360,580),(390,844),(430,932),(360,640)]:
  p.set_viewport_size(dict(width=w,height=h))
  for i,case in enumerate(cases):
   ok=ev("""async ([id,male])=>{
    if(soulForms.has(id))state.souls.forms[id]={male}
    applySouls();localStorage.setItem(plateKey(heroBy(id)), "open");state.roulette.lastSpinDate='';chooseHero(id)
    await Promise.all([...document.querySelectorAll('#lobby img')].map(img=>img.decode()))
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const plate=rect('.heroPlate img'),heart=rect('.heroPlate+button'),wheel=rect('#wheelShortcut')
    const visible=plate.x>=0&&plate.width>100&&plate.right<heart.left&&heart.right<=innerWidth&&
      heart.width>40&&heart.bottom<innerHeight&&plate.bottom<innerHeight&&wheel.width>0&&
      wheel.bottom<plate.top&&favorite().id===id&&!!favorite().male===male
    state.roulette.lastSpinDate=getTodayStr();renderTopbarAndIdle()
    const hidden=rect('#wheelShortcut').width===0
    state.roulette.lastSpinDate='';renderTopbarAndIdle()
    return visible&&hidden&&rect('#wheelShortcut').width>0
   }""",case)
   assert ok,(w,h,case)
   shot(f'{h}-{i:02}')
  print('45 forms',w,h,flush=True)
  ev("pickFavorite()")
  shot(f'picker-{h}')
  assert ev("Array.from(document.querySelectorAll('.choice b')).every(x=>x.scrollWidth<=x.clientWidth)")
  ev("hideModal('cardModal')")
 p.set_viewport_size(dict(width=360,height=580))
 ev("pickFavorite()")
 assert ev("lobbyChoices()[0].rank==='SP'")
 for i in [2,3]:
  p.locator('.pinHero').nth(i).click()
 ids=ev("state.lobbyPins")
 assert len(ids)==2
 p.locator('.rankToggle').click()
 assert ev("lobbyChoices()[2].rank==='F'")
 shot('pins')
 p.reload()
 assert ev("state.lobbyAscending && favorite().id==='ur1'")
 assert ev("lobbyChoices().slice(0,2).map(x=>x.id)")==ids
 ev("pickFavorite()")
 p.locator('.pinHero').first.click()
 assert ev('state.lobbyPins')==ids[1:]
 ev("hideModal('cardModal');state.coins=100000;kitGrant(kitBy.get('abyss4'));kitBook(kitBy.get('abyss4')).duplicates=36;kitDetail('abyss4:0','ur1')")
 def spend():
  ev("void kgSpend('raise','abyss4:0','ur1',false)")
  p.locator('#gameQuestion').wait_for()
 spend()
 shot('upgrade')
 p.keyboard.press('Escape')
 assert ev("box35.open && kitCopy('abyss4:0').stars===1")
 spend()
 p.locator('#gameQuestion [type=submit]').click()
 p.wait_for_function("kitCopy('abyss4:0').stars===2")
 assert ev("kitBook(kitBy.get('abyss4')).duplicates===35 && state.coins===98400")
 ev("box35.close();void gameQuestionBox('Введите название','input').then(x=>window.reply=x)")
 p.locator('#gameQuestion input').fill('Орден')
 p.locator('#gameQuestion [type=submit]').click()
 p.wait_for_function("window.reply==='Орден'")
 ev("void gameQuestionBox('Сообщение','notice')")
 assert not p.locator('#gameQuestion [type=button]').is_visible()
 p.locator('#gameQuestion [type=submit]').click()
 ev("openRouletteModal();spinDailyRoulette()")
 p.wait_for_function("!isBusy&&!canSpinRoulette()",timeout=8000)
 assert not p.locator('#wheelShortcut').is_visible()
 assert not errors,errors
 print('pins, rank order, persistence, native dialog isolation, upgrade, wheel OK')
