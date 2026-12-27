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
    # A and B use the released page, event handlers and persisted state, accelerating only the click cooldown.
    p.set_viewport_size(dict(width=412,height=915))
    results={}
    for strategy in ['A','B']:
        p.evaluate("""plan=>{
         const s=SG.create({kind:'free',id:'trade',era:194,name:'유현'},()=>.37);
         s.age=plan==='A'?20:16;s.stats.str=plan==='A'?40:35;s.talent='평범한 재능';s.cap.str=80;
         if(!SG.vault(localStorage).save(1,s))throw Error('seed');
        }""",strategy)
        resume()
        p.evaluate("""()=>{
         let now=performance.now();performance.now=()=>now+=450;
         window.turns52=()=>{
          const state=()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state;
          const tap=key=>{
           const all=[...document.querySelectorAll((modal.open?'#modal':'#root')+' [data-act="'+key+'"]')].filter(e=>e.getClientRects().length&&!e.disabled);
           if(!all.length)throw Error('missing '+key+' '+(modal.open?modal:root).innerText.slice(0,180));
           all[0].click();
          };
          const s=state(),step=SG.ticks(s),early=s.age===20;
          if(modal.open)tap('close');
          if(s.end)throw Error('death '+s.end);
          if(s.showCard){
            if(SG.required(s))tap('choose:0');else tap('backHub');
          }
          if(!SG.required(s)){
            if(s.conditions.중상||s.conditions.전염병){tap('home5');tap('health');tap('do:treat::')}
            else if(s.stats.hp<35||s.stats.stress>=68){tap('home5');tap('health');tap('do:rest::')}
            else if(early&&s.quest){tap('hall');tap('quests');tap('run:quest:0')}
            else if(early&&s.contract){tap('hall');tap('quests');tap('run:contract:progress')}
            else if(early&&step%15===4){
             tap('hall');tap('quests');
             const opt=modal.querySelector('[data-act^="run:contract:take"]');tap(opt.dataset.act);
            }
            else if(s.stats.gold>=4&&(early?s.count.training<1+Math.floor(step/7):step%4!==3)){
              tap('study');tap(early?'do:str::':'do:str::focus')
            }
            else {tap('work');tap('do:work::')}
          }
          if(modal.open&&modal.innerText.includes('군령 기한 주의'))tap('confirm');
          const t=state();
          if(SG.ticks(t)<=step&&!t.contract)throw Error('no progress '+step+' '+t.card+' '+modal.innerText);
          return {age:SG.age(t),level:t.stats.str,xp:t.xp.str,actions:t.log.filter(l=>l.ticks>0).length,training:t.count.training,contracts:t.jobsDone,ticks:SG.ticks(t)};
         }
        }""")
        count=0;results[strategy]={}
        for age in ([22] if strategy=='A' else [20,22,25]):
            while count<400:
                v=p.evaluate("goal=>{let v;for(let i=0;i<8;i++){v=turns52();if(v.age>=goal)break}return v}",age)
                count+=8
                if v['age']>=age:break
            assert v['age']==age
            results[strategy][age]=v
            print(strategy,v,flush=True)
            if strategy=='A':assert .10<=v['training']/v['actions']<=.2 and v['level']>=45
        resume()
    (release.parents[1]/'tests/growUI53.json').write_text(json.dumps(results,indent=2))
    assert not errors and not requests
    b.close()
