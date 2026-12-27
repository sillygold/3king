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
    setview(412,915)
    setup('order')
    assert '자유' in p.locator('.agenda53').inner_text()
    for w,h in sizes:
        setview(w,h)
        shot('order-%dx%d'%(w,h))
        issues=p.evaluate("""()=>{
            let a=[];
            for(const e of document.querySelectorAll('.agenda53,.actionseal,.orders button,.bottom button')){
                const r=e.getBoundingClientRect();
                if(r.bottom>innerHeight+1||r.top<0||e.scrollHeight>r.height+1||e.scrollWidth>r.width+2||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))a.push(e.className+' '+r.height+'/'+e.scrollHeight)
            }return a
        }""")
        if issues:errors.append([w,h,issues])
    print('agenda',errors)
    setview(412,915)
    setup('late')
    press('study','do:str::')
    assert '군령 기한 주의' in p.locator('dialog').inner_text()
    shot('warning53')
    setup('late')
    old=raw()
    press('tent5','unit','run:unit:훈련')
    assert '군령 기한 주의' in p.locator('dialog').inner_text() and raw()==old
    shot('unit-warning53')
    press('confirm')
    after=state()
    assert after['stats']['gold']==350 and after['budget']==28 and after['unit']['drill']==94
    assert after['unit']['food']==87 and after['unit']['morale']==96 and after['phase']==1
    print('unit order warning and single payment OK')
    setup('free')
    shot('free53')
    setup('base')
    press('study')
    shot('study53')
    press('close','map')
    start=raw()
    print('map',p.evaluate("""()=>{
        let count=0;
        for(const city of SG.towns){
          const sel=document.getElementById('destination');sel.value=city;sel.onchange({target:sel});
          const box=document.querySelector('.info52');
          if(!box||!box.textContent.includes('군주')||/undefined|NaN|null/.test(box.textContent))throw Error(city);
          count++;
        }
        return count
    }"""))
    for md in ['군주','군사','장수','임무','영토']:p.select_option('#mode53',md)
    p.select_option('#destination','허창')
    press('zoom:in','info52')
    shot('atlas53')
    def camera():
        return p.evaluate("()=>[destination.value,roads.scrollLeft,roads.scrollTop,roads.scrollWidth,roads.scrollHeight]")
    before=camera()
    press('atlasClan:cao')
    shot('clan53')
    press('backAtlas','npc53:화타')
    shot('doctor53')
    press('backAtlas')
    assert camera()==before,(camera(),before)
    assert raw()==start
    press('npc53:화타','fav53:화타','backAtlas')
    assert camera()==before
    press('npc53:화타','hirePanel:화타')
    shot('hire53')
    assert '무력 대결' not in p.locator('dialog').inner_text()
    press('npc:화타','do:consult:화타:')
    assert state()['stats']['hp']>65
    print('doctor and map OK')
    setup('jail')
    shot('jail53')
    press('choose:4')
    assert not state()['captive']
    setup('siege')
    press('army')
    for w,h in sizes:
        setview(w,h)
        shot('siege-%dx%d'%(w,h))
        dx=p.evaluate("""()=>{
            let [a,b]=['.fieldmap','.board5'].map(s=>document.querySelector(s).getBoundingClientRect());
            return [a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2,b.width,Math.min(a.width,a.height)]
        }""")
        print(w,h,dx)
        assert max(abs(dx[0]),abs(dx[1]),abs(dx[2]-dx[3]))<2
    setview(800,600)
    unit=state()['war']['grid']['units'][0]
    press('tile:'+str(unit['pos']))
    shot('unit53')
    assert '기병' in p.locator('dialog').inner_text() or unit['type'] in p.locator('dialog').inner_text()
    press('cancel5','grid53','group52:2','move5:6')
    p.select_option('#form53','2')
    press('ok5')
    assert state()['war']['grid']['units'][0]['form']==2
    assert not requests and not errors
    print('PASS',requests,errors)
    b.close()
    assert not requests and not errors
