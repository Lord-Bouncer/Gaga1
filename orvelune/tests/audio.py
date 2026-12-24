"""Run from orvelune after node build.mjs. Chromium runs the bundled game offline."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 errors=[]
 def route(r):
  u=urlparse(r.request.url)
  f=Path(u.path.lstrip('/'))
  if u.hostname=='localhost' and '..' not in f.parts and f.is_file() and f.suffix in ('.html','.css','.js','.webp','.svg','.png','.woff2','.mp3','.json'):r.fulfill(path=f)
  else:r.abort()
 p.route('**/*',route)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(10000)
 p.add_init_script("""window.played=[];
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  played.push(this.loop?'song':args[1])
  return start.apply(this,args)
 }""")
 p.goto('http://localhost/index.html')
 E=p.evaluate
 def shot(name):
  if os.getenv('SNAPS'):p.screenshot(path=os.environ['SNAPS']+'/'+name+'.png')
 def track(name):
  p.wait_for_function('t=>Steel.track===t',arg=name)
  assert not errors,errors
 def settings():p.locator('[aria-label="Настройки"]').first.click()
 def toggle(k):p.locator('.soundOptions [name='+k+']').click()
 def close():p.locator('#settingsModalContent > .btn-primary').click()
 def check(keys):
  E("played.length=0;Steel.ui('coin');Steel.play('hit1');Steel.pack('packPop')")
  p.wait_for_timeout(130)
  assert E('played')==[table[k] for k in keys],(E('played'),keys)
 table={i['id']:i['start'] for i in json.load(open('audio/lune/events.json'))}
 assert not E('played.length')
 settings();track('main')
 shot('sound')
 assert E("CARDS_DB.length>=40&&typeof applyCheat==='function'")
 check(['coin','hit1','packPop'])
 toggle('battleSounds');check(['coin','packPop'])
 toggle('packSounds');check(['coin'])
 toggle('uiSounds');check([])
 track('main')
 toggle('music');track('')
 toggle('battleSounds');check(['hit1'])
 toggle('music');track('main')
 toggle('soundEnabled');track('');check([])
 E("resetComfort()");assert p.locator('.soundOptions').count()==1
 p.reload()
 settings();p.wait_for_timeout(300)
 assert E("!played.length&&!state.settings.soundEnabled&&!state.settings.packSounds&&state.settings.battleSounds&&!state.settings.uiSounds")
 toggle('soundEnabled');track('main');check(['hit1'])
 toggle('uiSounds');toggle('packSounds')
 p.locator('[name=effectsVolume]').press('Home');check([])
 p.locator('[name=effectsVolume]').press('End')
 p.locator('[name=musicVolume]').press('Home');track('');check(['coin','hit1','packPop'])
 p.locator('[name=musicVolume]').press('End');track('main')
 close();p.reload()
 assert E("state.settings.musicVolume===100&&state.settings.effectsVolume===100")
 p.set_viewport_size(dict(width=320,height=568));settings();track('main');shot('compact')
 assert E("document.querySelector('.soundOptions').scrollWidth<=document.querySelector('.soundOptions').clientWidth+1")
 close()
 print('Mute, independent categories, volume, reset, reload OK',flush=True)
 E("switchTab('battle');switchBattleTab('tower')");track('tower')
 E("switchBattleTab('arena')");track('arena')
 assert p.locator('.ecTicket').count()==3
 p.locator('.ecFaces').last.click()
 assert p.locator('.rvUnit').count()==3
 p.locator('#ledgerBox header button').last.click()
 E("openBattlePrep('arena',2);launchEliminationBattle();toggleBattleAuto()")
 track('duel')
 p.locator('#ecStep').wait_for()
 E('played.length=0;eclipseStep()')
 p.wait_for_timeout(160)
 assert E('played.length>0')
 E("toggleBattlePause();surrenderBattle()");track('')
 assert E('played.includes('+str(table['lose'])+')')
 E("closeBattleModal()");track('arena')
 E("switchBattleTab('tower');openBattlePrep('tower',1,coastEncounter(coastRun(),1,0,0));launchEliminationBattle();toggleBattleAuto()")
 track('duel')
 E('executeBattleTurn();if(!battle.finished)surrenderBattle()')
 track('')
 E("closeBattleModal()");track('tower')
 E("switchTab('guild');raidPick();raidRun(true)");track('duel')
 E("box35.close()");track('main')
 E("switchTab('home')");track('main')
 E("switchTab('battle');switchBattleTab('arena');switchBattleTab('tower');switchTab('home')")
 p.wait_for_timeout(850);track('main')
 assert not errors,errors
 print('Music, arena, combat, tower, raid, rapid navigation OK')
