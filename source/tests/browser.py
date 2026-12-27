"""Supply the local release bytes to a browser with networking disabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
release=Path(__file__).resolve().parents[1]/'dist/index.html'
with sync_playwright() as m:
    b=m.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'))
    ctx=b.new_context(offline=True,viewport=dict(width=1280,height=720))
    p=ctx.new_page()
    p.set_default_timeout(16000)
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
            for(const el of document.querySelectorAll('dialog[open] .control5 button')){
              const r=el.getBoundingClientRect();
              if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==el||r.bottom>innerHeight||el.scrollWidth>r.width+1)problems.push('war '+el.dataset.act)
            }
            for(const el of document.querySelectorAll('.city41,.dialog-foot,.dialog-head,.autos,.actionseal,.profile,.where41,.actions')){
              const r=el.getBoundingClientRect();if(!r.height||r.bottom>innerHeight+.1||r.top<0)problems.push(el.className+' not visible');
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
    p.screenshot(path=out/'title.png')
    click('new')
    p.wait_for_timeout(350)
    p.screenshot(path=out/'start.png')
    assert p.locator('#kind').input_value()=='full'
    p.select_option('#kind','direct')
    p.select_option('#era','194')
    p.select_option('#fid','cao')
    click('start')
    p.wait_for_timeout(300)
    p.screenshot(path=out/'birth.png')
    click('confirm')
    sweep('hub')
    click('hall')
    click('quests')
    sweep('missions')
    click('run:quest:0')
    p.wait_for_timeout(420)
    resume()
    print('quest step',state()['quest']['step'],flush=True)
    def sample(mode='hub'):
        p.evaluate("""mode=>{
          const s=SG.create({kind:'direct',era:208,id:'cao',mode:'history',name:'한운'},()=>.44);
          s.rank=2;s.unit.size=50;s.stats.gold=300;s.budget=18;
          s.card=SG.draw(s,()=>.4);
          if(mode==='prison'){
            SG.patch(s,'장비').prisoner=true;
            SG.capture(s,'liu',{notes:[]});s.card=SG.draw(s);s.showCard=true;
          }
          if(mode==='war'){
            SG.military(s,'startwar','border',()=>.28);
            SG.command(s,'war','0');SG.command(s,'war','3');if(s.war.stage!==4)throw Error('no field');
          }
          if(mode==='duel'||mode==='debate'){
           const n='사마의';s.positions[n]={city:s.city,id:SG.house(s,n),until:10};
           SG.openBattle(s,n,mode,null,()=>.4);
           if(!s.battle)throw Error('battle not started');
          }
          if(!SG.validate(s))throw Error('invalid sample '+mode+' '+s.card);
          SG.vault(localStorage).save(1,s)
        }""",mode)
        resume()
    sample()
    click('map')
    sweep('atlas')
    p.locator('#roads [data-city="완"]').last.click()
    assert p.locator('#destination').input_value()=='완'
    p.select_option('#destination','장안')
    click('zoom:out')
    p.wait_for_timeout(250)
    p.screenshot(path=out/'route.png')
    click('alt41')
    click('alt41')
    click('run:walk:장안|solo|fast')
    if p.locator('dialog[open]').count() and '군령 기한 주의' in p.locator('dialog').inner_text():click('confirm')
    assert state()['city']!='허창'
    print('first leg',state()['city'],flush=True)
    resume()
    assert state()['trip'] is not None
    sample()
    click('social')
    assert p.evaluate('''()=>{
      const s=JSON.parse(localStorage.getItem("samgukji.life.v60.1")).state,paths=SG.routes(s);
      const order=[...document.querySelectorAll('#people .npc')].map(b=>{
       const city=SG.place(s,b.dataset.act.split(':')[1]);
       return (city===s.city?0:SG.cities[s.city].links.includes(city)?10:100)+paths[city].time
      });
      return order.length>3&&order.every((x,i)=>!i||order[i-1]<=x)
    }''')
    p.locator('#query').fill('사마의')
    click('npc:사마의')
    p.screenshot(path=out/'person.png')
    click('close')
    click('gear')
    sweep('gear')
    click('best41')
    click('close')
    click('tent5')
    click('unit')
    sweep('unit')
    p.locator('[data-act="run:guards:hire"]').scroll_into_view_if_needed()
    p.wait_for_timeout(300)
    p.screenshot(path=out/'unit-footer.png')
    click('run:unit:모집')
    assert state()['unit']['size']>50
    sample('prison')
    sweep('prison')
    click('choose:4')
    assert not state()['captive'] and not state()['npcs']['장비']['prisoner']
    sample('war')
    click('army')
    sweep('war')
    for mode in ['duel','debate']:
        sample(mode)
        sweep(mode)
        click('fight:0')
        p.wait_for_timeout(380)
        resume()
        assert state()['battle']['round']==2
        for w,h in [(360,560),(915,412)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(230)
            p.screenshot(path=out/f'{mode}-result-{w}x{h}.png')
            assert p.evaluate('''()=>[...document.querySelectorAll(".intent,.replay,.moves button")].every(e=>e.scrollHeight<=e.clientHeight+2 && e.getBoundingClientRect().bottom<=innerHeight+1)''')
        p.set_viewport_size(dict(width=412,height=915))
        click('autoprefs')
        p.select_option('#speed','4')
        click('autokeep')
        click('autorun')
        p.wait_for_function('''()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state.battle.round===3''')
        p.evaluate('''()=>document.querySelector('[data-act="autorun"]').click()''')
        assert state()['battle']['round']==3
        click('instant')
        click('confirm')
        assert state()['battle']==None
        print(mode,'resume, auto, manual, instant ok',flush=True)
    for mode,speed in [('duel',1),('debate',2)]:
        sample(mode)
        click('autoprefs')
        p.select_option('#speed',str(speed))
        click('autokeep')
        click('autorun')
        resume()
        assert state()['battle']['auto']
        p.wait_for_function('''()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state.battle.round===2''')
        p.evaluate('''()=>document.querySelector('[data-act="autorun"]').click()''')
        p.wait_for_timeout(1350)
        assert state()['battle']['round']==2 and not state()['battle']['auto']
        print(mode,'active reload',speed,'OK',flush=True)
    sample('duel')
    old=raw()
    p.evaluate('''()=>{window.normal=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new DOMException("quota","QuotaExceededError")}}''')
    click('fight:0')
    assert p.locator('#warning').is_visible() and old==raw()
    with p.expect_download() as download:
        click('emergency')
    import json
    assert json.loads(download.value.path().read_text())['state']['battle']['round']==2
    p.evaluate('''()=>{Storage.prototype.setItem=window.normal}''')
    click('retry')
    assert not p.locator('#warning').is_visible() and state()['battle']['round']==2
    resume()
    print('quota, export, retry and clear OK',flush=True)
    print(b.version,requests,errors,flush=True)
    assert not requests and not errors
    b.close()
