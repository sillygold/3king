from pathlib import Path
def browser(code):
    harness=Path(__file__).with_name("hero54.py").read_text().split('    checks=[]')[0]
    exec(harness+code,{'__file__':__file__})
if __name__=='__main__':browser(r"""
    checks=[]
    def inspect(tag):
        for w,h in sizes:
            setview(w,h)
            after=p.evaluate(r'''()=>{
              const dialog=document.querySelector('dialog[open]'),base=dialog||document.getElementById('root'),bad=[],buttons=[];
              if(document.documentElement.scrollWidth>innerWidth+1)bad.push('width');
              if(/undefined|NaN|\bnull\b/.test(base.innerText))bad.push('text');
              const query=dialog?'.dialog-head button,.dialog-foot button,.studyrow button,.time54 button,.control5 .row button,.journey52 button':'.orders button,.quickline button,.bottom button,.where41,.warnews,.notice,.tools .btn,.actionseal';
              for(const el of base.querySelectorAll(query)){
                const b=el.getBoundingClientRect();if(!b.width)continue;
                const id=el.dataset.act;
                buttons.push([id,Math.round(b.width),Math.round(b.height)]);
                if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+1||(!el.disabled&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))))bad.push([id,'bounds']);
              }
              return {bad,buttons}
            }''')
            if after['bad']:print(tag,w,h,after['bad'])
            checks.append([tag,w,h,after])
            if w in (360,412,915,1280):p.screenshot(path=out/('%s-%dx%d.png'%(tag,w,h)))
    setview(360,640)
    setup('base')
    inspect('hub')
    press('study')
    inspect('school')
    press('close','time54')
    inspect('time')
    p.select_option('#task54','int')
    press('run54:1')
    inspect('summary')
    press('close','chron')
    inspect('news')
    setup('base')
    press('map')
    inspect('map')
    setview(412,915)
    p.select_option('#destination','허창')
    press('info52','npc53:화타')
    inspect('physician')
    setup('siege')
    press('army')
    inspect('field6')
    press('skip5','instant5')
    inspect('outcome')
    press('run:war:0')
    if state()['war']['stage']==6:
        press('close','army','run:war:0')
        inspect('debrief')
    setup('base')
    press('slots')
    inspect('storage')
    setup('base')
    press('settings')
    inspect('options')
    print('END',errors,requests,len(checks))
    (release.parents[1]/'tests/ui55.json').write_text(json.dumps(checks,ensure_ascii=False))
    assert not errors and not requests and all(not x[3]['bad'] for x in checks)
""")
