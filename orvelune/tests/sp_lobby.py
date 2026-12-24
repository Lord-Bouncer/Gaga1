from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page(reduced_motion="reduce");p.route('https://**',lambda route:route.abort());p.set_default_timeout(4000)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 p.goto(os.getenv('LOBBY_URL','http://127.0.0.1:8808/'))
 js=p.evaluate
 js("Object.assign(state.owned,{sp1:2,sp2:2,sp3:2,sp4:2,sp5:2});state.settings.uiSounds=false;state.level=10")
 for w,h in [(320,568),(360,800),(390,844),(430,932),(360,580),(375,667),(412,915),(360,870)]:
  p.set_viewport_size(dict(width=w,height=h))
  for i,(id,m) in enumerate([('sp1','false'),('sp1','true'),('sp2','false'),('sp2','true'),('sp3','false'),('sp3','true'),('sp4','false'),('sp4','true'),('sp5','false'),('sp5','true')]):
   js("state.souls.forms['%s']={male:%s};applySouls();chooseHero('%s')"%(id,m,id))
   js("Promise.all(Array.from(document.querySelectorAll('#lobby img'),im=>im.decode()))")
   paths=js("[document.querySelector('#lobby .scene img').src,cardImage(favorite(),true),cardImage(favorite(),false)]")
   assert len(set(paths))==3
   rect=p.locator('#lobby .scene img').bounding_box()
   assert abs(rect['x']+rect['width']/2-w/2)<1,(w,h,i,rect)
   assert 'spHome3' in paths[0]
   assert js("""()=>{const el=document.querySelector('#lobby .scene img'),s=getComputedStyle(el),a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();return s.maskImage==='none'&&s.filter==='none'&&s.objectFit==='cover'&&getComputedStyle(el.parentElement,'::after').content==='none'&&a.width===b.width&&a.height===b.height}""")
   if i==1:
    imageHeight=max(rect['height'],rect['width']*1.5)
    assert rect['y']+imageHeight*.68-.2*(imageHeight-rect['height'])<p.locator('.treasury').bounding_box()['y'],(w,h,rect)
   assert js("document.querySelector('#lobby .scene img').naturalWidth")>=941
   p.locator('#lobby').screenshot(path=out/f'h{h}-{i}.jpg')
   js("openCardModal('%s')"%id)
   p.locator('#cardModalContent .fcard').first.wait_for()
   js("document.querySelector('#cardModalContent .fcard img.portrait').decode()")
   assert js("document.querySelector('#cardModalContent .fcard img.portrait').naturalWidth")>=1024
   cr=p.locator('#cardModalContent .fcard').first.bounding_box()
   assert abs(cr['x']+cr['width']/2-w/2)<2,(w,h,i,cr)
   p.wait_for_timeout(300)
   p.locator('#cardModalContent .fcard').first.screenshot(path=out/f'c{h}-{i}.jpg')
   js("hideModal('cardModal')")
  print(h,flush=True)
 assert not errors,errors
