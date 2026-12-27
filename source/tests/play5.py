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
    def sweep(tag):
        for w,h in sizes:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(240)
            p.screenshot(path=out/f'{tag}-{w}x{h}.png')
            bad=p.evaluate("""()=>{let problems=[];
            for(const el of document.querySelectorAll('.moves button:enabled,.orders button:enabled,.actionseal,.autos button,.actions button:enabled,.where41')){
             if(modal.open)continue;
             const r=el.getBoundingClientRect();
             if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==el)problems.push('hit '+el.dataset.act);
            }
            for(const el of document.querySelectorAll('dialog[open] .warbuttons button')){
              const r=el.getBoundingClientRect();
              if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==el||r.bottom>document.querySelector('.dialog-foot').getBoundingClientRect().top||el.scrollWidth>r.width+1)problems.push('war '+el.dataset.act)
            }
            for(const el of document.querySelectorAll('.city41,.dialog-foot,.dialog-head,.autos,.actionseal,.profile,.where41,.actions')){
              const r=el.getBoundingClientRect();if(!r.height||r.bottom>innerHeight+.1||r.top<0)problems.push(el.className+' not visible');
            }
            for(const el of document.querySelectorAll('dialog[open] .control5 button,dialog[open] .board5')){
             const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth||el.scrollWidth>r.width+2||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))problems.push('grid '+el.dataset.act)
            }
            const box=document.querySelector('.match');
            if(box)for(const el of box.children){const r=el.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.height&&(r.top<b.top||r.bottom>b.bottom))problems.push(el.className+' beyond match')}
            for(const el of document.querySelectorAll('.actionseal,.letter,.autos button,.where41,.actions button,.actions,.story,.orders button,.bottom button,.numbers .stat,.match>*,.duelist,.moves button,.vitals,.dialog-head,.dialog-foot,dialog[open]')) {
             let r=el.getBoundingClientRect();
             if(r.height&&(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2))problems.push(el.className+' '+el.textContent.slice(0,16))
            }
            for(const k of ['.scrollpaper','.match','.arena','.journey','.central']){
             let l=document.querySelector(k);if(!l)continue;
             let a=[...l.children].filter(x=>!x.matches("svg.vista")).map(x=>x.getBoundingClientRect()).filter(r=>r.height);
             for(let i=1;i<a.length;i++)if(a[i].top<a[i-1].bottom-1&&a[i].left<a[i-1].right)problems.push(k+' overlap')
            }
            return problems}""")
            if bad:print(tag,w,h,bad,flush=True);errors.append([tag,w,h,bad])
        p.set_viewport_size(dict(width=412,height=915))
        print(tag,'checked',flush=True)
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
    snap('title')
    go('new','xiapi','confirm')
    sweep('life')
    go('hall');snap('orders')
    go('run:court:yes');trace()
    go('hall','run:court:work');trace()
    for _ in range(7):
        if (state()['realm']['order'] or {}).get('story')=='h_lu':break
        close()
        if state()['showCard']:go('backHub')
        go('home5','health','do:rest::');trace()
    close()
    if state()['showCard']:go('backHub')
    assert state()['realm']['order']['story']=='h_lu'
    snap('call')
    go('map');snap('map5')
    close()
    go('hall');snap('siegeCall')
    go('run:court:yes','hall','run:court:work');trace()
    go('run:war:0');trace()
    snap('ready')
    go('run:war:3');trace()
    sweep('grid')
    go('group52:0' if state()['war']['grid'].get('detail') else 'group52:2','move5:3','ok5');trace()
    close();resume()
    go('army');trace();snap('round')
    go('group52:2' if state()['war']['grid'].get('detail') else 'group52:0','move5:0')
    cell=p.evaluate('''()=>{const s=JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state;return SG.choice51(s,0)[0]}''')
    if cell is not None:
        go(f'tile:{cell}','ok5')
    trace()
    go('skip5','instant5');trace()
    snap('result')
    go('run:war:0','run:war:0');trace()
    snap('report5')
    close();snap('destiny')
    if state()['card']=='fall':
        go('choose:0');trace()
    print('story',state()['realm']['history']['h_lu'],state()['realm']['reports'][0],flush=True)
    print('requests',requests,'errors',errors,flush=True)
    assert not requests and not errors
    b.close()
