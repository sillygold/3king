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
    def go(*keys):
        for k in keys:
            click(k)
            p.wait_for_timeout(440)
    p.set_viewport_size(dict(width=360,height=640))
    filename=release.parents[1]/'tests/v041.json'
    sample=filename.read_text()
    p.evaluate("data=>localStorage.setItem('samgukji.life.v41.1',data)",sample)
    go('slots','load:1','army')
    assert p.locator('dialog button:disabled').count()==2
    p.screenshot(path=out/'full100.png')
    go('run:war:3')
    assert state()['war']['stage']==4 and state()['war']['round']==0
    go('pref5')
    p.select_option('#style5','방어')
    p.select_option('#speed5','4')
    go('set5')
    # Reload synchronously on the first persisted turn, without a slow polling round trip.
    with p.expect_navigation():
        p.evaluate('''()=>{
          const orig=Storage.prototype.setItem;
          Storage.prototype.setItem=function(k,v){
             orig.call(this,k,v);
             if(k==='samgukji.life.v60.1'&&JSON.parse(v).state.war.round===1){
              Storage.prototype.setItem=orig;sessionStorage.turn53=v;queueMicrotask(()=>location.reload());
             }
          };document.querySelector('[data-act=auto5]').click()
        }''')
    click('slots');click('load:1')
    assert p.evaluate("sessionStorage.turn53===localStorage.getItem('samgukji.life.v60.1')")
    assert state()['war']['round']==1 and state()['war']['auto']
    # The new AI can take the flank. Verify the unchanged formation does not
    # trigger a distance-2 duel before staging the adjacent challenge case.
    p.evaluate("""()=>{
        const v=SG.vault(localStorage),s=v.load(1).state,a=JSON.parse(JSON.stringify(s));
        const g=s.war.grid, player=g.units[0],leader=g.units.find(u=>u.leader===s.war.officer);
        const distance=k=>Math.abs(k%g.n-player.pos%g.n)+Math.abs((k/g.n|0)-(player.pos/g.n|0));
        const target=d=>g.tiles.findIndex((_,i)=>distance(i)===d&&!g.units.some(u=>u!==leader&&u.pos===i));
        leader.pos=target(2);
        if (leader.pos<0||SG.options(s,10).length) throw Error('unexpected remote duel');
        leader.pos=target(1);
        if(leader.pos<0) throw Error('occupied');
        if(!SG.options(s,10).length||!v.save(1,s)) throw Error('challenge seed');
    }""")
    resume()
    click('army')
    p.wait_for_function("()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state.war.round===2")
    assert not state()['war']['auto'] and '일기토' in state()['war']['pause']
    p.evaluate("()=>{const x=document.querySelector('[data-act=auto5]');x.click(); document.querySelector('[data-act=auto5]').click()}")
    p.wait_for_timeout(700)
    assert state()['war']['round']==2 and not state()['war']['auto']
    go('group52:2','move5:3','ok5')
    assert state()['war']['round']==3
    p.screenshot(path=out/'river.png')
    go('skip5','instant5')
    print('100/100, migration, automatic and manual',state()['war']['reason'],flush=True)
    go('run:war:0','run:war:0')
    assert not state()['war'] and len(state()['realm']['reports'])==1
    resume()
    assert len(state()['realm']['reports'])==1
    assert p.evaluate("localStorage.getItem('samgukji.life.v41.1')")==sample
    p.evaluate("""()=>{
      let s=SG.create({kind:'direct',era:194,id:'cao'});
      s.stats.gold=1500;
      for(const k of ['강철대도','삼첨창']){s.pack[k]=1;s.acquired[k]=++s.serial;s.sources[k]='검증용 지급';}
      SG.trade(s,'wear','강철대도');
      if(!SG.vault(localStorage).save(1,s))throw Error('fixture');
    }""")
    resume()
    go('gear')
    old=raw()
    go('compare:삼첨창')
    p.screenshot(path=out/'compare5.png')
    assert old==raw()
    go('gear','compare:삼첨창','wear:삼첨창')
    assert state()['equip']['0']=='삼첨창'
    go('close','shop')
    p.locator('[data-act^="previewBuy:"]').first.click()
    assert '교체 후' in p.locator('.dialog-body').inner_text()
    print('equipment compare, cancel, wear, market OK',errors,requests,flush=True)
    assert not errors and not requests
    b.close()
