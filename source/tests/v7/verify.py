"""Check packaged evidence and archives. Does not run a new simulation."""
import json
import sys
from collections import Counter
from pathlib import Path
from zipfile import ZipFile
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root))
from release import VERSION,docs,pick

def data(name):
    return json.loads((root/'evidence'/(name+'.json')).read_text(encoding='utf-8'))

def verify():
    life=data('lives')
    for row in life:
        assert row['seed']==123102+row['group']*321947+row['i']*478
        assert row['end'] or row['age']>=50
    assert len(life)==5000
    assert {(x['group'],x['i']) for x in life}=={(g,i) for g in range(8) for i in range(625)}
    print('lives-full recorded',len(life),Counter(x['end'] for x in life))
    base=data('base')
    assert len(base)==16 and all(len(b['rows'])==240 for b in base)
    old={(b['id'],b['side']):b['rows'] for b in data('v061-battles')}
    keys={(b['id'],b['side']) for b in base}
    assert len(keys)==16 and keys==set(old)
    for b in base:
        assert [r[:7] for r in b['rows']]==old[b['id'],b['side']]
    teams=data('teams')
    assert len(teams)==96 and all(len(b['rows'])==32 for b in teams)
    assert {(b['id'],b['side'],b['j'])for b in teams}=={(k,s,j)for k,s in keys for j in 'ABCDEF'}
    assert sum(x['n'] for x in data('hero-credit'))==3072
    paired=data('paired')
    assert len(paired)==1152 and len(data('natural'))==16
    assert {(x['id'],x['side'],x['label'],x['i']) for x in paired}=={(k,s,j,i)for k,s in keys for j in 'ABCDEF' for i in range(12)}
    for year in ('190','194'):
        prev,now=[data(year+'-auto'+v) for v in ['61','70']]
        assert len(now)==len(prev)==1200
        assert all(a['k']==b['k'] and a['limit']==b['limit'] and a['days']==b['days']==b['ticks']*10 for a,b in zip(prev,now))
    assert len({t['name'] for t in data('field-rules')})==24
    assert sorted(Counter(x['fid'] for x in data('small')).values())==[20]*10
    assert len(data('layout'))==135
    assert all(not any([r['small'],r['invalid'],r['cut'],r['over']>2]) for r in data('layout'))
    print('PASS battle, auto, troop, faction and UI evidence')
    assert (root/'reports.html').read_text('utf-8').count('<section id="r')==len(docs)==18
    assert (root/'dist/index.html').read_bytes()==(root/(VERSION+'.html')).read_bytes()
    for tag,required in [('source-lite',pick()+['dist/index.html',VERSION+'.html']),('reports',docs+['reports.html']),('screenshots',[])]:
        zipfile=root/(VERSION+'-'+tag+'.zip')
        if not zipfile.exists():
            print('SKIP',zipfile.name,'archive not in this folder')
            continue
        with ZipFile(zipfile) as z:
            names=z.namelist()
            assert len(names)==len(set(names)) and z.testzip() is None
            if required:
                assert set(required)==set(names)
                for name in names:
                    assert z.read(name)==(root/name).read_bytes(),name
            else:
                assert len(names)>=12 and all(z.read(p).startswith(b'\x89PNG\r\n\x1a\n') for p in names)
            print('PASS',zipfile.name,len(names),'files')
if __name__=='__main__':
    if not __debug__:
        sys.exit('Run without -O to verify the release.')
    verify()
