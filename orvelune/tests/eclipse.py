"""Integration checks from an orvelune working copy with Eclipse applied."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME","/usr/bin/chromium"),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844})
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 def route(r):
  f=Path(urlparse(r.request.url).path.lstrip('/'))
  if f.is_file() and f.suffix in ('.html','.css','.js','.webp','.svg','.png','.woff2','.mp3','.json'):r.fulfill(path=f)
  else:r.abort()
 p.route('**/*',route)
 p.goto('http://localhost/index.html')
 E=p.evaluate
 assert E('typeof applyCheat')=='function'
 print(E("""()=>{
 let seed=88,cases=0,rounds=0
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const lg of ARENA_LEAGUES) for(let phase=0;phase<4;phase++){
 const opps=PvPAdapter.getOpponents(phase,lg)
 for(const opp of opps) for(const n of [1,2,3]){
  function make(active){
   const a=opps[(phase+1)%3].squad.slice(0,n).map(enemy03),b=opp.squad.map(enemy03)
   setupTeam03(a,phase);setupTeam03(b)
   return {mySquad:a,enemySquad:b,round:1,cfg:{},trace:[],eclipse:active?{}:null}
  }
  const a=make(false),b=make(true)
  cases++
  while(a.round<=12&&alive03(a.mySquad).length&&alive03(a.enemySquad).length){
   const start=seed
   runRound03(a,rng);seed=start;runRound03(b,rng)
   const view=g=>JSON.stringify([g.trace.at(-1),g.mySquad.concat(g.enemySquad).map(f=>[f.hp,f.ward,f.damage,f.dead,f.weak,f.ult])])
   if(view(a)!==view(b))throw Error('combat changed')
   a.round++;b.round++;rounds++
  }
 }
 }
 return {cases,rounds}
}"""),flush=True)
 E("switchTab('battle');eclipseSelect(2);openBattlePrep('arena',2);pendingBattleConfig.rolls=Array(72).fill(.55);launchEliminationBattle();toggleBattleAuto()")
 p.locator('#ecStep').wait_for()
 assert E("state.arena.energy===5&&!!progress().pending")
 identity=E('[battle.cfg.opp.name,battle.cfg.opp.trophies,battle.cfg.opp.guild,battle.cfg.opp.avatarId]')
 p.reload()
 E("if(battleAuto)toggleBattleAuto()")
 p.locator('#ecStep').wait_for()
 assert identity==E('[battle.cfg.opp.name,battle.cfg.opp.trophies,battle.cfg.opp.guild,battle.cfg.opp.avatarId]')
 assert E('state.arena.energy===5')
 E("eclipseStep()")
 assert E("battle.eclipse.rounds[0].some(x=>x.name==='Фрея' && x.block===143 && x.loss===240)")
 E("for(let i=0;i<12&&!battle.finished;i++)eclipseStep()")
 assert E("battle.finished&&!progress().pending&&state.arena.energy===5&&progress().day.fights===1")
 before=E("[state.coins,state.arena.energy,state.arena.trophies,progress().day.fights]")
 E("retryLesson();clearTimeout(battleTimer);battleAuto=false;battle.waitingManual=true;for(let i=0;i<12&&!battle.finished;i++)eclipseStep();closeBattleModal()")
 assert before==E("[state.coins,state.arena.energy,state.arena.trophies,progress().day.fights]")
 p.reload()
 assert before==E("[state.coins,state.arena.energy,state.arena.trophies,progress().day.fights]")
 print('Resume, repeat, rewards, shield OK',flush=True)
 E("state.arena.energy=0;renderBattleHub()")
 assert p.locator('#ecReady').is_disabled()
 E("applyCheat('xp5k');applyCheat('unlockAll');state.settings.calm=true;state.arena.trophies=79;state.squadOrder=['f1','f2','f3'];for(const id of state.squadOrder)state.cardLevels[id]=100;renderBattleHub();openBattlePrep('arena',1);launchEliminationBattle();clearTimeout(battleTimer);battleAuto=false;battle.waitingManual=true;for(let i=0;i<12&&!battle.finished;i++)eclipseStep()")
 assert E("battle.finished&&getLeagueByTrophies().id===1&&document.querySelector('.ecVerdict').textContent.includes('Новая лига')&&byId('ecFx').childElementCount===0")
 E("closeBattleModal();state.arena.trophies=ARENA_LEAGUES.at(-1).min;state.squadOrder=['f1'];renderBattleHub();openBattlePrep('arena',2);launchEliminationBattle();toggleBattleAuto()")
 p.locator('#ecStep').wait_for()
 assert E("battle.mySquad.length===1&&document.querySelectorAll('.ecMy .ecUnit').length===1")
 E("toggleBattlePause();surrenderBattle();closeBattleModal();switchBattleTab('tower');switchBattleTab('arena')")
 assert E("!!byId('ecReady')")
 assert not errors,errors
 print('Energy, promotion, reduced motion, solo, top league, surrender, return from tower, test tools OK')
 p.wait_for_load_state('networkidle')
 p.locator('.ecFaces').first.click()
 assert p.locator('#ledgerBox').is_visible()
 p.locator('#ledgerBox header button').last.click()
 p.locator('#ecReady').click()
 p.locator('.ecScout').click()
 assert p.locator('#ledgerBox').is_visible()
 p.locator('#ledgerBox header button').last.click()
 p.locator('#prepModal .btn-challenge').click()
 p.locator('#bEndOverlay.show').wait_for(timeout=22000)
 p.get_by_role('button',name='По раундам').click()
 assert p.locator('#ledgerBox details').count()>0
 assert not errors,errors
 p.wait_for_load_state('networkidle')
 p.close()
 b.close()
 print('Opponent inspection, prep and final round journal OK')
