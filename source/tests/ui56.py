from ui55 import browser
browser(r"""
    import json
    readings=[]
    def measure(scene,selector):
        for w,h in sizes:
            setview(w,h)
            data=p.evaluate(r'''selector=>{
             const targets=[...document.querySelectorAll(selector)].filter(e=>e.offsetHeight);
             const all=targets.map(e=>{
              const r=e.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
              const hit=(x,y)=>e.contains(document.elementFromPoint(x,y));
              return {name:e.dataset.act,text:e.innerText.split('\n')[0],width:r.width,height:r.height,
               ok:[-21,0,21].every(y=>[-21,0,21].every(x=>hit(cx+x,cy+y)))}
             });
             return {all,board:document.querySelector('.fieldmap')?.offsetWidth||0}
            }''',selector)
            bad=[x for x in data['all'] if not x['ok'] or min(x['width'],x['height'])<44]
            if bad or not data['all']: print(scene,w,h,bad,len(data['all']))
            readings.append([scene,w,h,data])
            if w==360 and h==560 or w==915:shot(scene+'-%dx%d'%(w,h))
    setview(360,640)
    seed('chain')
    measure('save56','.tools [data-act="slots"]')
    setup('base')
    measure('profile56','button.profile,.bottom [data-act="person"],.bottom [data-act="social"]')
    press('social')
    measure('list56','#people .npc:first-of-type')
    setup('base')
    p.evaluate('''() => {
     const G=SG,s=G.view; s.rank=1;s.unit.size=10;
     for(const [a,k] of [['startwar','border'],['war','0'],['war','3']]){
       let ret=G.command(s,a,k,()=>.44);if(ret.error)throw Error(ret.error)
     }
     if(!G.vault(localStorage).save(1,s))throw Error('bad field')
    }''')
    resume()
    press('army','group52:2')
    initial=state()['war']
    measure('mission56','.orders5 button')
    assert state()['war']==initial
    assert all(len(a[3]['all'])==4 for a in readings if a[0]=='mission56')
    setup('base')
    press('time54')
    p.locator('details.opts54 summary').first.click()
    for mode in ['active','manual','fast','safe']:
        p.select_option('#travel56',mode)
        assert state()['travel56']==mode
    shot('movement56')
    print('END',errors,requests,len(readings))
    (release.parents[1]/'tests/ui56.json').write_text(json.dumps(readings,ensure_ascii=False))
    assert not errors and not requests and all(d['all'] and all(x['ok'] and min(x['width'],x['height'])>=44 for x in d['all']) for _,_,_,d in readings)
""")
