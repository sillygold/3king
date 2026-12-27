from ui55 import browser
browser(r"""
    import json
    setup('base')
    p.evaluate(r'''()=>{
      let seed=552,k=0;
      window.probe={clicks:0,actions:{},maps:0};
      const allow=/^(close|slots|chron|army|hub|unit|gear|person|log|record|settings|skills|faction|goals|quests|shop|inn|home5|hall|tent5|study|map|info52|time54|ranks54|social|help|bulletin|health|incident|backHub|backAtlas|npc|npc53|scale52|zoom|mode53|quest|town|cancel5|brief5|pref5|group52|cancel|history|profile|search|about|exp54)(:|$)/;
      window.randomPress=n=>{
       for(let i=0;i<n;i++){
        const base=document.querySelector('dialog[open]')||document.getElementById('root');
        const list=[...base.querySelectorAll('button[data-act]:not([disabled])')].filter(e=>allow.test(e.dataset.act)&&e.offsetHeight);
        if(!list.length)throw Error('No exit '+base.innerText.slice(0,100));
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const chosen=list[seed%list.length],id=chosen.dataset.act.split(':')[0];
        probe.actions[id]=(probe.actions[id]||0)+1;
        chosen.click();probe.clicks++;
        if(!SG.validate(SG.view))throw Error('invalid '+id);
       }
      }
    }''')
    for i in range(40):
        p.set_viewport_size(dict(zip(('width','height'),sizes[i%9])))
        p.evaluate('randomPress(50)')
    summary=p.evaluate('probe')
    print(summary)
    assert summary['clicks']==2000 and not errors and not requests
    (release.parents[1]/'tests/random55.json').write_text(json.dumps(summary))
""")
