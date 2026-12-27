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
             let a=[...l.children].map(x=>x.getBoundingClientRect()).filter(r=>r.height);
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
    for rank in [1,6]:
        p.evaluate("""rank=>{
          const G=SG,r=()=>.43,id=rank===6?'h_stars':'h_shao',e=G.byId[id],b=G.create({kind:'direct',id:G.campaigns[id][5],era:e.date},r);
          b.turn=e.at-1;b.card='quiet';b.quest=null;b.rank=rank;
          Object.assign(b.unit,{size:rank===6?10000:10,morale:100,food:100});
          if(rank===6){b.nations.shu.total+=270000;b.nations.wei.total+=200000;b.land.진창.garrison=70000}
          for(const [k,v] of [['startwar',id],['war','0'],['war','3']]){const x=G.command(b,k,v,r);if(x.error)throw Error(x.error)}
          if(!G.validate(b))throw Error('invalid field')
          G.vault(localStorage).save(1,b)
        }""",rank)
        resume()
        go('army')
        for w,h in [(360,640),(915,412),(1280,720)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(230)
            snap(f'formation{rank}-{w}x{h}')
            assert p.evaluate("""()=>[...document.querySelectorAll('.control5 button:enabled')].every(e=>{
                const r=e.getBoundingClientRect()
                return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===e
            })""")
            assert p.locator('.army51').count()==(26 if rank==6 else 10)
            go('scale52:in','scale52:in','scale52:in')
            assert p.locator('.fieldmap').evaluate('e=>e.scrollWidth>e.clientWidth || e.scrollHeight>e.clientHeight')
            if w==360:snap(f'zoom{rank}')
            go('scale52:fit')
        go('brief5')
        snap('unit-tree'+str(rank))
        p.reload()
    print('Guandu 10 attached, Wuzhang 26 tactical units OK',requests,errors)
    assert not requests and not errors

