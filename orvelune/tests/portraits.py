"""Run from orvelune with a local server on port 8808. Write QA images to argv[1]."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.route('https://**',lambda r:r.abort())
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto('http://127.0.0.1:8808/')
 p.add_style_tag(content='*{animation:none!important;transition:none!important}')
 def rows(selector,kind):
  items=p.locator(selector)
  assert items.count()==35
  last=None
  for i in range(35):
   el=items.nth(i)
   y=el.evaluate('e=>e.getBoundingClientRect().top+e.closest("#inventoryGrid,.folio-scroll").scrollTop')
   if last==y:continue
   last=y
   el.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
   el.locator("img.portrait").evaluate("e=>e.decode()")
   box=el.bounding_box()
   p.screenshot(path=out/(prefix+kind+f'{i:02}.jpg'),clip=dict(x=0,y=box['y'],width=w,height=box['height']))
 assert p.evaluate("()=>{chooseHero('ur4');return state.favorite!=='ur4'}")
 p.evaluate("()=>{for(const c of CARDS_DB)state.owned[c.id]=1;state.settings.heroAvatar=true}")
 for w,h in [(360,580),(390,844),(360,640),(430,932)]:
  p.set_viewport_size(dict(width=w,height=h))
  for male in [False,True]:
   ids=p.evaluate("""male=>{
    for(const id of soulForms.keys())state.souls.forms[id]={male}
    applySouls();switchTab('inventory')
    return CARDS_DB.filter(c=>!male||c.male).map(c=>c.id)
   }""",male)
   prefix=str(h)+('m' if male else 'f')
   if h in [580,844]:
    p.evaluate("""async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#inventoryGrid img')].map(e=>{e.loading='eager';return e.decode()}))}""")
    rows("#inventoryGrid > [data-index]","cards")
   p.evaluate('id=>pickFavorite(id)',ids[0])
   p.evaluate("""async()=>{await Promise.all([...document.querySelectorAll('.choice img,.sample img')].map(e=>{e.loading='eager';return e.decode()}))}""")
   if h in [580,844]:
    p.screenshot(path=out/(prefix+'picker.jpg'))
    rows(".shelf .choice","shelf")
   for id in ids:
    result=p.evaluate("""async id=>{
     pickFavorite(id)
     const c=heroBy(id),key=c.male?id:c.art
     const choice=document.querySelector('.choice.current')
     const sample=document.querySelector('#cardModalContent .sample')
     const values=[]
     for(const [j,box] of [choice,sample].entries()){
      const img=box.querySelector('img');img.loading='eager';await img.decode()
      const a=img.getBoundingClientRect(),r=box.getBoundingClientRect(),label=box.querySelector('b')
      const [x,y]=faceAnchors[key].slice(2*j)
      const fx=(a.left+a.width*x/100-r.left)/r.width,fy=(a.top+a.height*y/100-r.top)/r.height
      if(a.left>r.left+2||a.right<r.right-2||a.top>r.top+2||a.bottom<r.bottom-2||label.scrollWidth>label.clientWidth+1||Math.abs(fx-.5)>.12||fy<.13||fy>.58||!label.innerText.includes(c.name))values.push([key,j,fx,fy,r.width,r.height,label.scrollWidth,label.clientWidth])
     }
     return values
    }""",id)
    if result:errors.append((prefix,result))
    if h in [580,844]:
     p.screenshot(path=out/(prefix+'-'+id+'.jpg'),clip=p.locator('.sample').bounding_box())
   p.evaluate("hideModal('cardModal')")
  print(h,errors[-3:],flush=True)
 assert not errors,errors[:10]
 b.close()
