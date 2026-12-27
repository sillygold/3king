"""Smoke test the unpacked, standalone HTML including localStorage on file://."""
import os,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'dist/index.html').as_uri()
with sync_playwright() as m:
    b=m.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'))
    ctx=b.new_context(offline=True,has_touch=True,is_mobile=True,viewport={'width':360,'height':640})
    p=ctx.new_page()
    errors=[]
    origin='file://'
    if '--offline-origin' in sys.argv:
        source=Path(__file__).resolve().parents[1]/'dist/index.html'
        origin='offline test origin'
        url='https://offline.invalid/standalone'
        p.route(url,lambda route:route.fulfill(status=200,body=source.read_bytes(),content_type='text/html; charset=utf-8'))
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url[:100]) if r.url.startswith('http') and r.url!=url else None)
    p.set_default_timeout(8000)
    p.goto(url)
    def tap(k):
        p.locator(f'[data-act="{k}"]:visible').last.tap()
    tap('new')
    assert p.locator('#kind').input_value()=='full'
    tap('start')
    tap('confirm')
    def saved():return p.evaluate("localStorage.getItem('samgukji.life.v60.1')")
    v=saved()
    assert json.loads(v)['version']==56
    p.reload()
    tap('slots')
    tap('load:1')
    assert saved()==v
    if p.locator('[data-act=map]').count():
        tap('map')
        assert p.locator('#roads g[data-city]').count()==72
        tap('close')
    assert not errors,errors
    print(origin,'touch, full random, start, slot 1 after reload, no external requests OK',b.version)
    b.close()
