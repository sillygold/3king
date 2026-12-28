"""Evaluate the requested 14 Web gates on the captured candidate. Does not simulate tests."""
from pathlib import Path as P
import hashlib, json, os,sys
os.chdir(P(__file__).resolve().parents[2])
def read(name):return json.loads(P('evidence/'+name+'.json').read_text())
def hashfile(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
sha=hashfile('SamgukjiSurvival-v0.9.3.html')
def collect():
 logs=['autofinal','browserFinal','uiFinal','fuzzFinal','schema93','suite93','safety93','content93','agenda93','joint93','campaign93','check93','edges93','loss93','pair93','final93']
 ev={k:P('logs/'+k).read_text() for k in logs}
 p=P('logs/candidate')
 assert (p/'sha').read_text().strip()==sha
 life=dict(sha=sha,completed=[json.loads(f.read_text()) for f in sorted(p.glob('*.json'))],failure={f.stem:f.read_text().strip() for f in p.glob('*.err')})
 for n,v in [('release-logs',ev),('lives93',life)]:P('evidence/'+n+'.json').write_text(json.dumps(v,ensure_ascii=False))
if __name__=='__main__' and '--collect' in sys.argv:collect()
a=read('natural93');e=read('end93');h=read('auto93');m=read('front93');z=read('release-logs');l=read('lives93')
checks=[]
def check(label,passed,proof):
 checks.append(dict(label=label,passed=bool(passed),proof=proof))
check('병사 성장과 건국',len(a)>=30 and all(x['valid'] and not x.get('error') for x in a) and any(all(x.get(k) for k in ('elite','join','region','post','founded','end')) and not x['free'] for x in a),'natural93')
check('위임 점령',read('edges92')['7']['capture'] and any(x['at']=='신야' for x in read('routes93')) and any(sum(v[1] for v in x['attacks'])==2 for x in read('joint93')),'edges92, routes93, joint93')
check('통일 조건',len(e)==100 and len({x[1] for x in e})==4 and z['final93'].strip().endswith('100'),'end93')
check('엔딩 기록',all(x[2] for x in e) and len(read('tales93'))==160 and 'unify' in z['browserFinal'],'end93, tales93, browserFinal')
check('자유 진행',len(read('peace93'))==100 and all(x['ticks']==720 for x in read('peace93')) and 'postgame' in z['browserFinal'],'peace93, browserFinal')
check('계승',len(read('check92')['heirs'])==2 and any(v[-1] for v in e) and 'succession' in z['browserFinal'],'check92, end93, browserFinal')
check('안건함',len(read('agenda93'))==50 and read('edges92')['alerts']['duplicates']==0 and len(h)>=3000 and all(x['saves']*10==x['days'] for x in h) and all(any(x['days']==90 and x['limit']==9 and x['mode']==i for x in h) for i in [5,6,7,8]),'agenda93, edges92, auto93')
check('저장 검증',len(read('safety93'))==8 and 'PASS' in z['safety93'] and 'reload' in z['browserFinal'] and l['sha']==sha and not l['failure'],'safety93, browserFinal, lives93')
check('자산 검증',len(m)==100 and len(read('joint93'))==100 and len(read('world93'))==100 and all(x['low']>=0 for x in read('world93')) and 'PASS' in z['joint93'],'world93, front93, joint93')
g=read('growth93')
check('성장 보존',g==read('v092-growth') and len(g['out'])*g['n']==7776,'growth93, v092-growth')
check('주요 회귀',len(z['suite93'].splitlines())==16 and 'FAIL' not in z['suite93'] and all('PASS' in z[v] for v in ['uiFinal','check93','edges93','loss93','autofinal','fuzzFinal','content93']) and len(read('fuzz93'))>=5000 and len(read('combat92'))>=2000 and sum(len(x['rows']) for x in read('base'))==3840 and len(read('ops8'))==1440,'suite93, layout93, combat92, base, ops8, fuzz93')
check('분리 빌드',sha==hashfile('dist/index.html') and P('index.html').stat().st_size<50000 and P('js/v93/fronts.js').is_file(),'build.py')
check('이식 자료',len(read('unity93'))>=22 and 'PASS' in z['schema93'] and read('unity93')['officers']==376,'schema93, unity93')
check('한계 문서화',P('KNOWN-ISSUES.md').stat().st_size>1000,'KNOWN-ISSUES.md')
if __name__=='__main__':
 print(sum(x['passed'] for x in checks),'/',len(checks),[x['label'] for x in checks if not x['passed']])
 if not all(x['passed'] for x in checks):sys.exit(1)
 P('evidence/gates93.json').write_text(json.dumps({'sha':sha,'checks':checks},ensure_ascii=False,indent=1))
