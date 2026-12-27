"""Supply the local release bytes to a browser with networking disabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
release=Path(__file__).resolve().parents[1]/'dist/index.html'
with sync_playwright() as m:
    b=m.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'))
    ctx=b.new_context(offline=True,viewport=dict(width=1280,height=720))
    p=ctx.new_page()
    p.set_default_timeout(4200)
    requests=[];errors=[]
    def document(route):
        if route.request.url=='https://offline.invalid/game':
            route.fulfill(status=200,content_type='text/html; charset=utf-8',body=release.read_bytes())
        else:
            requests.append(route.request.url)
            route.abort()
    p.route('**/*',document)
    p.on('pageerror',lambda e:(errors.append(str(e)),print('error',e.stack,flush=True)))
    p.add_init_script('let x=123997; Math.random=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)')
    p.goto('https://offline.invalid/game')
    def click(key): p.locator(f'[data-act="{key}"]:visible').last.click()
    sizes=[(360,560),(360,640),(360,800),(412,915),(600,800),(800,600),(915,412),(1280,720),(1920,1080)]
    out=release.parents[1]/'screenshots'
    out.mkdir(exist_ok=True)
    def raw():return p.evaluate("localStorage.getItem('samgukji.life.v60.1')")
    def state():
        import json
        return json.loads(raw())['state']
    def resume():
        old=raw()
        p.reload()
        click('slots')
        click('load:1')
        assert raw()==old
    p.wait_for_timeout(350)
    def go(*keys):
        for k in keys:
            click(k)
            p.wait_for_timeout(430)
    def close():
        if p.locator('dialog[open]').count():go('close')
    def snap(tag):
        p.screenshot(path=out/f'{tag}.png')
    def trace():
        s=state()
        print('TURN',s['turn'],s['phase'],s['card'],s['fid'],(s.get('war') or {}).get('stage'),s['log'][0]['choice'] if s['log'] else '-',flush=True)
        if p.locator('#warning').is_visible(): print('SAVE WARNING',p.locator('#warning').inner_text());errors.append('warning')
    p.set_viewport_size(dict(width=412,height=915))
    go('new','xiapi','confirm','hall','run:court:yes','hall','run:court:work')
    for _ in range(4):
        close()
        if state()['showCard']:go('backHub')
        go('home5','health','do:rest::')
    close()
    if state()['showCard']:go('backHub')
    go('hall','run:court:yes','hall','run:court:work','run:war:0','run:war:2')
    for i in range(40):
        trace()
        scope='dialog[open]' if p.locator('dialog[open]').count() else 'body'
        print(p.locator(scope).inner_text()[:400],flush=True)
        print(p.locator(scope+' [data-act]:visible:enabled').evaluate_all("(arr)=>arr.map(a=>a.dataset.act).join(' ')"),flush=True)
        cmd=input('선택 ')
        if cmd=='end':break
        if cmd=='reload':close();resume()
        elif cmd=='snap':snap('walk'+str(i))
        else:go(*cmd.split())
    print('errors',errors,'requests',requests)
    assert not errors and not requests
    b.close()
