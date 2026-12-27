from ui55 import browser
browser(r"""
    setview(360,560)
    def offer(e,mode):
        p.evaluate('''([e,mode])=>{
         const G=SG,r=()=>.44,s=G.create({kind:'free',id:'farm',era:190},r);
         s.history54='open';s.stats.int=60;s.stats.gold=100;s.quest=null;s.card='quiet';
         s.realm.saga54.next=30;s.trip={path:[],army:false};s.roadEvent=e;s.travel56=mode;
         if(!G.vault(localStorage).save(1,s))throw Error('bad setup')
        }''',[e,mode])
        resume()
        press('time54')
        p.select_option('#task54','int')
        click('run54:1')
        p.wait_for_timeout(300)
    offer('폭우와 산사태','safe')
    assert state()['trip']['detour56']
    shot('first-detour')
    resume()
    press('close','time54','run54:1')
    assert not state()['roadEvent'] and not state()['trip']
    assert state()['run55']['actions']==['폭우와 산사태 · 우회 마침 10일']
    offer('상단의 부탁','fast')
    assert state()['stats']['gold']==109 and not state()['roadEvent']
    shot('caravan56')
    offer('옛 역참의 보물','active')
    assert state()['roadEvent']=='옛 역참의 보물' and len(state()['run55']['actions'])==0
    press('map')
    assert p.locator('[data-act="run:walk:risk"]').is_visible()
    shot('treasure56')
    assert not errors and not requests
    print('PASS road saved partial detour, reload, 10 day completion, merchant, rare stop')
""")
