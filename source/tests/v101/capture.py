import json,os,hashlib
from pathlib import Path as P
os.chdir(P(__file__).resolve().parents[2])
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
status=P('logs/suite101-final').read_text().splitlines()
assert all(x.startswith(('PASS ','MATCH ')) for x in status) and 'PASS protect simulate' in status
proof={'build':sha('dist/index.html'),'baseline':sha('tests/fixtures/v100.html'),'checks':status,'logs':{},'equal':{}}
for x in status:
 if x.startswith('MATCH '):
  f=x.split()[1]
  a,b=[sha('evidence/'+f+v+'.json')for v in ['100','101']]
  assert a==b
  proof['equal'][f]=a
 elif x!='PASS protect simulate':
  f=x.split()[1]
  proof['logs'][f]=P('logs/101-'+f).read_text()
proof['browser']=P('logs/browser101').read_text()
assert 'PASS offline, unify, reload, postgame, succession' in proof['browser']
assert not json.loads(P('evidence/hero101.json').read_text())['smoke']['unreached']
P('evidence/regression101.json').write_text(json.dumps(proof,ensure_ascii=False,indent=1)+'\n')
print('PASS',len(status))
