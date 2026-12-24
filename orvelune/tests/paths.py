"""Serve the --test build on port 8808. Run with CHROME set to Chromium."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("https://**", lambda r: r.abort())
    page.goto("http://127.0.0.1:8808/?coast=1")
    page.set_default_timeout(3000)
    ev = page.evaluate
    ev("state.settings.uiSounds=false;state.settings.music=false")
    page.wait_for_selector(".paths")
    ev("document.fonts.ready")
    page.wait_for_timeout(600)
    for w,h in [(320,568),(360,580),(390,800),(430,932)]:
        page.set_viewport_size(dict(width=w,height=h))
        for step in range(10):
            ev("""n=>{
                state.tower.floor=10
                state.tower.gift=2
                state.tower.giftChapter=1
                coastRun().trail=[0,0,0,1,1,1,2,2,2].slice(0,n)
                ascentGo('map')
            }""", step)
            assert page.locator('.paths .live').count() == (3 if step in (0,3,6) else 1)
            assert ev("""[...document.querySelectorAll('.ascCanvas button:enabled')].every(b=>{
                const r=b.getBoundingClientRect()
                const at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
                if(!b.contains(at)) throw Error(b.outerHTML+" covered by "+at?.className)
                return true
            })"""), (w,step)
        page.click('.paths nav button:first-child')
        assert page.locator('.paths .live').count()==0
        page.click('.coastExit')
        page.click('.coastExit')
        page.click('.coastDialog button:last-child')
        assert ev('coastRun().trail.length')==9
        ev("state.tower.floor=2;state.tower.gift=0;ascentGo('map')")
        page.click('.ascDeck button:last-child')
        page.click('.ascAccept')
        assert ev('ascentGift()')==3
    assert not errors, errors
    browser.close()
    print("OK: 4 viewports, 10 route states, preview, Regent, gift")
