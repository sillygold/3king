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
    def resume():
        old=raw()
        p.reload()
        click('slots')
        click('load:1')
        assert raw()==old
    def setview(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(120)
    def shot(tag):
        p.wait_for_timeout(180)
        p.screenshot(path=out/(tag+'.png'))
    def press(*keys):
        for k in keys:
            click(k)
            p.wait_for_timeout(220)
    def setup(which):
        p.evaluate("""which=>{
          const G=SG,r=()=>.44,s=G.create({kind:'direct',id:'cao',era:208,mode:'history',name:'한운'},r);
          s.rank=which==='jail'?1:4;s.quest=null;s.stats.gold=350;s.budget=32;s.card='quiet';s.showCard=false;
          Object.assign(s.unit,{food:90,size:s.rank===1?10:920,morale:93,drill:78});
          const names=['화타','조조'];
          s.positions.화타={id:null,city:s.city,until:8};
          s.stats.hp=65;s.favorites.push('화타');s.bonds.화타=47;G.patch(s,'화타').trust=36;
          s.realm.order=null;
          if(which==='order'||which==='late'){
            G.issueOrder(s,true,null,3,which==='late'?s.city:'여남');
            if(which==='late'){s.realm.order.due=1;s.realm.order.startDue=0}
          }
          if(which==='free'){G.issueOrder(s,true,null,3,s.city);for(const a of ['yes','work'])if(G.command(s,'court',a,()=>.93).error)throw Error(a)}
          if(which==='siege'){
           for(const [a,k] of [['startwar','raid'],['war','0'],['war','3']]){
            let ret=G.command(s,a,k,r);if(ret.error)throw Error(ret.error)
           }
          }
          if(which==='jail'){
             G.patch(s,'장비').prisoner=true;G.capture(s,'liu',{notes:[]});s.card=G.draw(s,r);s.showCard=true
          }
          if(!G.validate(s)||!G.vault(localStorage).save(1,s))throw Error('invalid '+which)
        }""",which)
        resume()
    import json
    def seed(kind):
        p.evaluate("""kind=>{
         const G=SG,r=()=>.44,s=G.create({kind:'direct',id:'liuyu',era:kind==='guide'?192:190,name:'유현'},r);
         s.age=16;s.stats.int=60;s.talent='평범한 재능';s.stats.gold=95;s.quest=null;s.card='quiet';s.showCard=false;s.realm.order=null;
         if(kind==='north'){G.direct(s,{key:'int'},r)}
         if(kind==='guide'){
           G.post(s,G.place(s,'조운'));s.bonds.조운=46;G.patch(s,'조운').trust=30;
           s.card='guide54_2';s.realm.saga54.actor='조운';s.showCard=true;
         }
         if(kind==='chain'||kind==='award'){
           s.stats.merit=31;s.favor=61;s.card='shadow540';s.showCard=true;
           if(kind==='award'){
             G.apply(s,0,null,r);if(s.card==='north1')G.apply(s,0,null,r);
             for(const [step,pick] of [['shadow541',0],['shadow543',1]]){
               while(G.ticks(s)<s.realm.saga54.trail.shadow54.due)G.complete(s,G.context(s,'훈련','점검'),r);
               s.card=step;s.actor=null;s.pending=null;s.realm.saga54.actor='';s.showCard=true;
               if(step!=='shadow543')G.apply(s,pick,null,r);
             }
           }
         }
         if(G.catalog54[s.card]&&!G.eligible54(s,G.catalog54[s.card]))throw Error(s.card+' not eligible');
         if(!G.validate(s)||!G.vault(localStorage).save(1,s))throw Error('invalid '+kind)
        }""",kind)
        resume()
    checks=[]
    def measure(screen):
        for w,h in sizes:
            setview(w,h)
            shot(screen+'-%dx%d'%(w,h))
            bad=p.evaluate("""()=>{
             const modal=document.querySelector('dialog[open]'),base=modal||document.getElementById('root');
             const result=[];
             if(document.documentElement.scrollWidth>innerWidth+1)result.push('width');
             if(/undefined|NaN|\bnull\b/.test(base.innerText))result.push('text');
             const sel=modal?'.dialog-head button,.dialog-foot button,.studyrow button,.time54 button,.optsRank54 select':'.actions button,.quickline button,.bottom button,.story';
             for(let el of base.querySelectorAll(sel)){
               const b=el.getBoundingClientRect();if(!b.width)continue;
               if(b.left<-.5||b.right>innerWidth+.5||b.top<0||b.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2||!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))result.push([el.dataset.act||el.className,Math.round(b.bottom)]);
             }
             return result
            }""")
            if bad:print(screen,w,h,bad)
            checks.append([screen,w,h,bad])
    setview(360,640)
    seed('start')
    measure('main')
    click('study')
    measure('study')
    setview(360,640)
    press('close','time54')
    measure('auto')
    setview(360,640)
    p.select_option('#task54','int')
    press('run54:9')
    p.wait_for_function("SG.view.run55?.finished")
    shot('stopped')
    print('stop',state()['card'])
    seed('north')
    measure('north')
    setview(412,915)
    press('choose:0')
    print('history',state()['realm']['north54'])
    seed('chain')
    shot('story')
    seed('guide')
    shot('master')
    press('choose:0')
    print('guide',state()['log'][0]['notes'])
    seed('award')
    press('choose:1')
    shot('award')
    print('award',state()['rank'],state()['log'][0]['notes'])
    seed('start')
    press('person','ranks54')
    measure('rank')
    setview(412,915)
    p.select_option('#league54','int')
    shot('leaders')
    press('close','settings')
    measure('settings')
    setup('siege')
    press('army')
    measure('siege')
    print('END',errors,requests,len(checks))
    (release.parents[1]/'tests/ui54.json').write_text(json.dumps(checks,ensure_ascii=False))
    assert not errors and not requests and all(not x[3] for x in checks)
