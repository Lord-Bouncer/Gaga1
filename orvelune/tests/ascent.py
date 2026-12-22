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
 p.goto('http://127.0.0.1:8808/')
 ev=p.evaluate
 p.on('pageerror',lambda e: print(e))
 ev("""()=>{state.settings.uiSounds=false;state.settings.music=false;
 for(const c of CARDS_DB)state.owned[c.id]=1
 state.tower.floor=5;state.tower.maxFloor=4;saveState();switchTab('battle');switchBattleTab('tower')}""")
 def shot(name):
  ev("document.fonts.ready")
  p.wait_for_timeout(240)
  p.screenshot(path=out/(name+'.jpg'),quality=85)
 click=p.click
 def visible():
  assert ev("""[...document.querySelectorAll('.ascCanvas button')].every(b=>{
    const r=b.getBoundingClientRect()
    return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })""")
 for w,h in [(320,568),(360,580),(430,932),(390,795)]:
  p.set_viewport_size(dict(width=w,height=h))
  ev("state.tower.gift=0;ascentGo('home')")
  shot(str(w)+'home');visible()
  click('.ascIntro button')
  shot(str(w)+'gift');visible()
  for i in [3,1,2]:
   click(f'.ascDeck button:nth-child({i})')
   assert ev('ascentChoice')==i
  click('.ascAccept')
  shot(str(w)+'map');visible()
 click('.ascTeam button:last-child')
 click('.ascSquad [aria-pressed=true] >> nth=0')
 click('.ascSquad>button')
 assert ev('getTopSquad().length')==2
 click('.chest.ready')
 click('#gameQuestion [type=button]')
 assert ev('state.tower.floor')==5
 def accept(node):
  click(node)
  click('#gameQuestion [type=submit]')
  p.wait_for_timeout(120)
 accept('.chest.ready')
 assert ev('state.tower.floor')==6
 accept('.spring.ready')
 assert ev('state.tower.spring')==1
 click('.mystery.ready')
 click('.ascOptions [value=safe]')
 p.wait_for_timeout(120)
 assert ev('state.tower.floor')==8
 p.reload()
 ev("switchTab('battle');switchBattleTab('tower');ascentGo('map')")
 assert ev("ascentGift()===2 && state.tower.spring===1 && state.tower.floor===8")
 def fight():
  click('.ascNode.ready.fight,.ascNode.ready.boss')
  click('#prepModal .btn-challenge')
  ev('clearTimeout(battleTimer)')
 def end(win):
  if win:ev('battle.enemySquad.forEach(f=>f.dead=true)')
  ev("finishBattle();closeBattleModal()")
 fight()
 assert ev("battle.mySquad.every(f=>f.ward>=f.maxHp*.29)")
 end(False)
 assert ev("state.tower.floor===8&&state.tower.spring===1&&ascentGift()===2")
 fight();end(True)
 assert ev('state.tower.spring===0 && state.tower.floor===9')
 fight();end(True)
 shot('boss')
 fight();end(True)
 assert ev('!ascentGift()&&state.tower.floor===11')
 click('.ascIntro button')
 ev("byId('toast').classList.remove('show')")
 shot('forest')
 fight();end(True)
 click('.ascDeck button:nth-child(3)')
 click('.ascAccept')
 fight()
 assert ev('battle.mySquad.every(f=>f.ult>=35)')
 end(False)
 ev("state.settings.calm=true;state.tower.floor=101;ascentGo('map')")
 assert ev("!ascentGift() && !document.querySelector('.ascSpark')")
 shot('one')
 fight()
 ev("battle.mySquad.forEach(f=>f.power=1);battle.turn='my';executeBattleTurn()")
 p.wait_for_timeout(500)
 assert ev("battle.enemySquad.some(f=>f.hp<f.maxHp)")
 end(True)
 click('.ascDeck button:nth-child(1)')
 click('.ascAccept')
 fight()
 ev("battle.mySquad.forEach(f=>f.hp=1);battle.turn='my';executeBattleTurn()")
 p.wait_for_timeout(500)
 assert ev('battle.mySquad.some(f=>f.hp>1)')
 end(False)
 for f in range(1,101):
  ev("f=>{state.tower.floor=f;state.tower.giftChapter=Math.ceil(f/10);state.tower.gift=2;ascentGo('map')}",f)
  visible()

 click('.ascBack')
 click('.ascBack')
 assert ev("state.battleTab==='arena'")
 assert not errors,errors
 print('Tower QA OK')
