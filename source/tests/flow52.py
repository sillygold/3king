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
    import json
    def size(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(140)
    def snap(tag):
        p.screenshot(path=out/f'{tag}.png')
    def load():
        p.reload()
        click('slots')
        click('load:1')
        p.wait_for_timeout(310)
    def fixture(tag):
        p.evaluate("""tag=>{
         const g=SG,s=g.create({kind:'direct',id:'dong',era:190},()=>.43);s.age=20;s.showCard=true;
         if(tag==='fire'){
          g.post(s,'낙양');s.turn=1;s.seen.h_league=0;s.card='c3_h190_luoyang';
         }
         if(tag==='two'){s.card='c_food'}
         if(tag==='study'){s.showCard=false;s.seen.h_league=0;s.card='quiet';s.talent='평범한 재능';s.stats.int=42;s.xp.int=43;}
         if(!g.validate(s)||!g.vault(localStorage).save(1,s))throw Error(tag+' invalid');
        }""",tag)
        load()
    fails=[]
    checks=0
    for tag in ['dong','fire','two']:
        fixture(tag)
        for w,h in sizes:
            size(w,h)
            if w==360 or w==915 or w==412:snap(f'{tag}-{w}x{h}')
            issues=p.evaluate("""()=>{const rect=e=>e.getBoundingClientRect(),story=document.querySelector('.story'),card=document.querySelector('#card'),actions=document.querySelector('.actions'),fail=[];
              if(rect(story).bottom>rect(card).bottom||rect(card).right>rect(actions).left&&rect(card).bottom>rect(actions).top)fail.push('story');
              const stat=[...document.querySelectorAll('.stat.str')].find(e=>e.clientWidth);
              if(!stat||!stat.contains(document.elementFromPoint(rect(stat).x+8,rect(stat).y+4)))fail.push('stats');
              for(const e of document.querySelectorAll('.actions button')){
               const r=rect(e);
               if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||r.bottom>innerHeight||e.scrollHeight>e.clientHeight+1)fail.push('choice');
              }
              return fail}""")
            checks+=1
            if issues:fails.append([tag,w,h,issues])
        print('events',tag,checks,fails,flush=True)
        if tag=='dong':
            size(412,915)
            click('choose:0')
            p.wait_for_timeout(320)
            snap('changes')
            assert state()['fid']=='dong' and state()['city']=='장안'
    size(360,640)
    fixture('study')
    click('study')
    p.wait_for_timeout(320)
    snap('training')
    click('do:int::focus')
    p.wait_for_timeout(320)
    snap('learn')
    assert state()['stats']['int']>42
    resume()
    fixture('study')
    click('map')
    p.select_option('#destination','하비')
    for w,h in sizes:
        size(w,h)
        snap(f'world-{w}x{h}')
        issues=p.evaluate("""()=>{
            const fail=[],q=document.querySelector('[data-act^="run:walk:하비"]'),map=document.querySelector('#roads');
            if(!q)return ['route'];
            for(const e of [q,map,...document.querySelectorAll('.route52 button')]){
             const r=e.getBoundingClientRect();if(r.bottom>innerHeight+.1||r.top<0||r.right>innerWidth+.1||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))fail.push(e.id||e.innerText)
            }
            return fail}""")
        if issues:fails.append(['map',w,h,issues])
    size(360,640)
    click('info52')
    snap('world-open')
    print('event + route views',checks+len(sizes),fails,errors,requests,flush=True)
    assert not fails and not errors and not requests
    b.close()
