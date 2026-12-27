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
    p.reload()
    for rank in [6]:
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
        p.evaluate("""()=>{
          const orig=Storage.prototype.setItem;
          sessionStorage.trace='[]';
          Storage.prototype.setItem=function(k,v){
             orig.call(this,k,v)
             if(k==='samgukji.life.v60.1'){
                const w=JSON.parse(v).state.war;
                const trace=JSON.parse(sessionStorage.trace);
                trace.push([Math.round(performance.now()),w.round,w.damage,w.friendly]);
                sessionStorage.trace=JSON.stringify(trace);
             }
          }
        }""")
        press('auto5')
        p.wait_for_function("""()=>JSON.parse(sessionStorage.trace).some(x=>x[1]===1)""")
        observed=state()['war']['round']
        p.wait_for_timeout(625)
        again()
        trace=p.evaluate('JSON.parse(sessionStorage.trace)')
        w=state()['war']
        print('delayed reload',observed,trace,'restored',w['round'],w['damage'],w['friendly'])
        assert w['round']>observed and [w['round'],w['damage'],w['friendly']]==trace[-1][1:]
        assert all(v[1]==i for i,v in enumerate(trace))
        assert all(v[0]-u[0]>=400 for u,v in zip(trace,trace[1:]))
    assert not errors and not requests
    b.close()
