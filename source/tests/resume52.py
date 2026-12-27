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
    p.goto('https://offline.invalid/game',timeout=20000)
    def click(key): p.locator(f'[data-act="{key}"]:visible').last.click()
    sizes=[(360,560),(360,640),(360,800),(412,915),(600,800),(800,600),(915,412),(1280,720),(1920,1080)]
    out=release.parents[1]/'screenshots'
    out.mkdir(exist_ok=True)
    def raw():return p.evaluate("localStorage.getItem('samgukji.life.v60.1')")
    def state():
        import json
        return json.loads(raw())['state']
    import json
    p.add_init_script("""addEventListener('pagehide',()=>sessionStorage.snapshot52=localStorage.getItem('samgukji.life.v60.1'))""")
    def again(start=False):
        if start is True:
            with p.expect_navigation():
                p.evaluate("""()=>{
                    document.querySelector('[data-act=auto5]').click();
                    sessionStorage.started52=localStorage.getItem("samgukji.life.v60.1");
                    location.reload()
                }""")
            assert p.evaluate("sessionStorage.started52===sessionStorage.snapshot52"),'timer advanced between reload request and pagehide'
        elif start is None:
            # Reload on the next saved round in the browser task itself. With a
            # polling runner the next 410 ms timer may expire before p.reload().
            with p.expect_navigation():
                p.evaluate("""()=>{
                   const key='samgukji.life.v60.1',q=Storage.prototype.setItem;
                   const turn=JSON.parse(localStorage.getItem(key)).state.war.round;
                   Storage.prototype.setItem=function(k,v){
                      q.call(this,k,v);
                      if(k===key&&JSON.parse(v).state.war.round>turn){
                        Storage.prototype.setItem=q;
                        sessionStorage.next52=v;
                        queueMicrotask(()=>location.reload());
                      }
                   };
                   document.querySelector('[data-act=army]').click()
                }""")
            assert p.evaluate("sessionStorage.next52===sessionStorage.snapshot52")
        else:p.reload()
        click('slots');click('load:1')
        assert p.evaluate("sessionStorage.snapshot52===localStorage.getItem('samgukji.life.v60.1')")
        assert not p.locator('#warning').is_visible()
    def press(*keys):
        for key in keys:
            p.locator('[data-act="'+key+'"]').last.evaluate('e=>e.click()')
    def board():
        press('army')
        p.wait_for_timeout(70)
    sizes=[(360,560),(360,640),(360,800),(412,915),(600,800),(800,600),(915,412),(1280,720),(1920,1080)]
    def test_buttons():
        return p.evaluate("""()=>[...document.querySelectorAll('.battlefield button')].filter(e=>{
         const r=e.getBoundingClientRect();
         return r.bottom>innerHeight+.25||r.x<0||r.right>innerWidth+.25||r.y<0||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(e=>e.dataset.act)""")
    def pinch(sel):
        box=p.locator(sel).bounding_box()
        x=box['x']+box['width']/2;y=box['y']+box['height']/2
        cdp=ctx.new_cdp_session(p)
        cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':2})
        for action,d in [('touchStart',30),('touchMove',40),('touchMove',52),('touchMove',70),('touchEnd',0)]:
            cdp.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[{'id':i,'x':x+k*d,'y':y} for i,k in enumerate([-1,1])] if d else []})
        cdp.detach()
        p.wait_for_timeout(120)
        assert p.locator(sel).evaluate('e=>e.scrollWidth>e.clientWidth || e.scrollHeight>e.clientHeight')
        start=p.locator(sel).evaluate('e=>[e.scrollLeft,e.scrollTop]')
        p.mouse.move(x,y);p.mouse.down();p.mouse.move(x-65,y-70,steps=7);p.mouse.up()
        end=p.locator(sel).evaluate('e=>[e.scrollLeft,e.scrollTop]')
        print('pinch+drag',sel,start,end,flush=True)
        assert end!=start
    p.reload()
    failures=[]
    for rank in [1,6]:
        p.evaluate("""rank=>{
          const G=SG,r=()=>.43,id=rank===6?'h_stars':'h_shao',e=G.byId[id],b=G.create({kind:'direct',id:G.campaigns[id][5],era:e.date},r);
          b.turn=e.at-1;b.card='quiet';b.quest=null;b.rank=rank;
          Object.assign(b.unit,{size:rank===6?10000:10,morale:100,food:100});
          if(rank===6){b.nations.shu.total+=270000;b.nations.wei.total+=200000;b.land.진창.garrison=70000}
          for(const [k,v] of [['startwar',id],['war','0'],['war','3']]){const x=G.command(b,k,v,r);if(x.error)throw Error(x.error)}
          for(const key in b.realm.auto)if(typeof b.realm.auto[key]==='boolean')b.realm.auto[key]=false;
          b.realm.auto.speed=4;
          if(!G.validate(b))throw Error('invalid field')
          G.vault(localStorage).save(1,b)
        }""",rank)
        again();board()
        for w,h in sizes:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(90)
            for j in range(5 if rank==6 else 3):
                press('group52:'+str(j))
                issues=test_buttons()
                if issues:failures.append([w,h,rank,j,issues])
            press('group52:0')
            p.screenshot(path=out/f'field{rank}-{w}x{h}.png')
        print('battle views',rank,failures,flush=True)
    p.set_viewport_size(dict(width=360,height=800))
    p.wait_for_timeout(120)
    for percent in [125,150,200]:
        press('scale52:in')
        assert p.locator('#percent52').inner_text()==str(percent)+'%'
    press('scale52:fit')
    orig=raw()
    pinch('.fieldmap')
    assert raw()==orig
    press('scale52:me')
    p.screenshot(path=out/'battle-zoom.png')
    press('move5:0')
    cell=p.evaluate('''()=>SG.choice51(JSON.parse(localStorage.getItem("samgukji.life.v60.1")).state,0)[0]''')
    p.locator(f'[data-act="tile:{cell}"]').click()
    assert p.locator('[data-act=ok5]').count()==1
    p.set_viewport_size(dict(width=915,height=412));p.wait_for_timeout(120)
    assert raw()==orig and p.locator('[data-act=ok5]').count()==1
    press('cancel5')
    for i in range(3):
        again(start=True)
        w=state()['war']
        assert w['auto'] and w['round']==i,(i,w['round'],w['auto'],w['pause'])
        again(start=None)
        assert state()['war']['round']==i+1
        # Press pause in the same browser task that reopens the board. A
        # separate automation round trip may exceed 410 ms on a loaded runner.
        p.evaluate('''()=>{document.querySelector('[data-act=army]').click();document.querySelector('[data-act=auto5]').click()}''')
        again()
        assert not state()['war']['auto'] and state()['war']['round']==i+1
        board()
        print('4x, auto start, reload in progress, manual',i+1,flush=True)
    press('auto5')
    p.evaluate("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}")
    p.wait_for_timeout(900)
    assert state()['war']['round']==3
    p.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
    p.wait_for_function("""()=>JSON.parse(localStorage.getItem("samgukji.life.v60.1")).state.war.round===4""")
    press('auto5')
    again()
    board()
    press('skip5','instant5')
    again()
    assert state()['war']['stage']==5
    press('army','run:war:0')
    p.wait_for_timeout(450)
    again()
    assert state()['war']['stage']==6
    press('army','run:war:0')
    again()
    assert len(state()['realm']['reports'])==1
    again()
    assert len(state()['realm']['reports'])==1 and not state()['war']
    print('hidden override, instant reload, before and after reward PASS',flush=True)
    p.set_viewport_size(dict(width=360,height=800))
    if state()['showCard']:press('backHub')
    press('map','zoom:fit')
    pinch('#roads')
    print('errors',errors,requests,failures,flush=True)
    assert not failures and not errors and not requests
    b.close()
