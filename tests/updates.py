"""Test the loot panel, secret recipe, board, and dev-only timer on local Vite."""
from playwright.sync_api import sync_playwright
import shutil
import sys
import json

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5173/'
errors = []
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(locale='ja-JP', viewport={'width':390,'height':844},
                            is_mobile=True,has_touch=True)
    page.set_default_timeout(8500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    def shot(name):
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert page.evaluate('Array.from(document.querySelectorAll("dialog")).every(x=>x.scrollWidth<=x.clientWidth)')
        assert not errors,errors
        page.screenshot(path=f'docs/{name}390.png')
    def click(name):
        page.get_by_text(name,exact=True).first.click()
    def save():
        return json.loads(page.evaluate("localStorage.getItem('eternal-tamer-v1')"))
    page.goto(url,wait_until='networkidle')
    page.get_by_label('プレイヤー名').fill('アルテナ')
    click('冒険を始める')
    page.locator('.drop-banner').first.wait_for(timeout=16000)
    page.wait_for_timeout(450)
    assert page.locator('.drop-history .drop-line').count()>0
    shot('drop')
    click('設定')
    for species in ['4','0']:
        page.get_by_label('モンスター選択').select_option(species)
        click('モンスター付与')
    click('卵10個付与')
    page.get_by_label('付与ステージ').select_option('22')
    page.get_by_label('卵の種類').select_option('1')
    click('卵10個付与')
    click('配合')
    for n in [0,1]:
        page.locator('button.tile').nth(n).click()
    row=page.locator('.candidates')
    assert '桜花うさぎ' not in row.inner_text() and 'シークレット' in row.inner_text()
    assert row.locator('.mini').first.locator('img').count()==0
    assert '20%' in row.locator('.mini').first.inner_text()
    page.get_by_text('配合へ進む').scroll_into_view_if_needed()
    page.wait_for_timeout(2200)
    shot('secrets')
    click('配合へ進む')
    page.evaluate('window.wasRandom = Math.random; Math.random=()=>.01')
    click('2体を消費して配合')
    page.evaluate('Math.random=window.wasRandom')
    page.locator('.board').wait_for()
    page.wait_for_timeout(2190)
    shot('fusion')
    page.locator('.born').wait_for()
    page.wait_for_timeout(600)
    assert '桜花うさぎ' in page.locator('dialog').inner_text()
    assert '2段階昇格' in page.locator('dialog').inner_text()
    shot('birth')
    page.keyboard.press('Escape')
    click('孵化')
    total=sum(save()['eggs'].values())
    page.get_by_text('すべての卵を一括孵化').click()
    page.wait_for_timeout(2130)
    shot('board')
    click('演出スキップ')
    assert len(save()['pets'])>=total+1
    assert len(save()['pets'])==page.locator('.born .detail').count()+1
    page.keyboard.press('Escape')
    click('設定')
    page.get_by_label('戦闘速度').select_option('2')
    click('放置10倍速 OFF')
    start=save()['time']
    page.wait_for_timeout(1150)
    click('今すぐ保存')
    elapsed=save()['time']-start
    assert 7<=elapsed<=19,elapsed
    page.add_init_script('''const key="eternal-tamer-v1", s=JSON.parse(localStorage.getItem(key))
      s.last-=60000
      localStorage.setItem(key,JSON.stringify(s))''')
    page.reload(wait_until='networkidle')
    page.get_by_text('冒険に戻る').wait_for()
    assert '×10' in page.locator('dialog').inner_text()
    print(page.locator('.vista').inner_text(),flush=True)
    assert 600<=save()['time']-start<660
    shot('dev')
    click('冒険に戻る')
    click('設定')
    click('放置10倍速 ON')
    assert page.get_by_label('戦闘速度').input_value()=='0'
    assert not errors, errors
    print('Verified loot, secret, promoted fusion, all eggs, ×10 live and offline.')
    browser.close()
