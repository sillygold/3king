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
    import json
    charts={}
    setview(360,640)
    for group in ['B','A','C']:
        p.evaluate("""group=>{
          const G=SG,r=()=>.53,s=G.create({kind:'direct',id:group==='A'?'cao':'liuyu',era:group==='A'?196:190,name:'강유현'},r);
          s.age=16;s.talent='평범한 재능';s.traits=['자립심'];s.stats[group==='B'?'int':'str']=60;
          s.path=group==='B'?'strategist':'army';s.card='quiet';s.showCard=false;s.quest=null;s.realm.order=null;
          if(group==='C'){G.pick54(s,r);s.history54='open';s.realm.saga54.next=80;s.realm.rest53=35;s.rank=2;s.stats.int=60;s.unit.size=85;s.budget=75;s.auto54={alert:false,notice:false,rare:false}}
          if(!G.validate(s)||!G.vault(localStorage).save(1,s))throw Error('bad initial')
        }""",group)
        resume()
        p.evaluate("""group=>{
          let now=performance.now();performance.now=()=>now+=470;
          const G=SG,field=group==='B'?'int':'str',target=group==='B'?.20:.5;
          const dom=()=>document.querySelector('dialog[open]')||document.getElementById('root');
          const find=k=>[...dom().querySelectorAll('button[data-act]')].filter(b=>!b.disabled&&b.dataset.act===k).pop();
          const press=k=>{
            const b=find(k);
            if(!b)throw Error('missing '+k+' '+dom().innerText.slice(0,200));
            b.click();
          };
          const close=()=>{if(document.querySelector('dialog[open]')&&find('close'))press('close')};
          const wait=task=>{
             press('time54');let box=document.querySelector('#task54');box.value=task;
             press('run54:1')
          };
          window.chart={field,ages:[],battles:[],stories:[],choices:0,orders:0,known:[],actions:0,history:[],special:[]};
          window.play=()=>{
            let s=G.view,q=s.realm,o=q.order,w=s.war,old=G.ticks(s),log=s.log[0],start=s.card;
            if(s.end||G.age(s)>=24||group==='A'&&s.stats.str>=90&&q.reports.length&&chart.known.length&&chart.special.length)return 'done';
            const age=G.age(s);
            if(!chart.ages.find(v=>v[0]===age))chart.ages.push([age,s.stats[field],s.training[field]||0,s.rank]);
            close();
            if(s.battle)throw Error('duel');
            if(w){
              if(!document.querySelector('dialog[open]'))press('army');
              if(w.stage===4){if(w.story==='you54'){press('pref5');document.querySelector('#style5').value='공격';press('set5')}press('skip5');press('instant5')}
              else press('run:war:'+(w.stage===1?3:0))
            }else if(G.required(s)||s.showCard&&G.catalog54[start]){
              if(!s.showCard)press('incident');
              let e=G.current(s);
              const i=e.choices.findIndex(c=>c.action==='promote');
              if(e.kind54)chart.stories.push(start);
              if(e.kind54&&G.people[e.speaker])chart.known.push(e.speaker);
              let j=G.catalog54[start]?.choices.findIndex(c=>c.key===field&&group==='A')??-1;if(e.choices[0].action==='scout'||e.choices[0].action==='sparring')j=1;
              if(start.startsWith('north')){j=0;chart.history.push(start)}
              const keys=[i,j,0,1,2,3].filter(k=>k>=0&&find('choose:'+k));press('choose:'+keys[0]);chart.choices++;
            }else{
              if(s.showCard)press('backHub');
              if(s.trip){press('map');press(s.roadEvent?'run:walk:risk':'run:walk:next')}
              else if(o&&(o.column||s.city===o.city)){
                press('hall');
                if(!o.stage){press('run:court:yes');close();if(!find('run:court:work'))press('hall')}
                press('run:court:work');chart.orders++
              }else if(o){press('hall');if(!o.stage){press('run:court:yes');close()}else close();press('map');const box=document.querySelector('#destination');box.value=o.city;box.dispatchEvent(new Event('change'));press('run:walk:'+o.city+'|solo|fast')}
              else if(s.conditions.중상||s.conditions.전염병||s.stats.hp<27||s.stats.stress>=88){press('home5');press('health');press(s.stats.gold>=9?'do:treat::':'do:rest::')}
              else if(s.stats.hp<46||s.stats.stress>=68)wait('rest');
              else if(group==='A'&&!q.reports.length&&old>=20){press('army');press('run:startwar:border')}
              else if(group==='A'&&!chart.known.length&&old>=1&&G.local52(s,'조조')){
                press('social');if(!find('npc:조조'))throw Error('no contact');
                press('npc:조조');press('do:visit:조조:');chart.known.push('조조');
              }else if(s.stats[field]<100&&(s.training[field]||0)<=old*target&&s.stats.gold>=1){
               press('study');press('do:'+field+'::'+((s.training[field]||0)%4===1&&s.stats.gold>=5?'focus':''))
              }else wait(group==='B'&&old%3?'cha':'work')
            }
            if(find('confirm'))press('confirm');
            if(s.log[0]!==log){
              chart.actions++;
              if(s.log[0].notes.some(x=>x.includes('특별 승진')))chart.special.push(s.log[0].title)
            }
            if(!w&&s.war)chart.battles.push(s.war.name);
            if(!G.validate(s))throw Error('invalid '+s.card+' '+JSON.stringify(s.log[0]));
            if(s.log[0]===log&&!s.war&&!s.battle)throw Error('stalled '+start+' '+dom().innerText.slice(0,120)+' '+document.querySelector('#toast').innerText);
            if(w&&!s.war){if(w.story==='you54')chart.changed={after:s.land[w.site].owner,win:w.win,relation:G.stance(s,'liuyu','zan')};return 'settled'}
            return 'ok'
          };
          window.finish=()=>{let s=G.view;return {...chart,end:s.end,age:G.age(s),stats:s.stats,rank:s.rank,t:G.ticks(s),count:s.training,mode:s.path,fid:s.fid,favor:s.favor,ordersWon:s.realm.ordersWon,north:s.realm.north54,reports:s.realm.reports.map(x=>[x.name,x.site,x.won]),wall:s.land.북평.owner}}
        }""",group)
        if group=='C':
            press('study')
            p.select_option('#duration54','9')
            press('do:str::')
            p.wait_for_function("SG.view.run55?.finished")
            shot('automatic90')
            print('C training',state()['training'])
            press('close','time54')
            p.select_option('#task54','train')
            press('run54:3')
            p.wait_for_function("SG.view.run55?.finished")
            shot('autotroops')
            press('close','time54')
            p.select_option('#task54','scout')
            press('run54:1')
            shot('autotask')
            current=state()
            resume()
            assert current==state()
            print('C result',current['turn'],current['unit']['drill'],current['realm']['ordersWon'])
            charts[group]=[current['turn'],current['unit']['drill'],current['realm']['ordersWon']]
            continue
        for i in range(60):
            code=p.evaluate("""()=>{try{for(let i=0;i<8;i++){let k=play();if(k!=='ok')return k}return 'ok'}catch(e){return String(e)+' '+e.stack.slice(0,200)}}""")
            if code=='settled':shot('result'+group+str(i))
            if code not in ['ok','settled']:
                print(group,code)
                break
        charts[group]=p.evaluate('finish()')
        print(charts[group])
        shot('game'+group)
    (release.parents[1]/'tests/life54.json').write_text(json.dumps(charts,ensure_ascii=False))
    assert not requests and not errors
    assert charts['A']['age']<=24 and charts['A']['stats']['str']>=90 and charts['A']['special'] and '조조' in charts['A']['known']
    assert charts['B']['age']==24 and 44<=charts['B']['count']['int']<=72 and charts['B']['ordersWon']>0
    assert charts['B']['history']==['north1','north2','north3','north4','northEnd']
    assert charts['B']['changed']==dict(after='liuyu',win=True,relation=-3)
    assert charts['C'][1]>15 and charts['C'][2]==1 and current['training']['str']==9
