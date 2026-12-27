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
    p.evaluate("""()=>{
        const s=SG.create({kind:'direct',era:208,id:'cao',mode:'history'},()=>.44);
        s.rank=2;s.unit.size=50;s.stats.gold=300;s.budget=18;s.card='quiet';
        s.pack['삼첨창']=1;s.acquired['삼첨창']=++s.serial;s.sources['삼첨창']='현장 지급';
        if(!SG.vault(localStorage).save(1,s))throw Error('fixture')
    }""")
    resume()
    defects=[]
    for w,h in sizes:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(80)
        result=p.evaluate("""()=>{
            let now=performance.now();performance.now=()=>now+=450;
            const err=[],titles=[];
            const tap=k=>{
              const el=(modal.open?modal:root).querySelector('[data-act="'+k+'"]');
              if(!el)throw Error('missing '+k);
              el.click();
            }
            for(const key of ['hall','tent5','shop','inn','study','home5','social','gear','gear/compare:삼첨창','faction','log','settings','settings/slots','person','hall/quests']){
                for(const k of key.split('/'))tap(k);
                if(!modal.open)throw Error('not a dialog '+key);
                const b=modal.querySelector('.dialog-body');
                titles.push(modal.querySelector('h2').innerText);
                if(b.clientHeight<55||b.scrollWidth>b.clientWidth+1)err.push([key,'body',b.clientHeight,b.scrollWidth-b.clientWidth]);
                for(const e of [modal,...modal.querySelectorAll('.dialog-head button,.dialog-foot button')]){
                    let r=e.getBoundingClientRect();
                    if(r.bottom>innerHeight+.6||r.top<-.6||r.left<-.6||r.right>innerWidth+.6)err.push([key,'frame',Math.round(r.bottom),Math.round(r.right)]);
                }
                for(let n=0;modal.open&&n<4;n++)modal.querySelector('.dialog-head [data-act]').click();
            }
            return {err,titles}
        }""")
        if result['err']:defects.append([w,h,result['err']])
    print('panels',len(sizes)*len(result['titles']),result['titles'],defects,flush=True)
    old=(release.parents[1]/'tests/v051.json').read_text()
    p.evaluate("old=>{localStorage.clear();localStorage.setItem('samgukji.life.v51.1',old)}",old)
    p.reload()
    click('slots');click('load:1')
    if p.locator('[data-act="incident"]').count():click('incident')
    click('choose:0')
    p.wait_for_timeout(550)
    prev=state()
    click('study');p.wait_for_timeout(300);click('do:int::')
    v=state()
    assert p.evaluate("localStorage.getItem('samgukji.life.v51.1')")==old
    assert v['stats']['int']>prev['stats']['int'] and v['xp']['int']>0
    print('V51',prev['stats']['int'],prev['xp']['int'],v['stats']['int'],v['xp']['int'],flush=True)
    resume()
    for level,cap in [(70,95),(80,95),(90,95),(70,70),(70,65)]:
        p.evaluate("""([level,cap])=>{
         const s=SG.create({kind:'free',id:'trade',era:194},()=>.37);
         s.age=20;s.stats.str=level;s.talent='평범한 재능';s.cap.str=cap;
         if(!SG.vault(localStorage).save(1,s))throw Error('seed');
        }""",[level,cap])
        resume()
        click('study');p.wait_for_timeout(320);click('do:str::')
        v=state()
        assert v['xp']['str']>0
        print('C/D',level,cap,v['xp']['str'],flush=True)
    assert not errors and not requests and not defects
    b.close()
