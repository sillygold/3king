from ui55 import browser
browser(r"""
    import json
    results=[]
    conn=b.new_browser_cdp_session()
    def crash():
        global p
        before=raw()
        target=ctx.new_cdp_session(p).send('Target.getTargetInfo')['targetInfo']['targetId']
        channel=conn.send('Target.attachToTarget',{'targetId':target})['sessionId']
        with p.expect_event('crash',timeout=12000):
            conn.send('Target.sendMessageToTarget',{'sessionId':channel,'message':json.dumps({'id':71,'method':'Page.crash'})})
        p.close()
        p=ctx.new_page()
        p.route('**/*',document)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto('https://offline.invalid/game')
        assert before==raw()
        click('slots')
        click('load:1')
        assert before==raw()
        assert state()==p.evaluate('SG.view')
    def calm():
        setup('base')
        p.evaluate('''()=>{const s=SG.view;s.hero60.next=99;s.hero60.last=9;s.history54='open';s.realm.saga54.next=99;s.realm.rest53=30;
         s.stats.hp=80;s.stats.stress=2;s.card='quiet';s.realm.order=null;
         if(!SG.vault(localStorage).save(1,s))throw Error('seed')
        }''')
    for at in [0,1,3,6,9,'event','battle','prison']:
        if at=='event':seed('start')
        elif at=='battle':setup('siege')
        elif at=='prison':setup('jail')
        else:calm()
        if at=='battle':
            press('army','auto5')
            p.wait_for_function("SG.view.war.round>0")
        elif at!='prison':
            click('time54')
            p.select_option('#task54','int')
            # Stop scheduling a new interval once the requested real write has completed.
            p.evaluate('''at=>{
              const t=window.setTimeout;
              window.setTimeout=function(fn,ms,...args){
               const b=SG.view?.run55;
               if(ms===180&&b&&b.actions.length===at)return 0;
               return t(fn,ms,...args)
              }
            }''',at)
            click('run54:9')
            p.wait_for_function("at=>SG.view.run55?.finished||SG.view.run55?.actions.length===at",arg=at,timeout=10000)
            latest=state()
            if at=='event':assert latest['card']=='north1'
            else:assert len(latest['run55']['actions'])==at,latest['run55']['stop']
        crash()
        if isinstance(at,int) and at<9:
            p.wait_for_timeout(300)
            assert state()==latest
            if at==3:shot('resume-55')
            click('resume55')
            p.wait_for_function('SG.view.run55.finished',timeout=10000)
            x=state()
            assert len(x['run55']['actions'])==9 and x['training']['int']==9 and x['turn']==3
            assert sum(log['exp'].get('int',0) for log in x['log'][:9])==x['run55']['exp']['int']
        results.append(at)
        print('crash restored',at)
    calm()
    click('time54')
    p.select_option('#task54','int')
    p.evaluate('''()=>{let orig=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
       if(k==='samgukji.life.v60.1'&&SG.view.run55?.actions.length===3)throw new DOMException('full','QuotaExceededError');
       return orig.call(this,k,v)
      };window.restoreStore=()=>{Storage.prototype.setItem=orig}}''')
    click('run54:9')
    p.wait_for_selector('[data-act=retry55]')
    assert len(state()['run55']['actions'])==2
    p.wait_for_timeout(450)
    assert p.evaluate('SG.view.run55.actions.length')==3
    shot('quota55')
    p.evaluate('restoreStore()')
    click('retry55')
    click('resume55')
    p.wait_for_function('SG.view.run55.finished')
    assert state()['training']['int']==9
    assert not p.locator('#warning').inner_text()
    calm()
    click('time54')
    click('run54:9')
    p.wait_for_function('SG.view.run55.actions.length>=1')
    click('stop55')
    current=raw()
    p.wait_for_timeout(480)
    assert raw()==current and state()['run55']['stop']=='직접 중단'
    assert not errors and not requests
    print('quota, retry, manual stop PASS',results)
""")
