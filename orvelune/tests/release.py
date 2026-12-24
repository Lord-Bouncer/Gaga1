"""Run from orvelune with a local server on port 8809."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    for filename, dev in [("template.html", True), ("index.html", os.getenv("TEST_BUILD")=="1"), ("template.html", False)]:
        page = browser.new_page(viewport={"width":360,"height":580})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**", lambda r: r.abort())
        if not dev and filename=="template.html":
            root = Path(os.environ["RELEASE_DIR"])
            for file in root.rglob("*"):
                if file.is_file():
                    page.route("**/"+str(file.relative_to(root)), lambda r, request, f=file: r.fulfill(path=f))
        page.goto("http://127.0.0.1:8809/"+filename)
        test = page.get_by_label("Тест", exact=True)
        assert test.count()==int(dev)
        if dev:
            test.click()
            page.locator("#cheatModal.open").wait_for()
            for _ in range(2):
                page.get_by_text("Получить карты с двумя обликами", exact=True).click()
            assert page.evaluate("[...soulForms.keys()].every(id=>state.owned[id]===1)")
            page.locator("#cheatModal").get_by_text("Закрыть", exact=True).click()
            page.evaluate("coastRun()")
            test.click()
            for code in ("train5k", "towerBoss"):
                page.locator(f'#cheatModal button[onclick*="{code}"]').click()
            page.locator("#cheatModal").get_by_text("Закрыть", exact=True).click()
            page.reload()
            assert page.evaluate("progress().train===5000 && state.tower.floor===10 && state.tower.coast.trail.length===9")
        else:
            assert page.evaluate("['applyCheat','openCheatModal','kitCheat','testWeaponGrant','testGuildLevel'].every(k=>!(k in window))")
        page.get_by_label("Настройки", exact=True).first.click()
        page.locator("#settingsModal.open").wait_for()
        assert not errors, errors
        print(filename, dev, "OK")
        page.close()
    browser.close()
