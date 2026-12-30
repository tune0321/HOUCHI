"""End-to-end smoke tests for a portable file or a production URL, using Python Playwright."""
from playwright.sync_api import sync_playwright
import sys
import shutil
import json

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width,height in [(1440,900),(390,844),(320,660)]:
        page=browser.new_page(viewport=dict(width=width,height=height),locale='ja-JP',is_mobile=width<600,has_touch=width<600)
        page.set_default_timeout(5500)
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.on('requestfailed',lambda req:errors.append(req.url[:100]))
        def click(text):
            page.get_by_text(text,exact=True).first.click()
        def check():
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), page.locator('body').inner_text()[:160]
            assert page.evaluate('Array.from(document.images).every(x=>!x.complete || x.naturalWidth>0)')
            assert not errors,errors
        def screenshot(key):
            check()
            if width!=320:
                page.screenshot(path=f'docs/{key}{width}.png')
        def save():
            return json.loads(page.evaluate("localStorage.getItem('eternal-tamer-v1')"))
        page.add_init_script("""let seed=142; Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)""")
        page.goto(url,wait_until="networkidle")
        page.locator('.start').wait_for()
        page.wait_for_timeout(400)
        screenshot('start')
        click('弓使い')
        page.get_by_label("プレイヤー名").fill("アルテナ")
        click("冒険を始める")
        page.locator('.arena').wait_for()
        click('ステージ選択')
        page.get_by_label('エリア').select_option('9')
        check()
        assert page.get_by_text('前ステージのクリアで解放').is_disabled()
        page.keyboard.press('Escape')
        click('設定')
        assert not page.get_by_text('開発用ツール').count()
        check()
        # Simulate an absence by advancing the wall clock before the next boot.
        page.add_init_script('''if (!sessionStorage.getItem("tested")) {
            sessionStorage.setItem("tested","1")
            const key="eternal-tamer-v1", s=JSON.parse(localStorage.getItem(key))
            s.last-=1200000
            localStorage.setItem(key,JSON.stringify(s))
        }''')
        page.reload(wait_until="networkidle")
        page.get_by_text('冒険に戻る').wait_for()
        check()
        assert save()['kills']>=100 and save()['unlocked']==1
        click('冒険に戻る')
        page.reload(wait_until="networkidle")
        assert not page.get_by_text('冒険に戻る').count()
        assert save()['time']<1250
        click('装備')
        click('おまかせ最強装備')
        assert any(save()['equipped'])
        page.locator('.tiles').first.locator('button:enabled').first.click()
        check()
        page.keyboard.press('Escape')
        click('孵化')
        page.locator('.tile').filter(has_text='一般の卵').first.click()
        check()
        if width==390:
            page.wait_for_timeout(2150)
            page.locator('.altar').scroll_into_view_if_needed()
            screenshot('eggs')
        click('一括孵化')
        click('演出スキップ')
        page.keyboard.press('Escape')
        assert len(save()['pets'])>=5
        click('モンスター')
        for _ in range(3):
            page.locator('button.tile').last.click()
            check()
            click('お供に編成')
        assert len(save()['party'])==3
        click('配合')
        for n in range(2):
            page.locator('.panel').first.locator('button.tile').nth(n).click()
        click('配合へ進む')
        check()
        click('キャンセル')
        before=len(save()['pets'])
        click('配合へ進む')
        click('2体を消費して配合')
        click('演出スキップ')
        assert len(save()['pets'])==before-1
        page.keyboard.press('Escape')
        click('図鑑')
        check()
        click('キャラクター')
        page.get_by_text('＋',exact=True).first.click()
        check()
        click('戦闘')
        page.wait_for_timeout(500)
        page.locator('.enemyName').first.wait_for()
        screenshot('battle')
        page.get_by_text('次へ ›').click()
        assert save()['stage']==1
        print('OK',width,'kills',save()['kills'],'party',save()['party'],flush=True)
        page.close()
    browser.close()
assert not errors,errors
