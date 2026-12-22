"""Run against the --test build on port 8808. Pass a screenshot directory."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page(device_scale_factor=1080/396,viewport=dict(width=396,height=720))
 p.set_default_timeout(5000)
 p.route("https://**",lambda r:r.abort())
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.goto('http://127.0.0.1:8808/')
 ev=p.evaluate
 p.on('pageerror',lambda e: print(e))
 ev("""()=>{state.settings.uiSounds=false;state.settings.music=false;
 for(const c of CARDS_DB)state.owned[c.id]=1
 state.tower.floor=5;state.tower.maxFloor=4;saveState();switchTab('battle');switchBattleTab('tower')}""")
 def snap(name):
  ev("document.fonts.ready")
  ev("""async()=>Promise.all([...document.querySelectorAll('#bStageEl img,.ascCanvas img')].map(i=>i.decode()))""")
  p.wait_for_timeout(240)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 def floor(f):
  ev("""f=>{state.tower.floor=f;state.tower.gift=3;state.tower.giftChapter=Math.ceil(f/10);ascentGo('map')}""",f)
 def check():
  assert ev("""[...document.querySelectorAll('.spirePortrait b,#bTopRibbon,.spireActions button,#bPotionBar button,#bPauseBtn,.spireRow .arena-card-box')].every(e=>{
   const r=e.getBoundingClientRect()
   return r.x>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&(!e.matches('.spirePortrait b,#bTopRibbon,.spireActions button')||e.scrollWidth<=e.clientWidth+2)
  })"""),ev("""[...document.querySelectorAll('.spirePortrait b,#bTopRibbon,.spireActions button,#bPotionBar button,#bPauseBtn,.spireRow .arena-card-box')].map(e=>[e.textContent,e.clientWidth,e.scrollWidth])""")
 def launch(f):
  floor(f)
  ev("openBattlePrep('tower',state.tower.floor);launchEliminationBattle();clearTimeout(battleTimer)")
  assert ev("document.querySelectorAll('#bEnemyRow .spirePortrait').length")==(1 if f%10==0 else 3)
 def close():
  ev('closeBattleModal()')
 ev("state.tower.floor=1;ascentGo('home')")
 snap('entry')
 for i in range(10):
  floor(i*10+2)
  snap('map'+str(i))
  for k in (1,5,10):
   launch(i*10+k)
   snap(('boss' if k==10 else 'elite' if k==5 else 'mob')+str(i))
   check()
   close()
 floor(26)
 snap('spring')
 floor(22)
 ev("openBattlePrep('tower',22)")
 snap('prep')
 ev("hideModal('prepModal')")
 for w,h in [(320,568),(360,580),(390,844),(430,932)]:
  p.set_viewport_size(dict(width=w,height=h))
  for f in (25,90):
   launch(f)
   snap(f'{w}-{f}')
   check()
   close()
 launch(22)
 p.click('#bPauseBtn')
 assert ev('battlePaused')
 p.click('#bPauseOverlay .btn-primary')
 ev('clearTimeout(battleTimer)')
 p.click('#bSpeedBtn')
 p.click('#bAutoBtn')
 assert ev('!battleAuto && state.battleSpeed===2')
 p.click('#bMyCard_1')
 assert ev('battle.selectedAllyIdx===1')
 ev("battle.turn='my';battle.waitingManual=true;updateBattleUI()")
 p.click('#bEnCard_2')
 p.wait_for_timeout(410)
 assert ev("battle.enemySquad[2].hp<battle.enemySquad[2].maxHp")
 close()
 assert not errors,errors
 print('Tower map and combat OK')
