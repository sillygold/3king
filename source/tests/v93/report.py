"""Regenerate web release reports from captured observations, without adding test runs."""
import os,sys,hashlib,json,statistics as st,collections as C
from pathlib import Path as P
os.chdir(P(__file__).resolve().parents[2]);sys.path.insert(0,'.')
from release import docs,VERSION,FINAL
def read(k):return json.loads(P('evidence/'+k+'.json').read_text())
def write(k,x):P(k+'.md').write_text(x.strip()+'\n')
def table(head,rows):
 return '\n'+'|'+head+'|\n|'+'---|'*(1+head.count('|'))+'\n'+'\n'.join('|'+'|'.join(str(z) for z in row)+'|' for row in rows)+'\n'
def sha(n):return hashlib.sha256(P(n).read_bytes()).hexdigest()
cand=VERSION+'.html';final=FINAL+'-WebFinal.html'
assert P(final).read_text().replace('V1.0 Web Final · 천하통일','V0.9.3 · 천하통일')==P(cand).read_text()
p=P('logs/webhtml')
if (p/'sha').exists():
 out=dict(sha=(p/'sha').read_text().strip(),completed=[json.loads(f.read_text()) for f in sorted(p.glob('*.json'))],failure={f.stem:f.read_text().strip() for f in p.glob('*.err')},checks={k:P('logs/'+k).read_text().strip() for k in ['webFinalUI','webFinalBrowser','webFinalFuzz']})
 P('evidence/webfinal.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
f=read('webfinal')
assert f['sha']==sha(final) and all('PASS' in s for s in f['checks'].values())
gates=read('gates93')
assert sha(cand)==gates['sha'] and all(k['passed'] for k in gates['checks'])
a=read('natural93');e=read('end93');b=read('auto93');q=read('peace93');w=read('world93');u=read('unity93')
win=[x for x in a if x.get('end')=='외교 통일']
write('README',f"""# 삼국지 생존기 · 난세의 인생 — 천하통일

[웹에서 시작](https://sillygold.github.io/3king/) · [개발 보고서](https://sillygold.github.io/3king/reports.html) · [현재 알려진 한계](KNOWN-ISSUES.md)

군령과 수련으로 공적을 쌓고 가신을 모아 태수와 도독에 도전하세요. 재야에서 시작해 나라를 세울 수도 있습니다. 본진의 **안건함**에서 목표와 미룬 이야기를 확인하고 **시간 진행**에서 정지 조건을 선택합니다. 군주는 안건함의 전선 지도에서 군단별 목표를 승인하고 **통일 진행**에서 남은 도시와 세력을 확인할 수 있습니다. 통일 이후에도 계속 플레이할 수 있습니다.

## 저장과 실행

`{final}` 한 파일로 실행할 수 있습니다. 브라우저에 따라 file 주소의 저장이 제한됩니다. 온라인판과 로컬 파일의 저장 공간은 다릅니다. 옮기기 전에는 저장 관리에서 내보내고 다른 위치의 빈 슬롯에 가져오세요. 브라우저 데이터 삭제와 시크릿 창 종료 시 로컬 기록이 사라질 수 있습니다. 플레이에 외부 서버와 계정이 필요하지 않습니다.

## 빌드

소스 압축파일을 풀고 루트에서 Python 3와 Node.js로 아래 순서대로 실행합니다.

```sh
python build.py
python tests/v93/gates.py
python build.py --web-final
```

첫 명령은 V0.9.3과 `dist/index.html`을 만듭니다. 마지막 명령은 보관된 증거와 후보 해시가 일치해야 최종 파일을 만듭니다. 저장된 검사 판정은 신규 시뮬레이션을 대신하지 않습니다. 소스 변경 후에는 해당 검사를 다시 실행해야 합니다. 템플릿은 `index.html`, 규칙은 `js/`, 콘텐츠는 `data/`, 화면은 `css/`에 있습니다.

`tests/v93/`의 Node 검사 파일은 루트에서 실행합니다. 웹 화면 검사에는 playwright-core와 Chromium이 필요하며 CHROME으로 실행 파일을 정합니다. 자료 내보내기는 `mkdir -p logs`, `node tests/v93/export.cjs`, `python tests/v93/migrate.py`, `python tests/v93/schema.py` 순서입니다. 스키마 검사는 jsonschema를 사용합니다. 보관된 결과로 보고서를 다시 만들 때는 `python tests/v93/report.py`와 Pandoc을 사용하는 `python tests/v93/reader.py`를 실행합니다. `python release.py`는 소스와 문서, 존재하는 이식 폴더 및 캡처를 묶습니다.

웹판 이후 개발 기준은 V1.0 Web Final이며 데이터와 저장 호환 기준은 0.9.3입니다. C# 이식 순서와 한계는 UNITY-MIGRATION-GUIDE.md를 참고하세요.""")
write('CHANGELOG',"""# 변경 기록

## 2026-12-28 · V1.0 Web Final

V0.9.3 후보의 필수 검사 14개를 검토한 뒤 배포 표기를 확정했다. 단일 HTML에서 판본 표기만 바뀌었다. 최종 파일로 화면·조작·통일 후 재시작·계승과 장기 인생 일부를 다시 검사했다.

## V0.9.3 · 천하통일

- 보류 가능한 선택과 즉시 대응을 구분하고 180일, 360일 자동 생활을 추가했다.
- 군단별 경로, 접경 원군, 전황 정산, 도시 특화와 시설 자동 계획을 연결했다.
- 칭왕, 통일 판정, 황제 즉위, 장수 인생 결말, 연대기와 왕조 기록을 추가했다.
- 60개 독립 사건과 10편의 연속 이야기를 넣고 통일 전후 보관과 날짜별 복사 기능을 추가했다.
- 이식 자료를 22개에서 37개 JSON으로 확장했다. 성장과 일반 작전 결과를 이전 판본과 비교했다.

## 기반 버전

V0.9.2 독립·건국과 국가 운영, V0.9.1 태수·도독, V0.8 가족·가신, V0.7 정예 부대·장비, V0.6.1 분리 빌드·영웅 시스템을 계승한다.""")
write('FINAL-DEVELOPMENT-REPORT',f"""# 천하통일 · 웹 최종 개발 보고

**V1.0 Web Final**　2026-12-28 UTC 빌드. 원본은 sillygold/3king의 V0.9.2 커밋 `7dfb8c182fd1c8c9510ebcb61a751c05f519b8cc`이다. 소스와 규칙 0.9.3, 웹 배포판 1.0이다. 아래 체크는 93절의 필수 경로가 작동한 범위를 뜻한다. 세부 확장 기능과 표본 제약은 별도로 공개한다.

{table('필수 항목|판정|evidence 파일 또는 검사 기록',[(x['label'],'테스트 통과',x['proof']) for x in gates['checks']])}
## 판본 식별

- V0.9.3 SHA-256　`{sha(cand)}`
- Web Final SHA-256　`{sha(final)}`

## 기능별 범위

- **구현 완료 및 테스트 통과**　단일 오프라인 실행, 보류와 긴급 정지, 승인 경로별 군단 이동, 위임 점령, 접경 원군과 귀환, 통일 조건, 즉위 및 자유 생활, 자녀 계승 경로, 이전 저장 복구와 보관함, 정적 JSON 생성.
- **부분 구현**　기존 모듈별 안건 처리 방식, 도독의 제한된 후속 작전, 동맹 지원의 작전 유형, 장수 은퇴와 왕조 보관. 60개 단편은 별도 ID와 선택 효과를 가지며 10편은 각 3단계다. 일부 후속 선택과 표현은 공유한다.
- **추가 수정 필요**　일부 장수의 기존 정지 설정과 생존 전술의 낮은 공격 승률. 대규모 회귀 수치와 실제 게임 경로는 FINAL-TEST-REPORT와 NATURAL-LIFE-PROGRESSION-REPORT에 구분했다.
- **미구현 및 미검증**　위임 전투의 실시간 관전, 무제한 왕조 보관, 모든 인생 5,000명의 검증, 폴드8 실기기 및 Unity 실행. 권리 확인은 파일과 제작 기록을 대상으로 했다. 법률 의견은 포함하지 않는다.

게임은 외부 통신 없이 실행된다. JS 규칙과 데이터, 실행 예제, 검사 원자료는 소스 ZIP에 수록했다. 에셋과 잔여 범위는 FINAL-ASSET-AUDIT 및 KNOWN-ISSUES를 참고한다.""")
def life(x,name):
 n=len(x['completed']);death=sum(bool(a['end']) for a in x['completed']);timeout=sum(v=='124' for v in x['failure'].values())
 return [name,n-death,death,len(x['failure'])-timeout,timeout,5000-n-len(x['failure'])]
lf=life(f,'V1.0 최종')
write('FINAL-TEST-REPORT',f"""# 최종 검사와 재현 방법

V0.9.3 개발 중 측정한 시뮬레이션과 최종 후보의 검사를 구분한다. Web Final은 표기 문구를 원복해 후보와 바이트 일치를 대조했다. 최종 HTML로 Chromium 화면 144건, 무작위 동작 5,000회, 오프라인 통일·재시작·계승, 아래 인생 표본을 별도 실행했다. 다른 표는 V0.9.3 개발 및 후보 검사다.

{table('검사|실행 범위|증거 또는 결과',[
('기존 회귀','16묶음','release-logs.json · suite93'),
('성장','7,776경로','growth93와 v092-growth 동일'),
('역사 전투','3,840판','base와 base-v092 비교'),
('일반 작전','1,440판','ops8와 ops8-v092 일치'),
('위임 전투','2,048판','combat92와 combat-v092 비교'),
('안건·자동 진행','50 + 3,400 + 비교 1,200','agenda93, auto93, paired93'),
('자연 성장','36명','natural93'),
('통일·계승','100개 세계','end93'),
('전선·협공·연속 명령','100 + 100 + 30','front93, joint93, routes93'),
('장기 세계','100개 × 30년','world93'),
('통일 이후','100개 × 20년','peace93'),
('서사','60 × 2 + 10 × 4','tales93'),
('저장과 긴급 조건','8묶음','safety93'),
('이식 자료','37종 JSON','unity93, schema93')])}
## 장기 인생

{table('판본|정상|게임 내 사망·종료|오류|시간 초과|미실행',[life(read('lives93'),'V0.9.3 후보'),lf])}
후보 행은 분리 소스에서 실행했다. 최종 행은 배포 HTML의 스크립트 53개를 직접 불러왔다. 첫 80명의 시드는 중복된다. 합산하지 않는다. 정상은 기존 lives 검사 종료점에 도달한 경우다. 각 인원의 seed, 나이, tick, 종료는 evidence/webfinal.json과 lives93.json에서 확인한다. 5,000명 전수 검사는 **미완료**다. Linux에서 다음 명령으로 8그룹 각 625명까지 분할 실행할 수 있다. 같은 폴더의 성공한 JSON을 건너뛰고 빌드 해시가 다르면 중단한다.

```sh
BUILD={final} LIFE_DIR=logs/webhtml COUNT=625 bash tests/v93/life.sh
```

## 장기 세계

세계 처리 1,080회씩 100개 중 {sum(x['war'] for x in w)}개는 대외전 조건을 추가했다. 매월 예비 병력과 자원 음수, 군단 ID, 세력과 도시 참조를 검사했다. 30년 후 군주 유지 {sum(x['alive'] for x in w)}개, 최소 예비병 {min(x['low'] for x in w)}명, 시설 등급 합 증가 {sum(x['end']['facilities']>x['start']['facilities'] for x in w)}개였다. 시설 자동 계획을 켜고 초기 농지 계획도 시도했으므로 자동 기능 단독의 효과량을 뜻하지 않는다. 저장 상태 JSON 크기는 평균 {st.mean(x['start']['bytes'] for x in w):,.0f} → {st.mean(x['end']['bytes'] for x in w):,.0f}바이트였다. 통일 이후 720회씩 100개는 별도 표본이다. 가족 및 건강 등 전체 생활 루프가 아닌 세계 처리기를 반복했다. 마지막 Node 힙 관측값은 {min(x['heap'] for x in q)/1048576:.1f}~{max(x['heap'] for x in q)/1048576:.1f}MiB다. GC를 고정하지 않아 메모리 누수 판정에 사용할 수 없다.

## 해석

기존 16개 묶음은 {', '.join(x.replace('PASS ','') for x in read('release-logs')['suite93'].splitlines())}다. 성장 비교는 216개 조건에서 각 36단계 출력을 대조했다. 해당 경로 밖의 모든 NPC·생존 조합에 대한 동등성 증명은 아니다. 주요 결과는 tests/v93/gates.py가 evidence에서 집계한다. 재실행 시 원자료를 덮어쓰므로 다른 경로에 압축을 풀어 사용할 것을 권장한다.""")

focus=dict(str='무력',cmd='통솔',int='지력',pol='정치',cha='매력')
def label(v):return str(v.get('end') or ', '.join(v.get('outcome') or v.get('why') or ['행동 상한']))
def span(x):return str(round(x,1))
keys=['join','elite','post','region','founded','end']
def totals(xs):return [len(xs)]+[sum(bool(x.get(k)) for x in xs) for k in keys]
starts=dict(cao='조조',trade='재야',kong='공융')
write('NATURAL-LIFE-PROGRESSION-REPORT',f"""# 실제 행동으로 성장한 36명의 결과

194년 시작, 최초 난수 50101 + 215534 × 번호. `tests/v93/natural.cjs`에서 G.create로 생성한 뒤 수련, 교류, 생업, 군령, 작전, 신청 및 협상 함수를 직접 호출했다. 능력치·재산·병력·관직을 덮어쓰지 않았다. 가신 상태를 초기화하고 의사결정마다 전투·강제 선택·회복·활동 순으로 처리했다. 상한은 1인당 1,200회 판단이다. 이 수치는 화면 클릭이나 서로 다른 날짜의 수와 다르다. 소속 장수 경로에서 우선 수련 하나를 정한 후 통솔과 매력 등을 함께 키웠다. 별도 만능형 단일 집단을 두지 않았다.

{table('출발 또는 우선 수련|인원|첫 가신|정예 확인|태수|도독|건국|통일', [['전체',*totals(a)]]+[[v,*totals([x for x in a if x[k]==f])] for k,d in [('start',starts),('focus',focus)] for f,v in d.items()])}
**건국 31/36, 통일 8/36(22.2%)**. 통일 8건은 모두 외교 경로였다. 이 중 {sum(all(x.get(k) for k in keys) for x in win)}건은 가신과 정예·태수·도독 모두 확인했다. 통일 나이는 {min(x['age'] for x in win)}~{max(x['age'] for x in win)}세, 시작 이후 평균 {st.mean(x['turn'] for x in win)/12:.1f}년, 평균 판단 횟수 {st.mean(x['actions'] for x in win):.0f}회였다. 호의와 병력 우위를 고려하여 귀순·합병부터 제안하는 절차다. 무력 경로의 자연 통일 성공률은 따로 산출하지 않았다. 실패에는 미편입 도시, 남은 세력과 정산 중인 사절·군단이 포함된다. 대기 안건이 계속 보이는 횟수는 실제 중단 횟수와 구분했다.

아래 연수는 월 단위 turn을 12로 나눴다. 태수·도독·건국 열은 세계의 10일 단위 시점이다. 최고 영토는 관찰한 최대치이며 빈칸은 확인하지 못한 단계다.

{table('번호|출발|우선|나이|년|판단|태수|도독|건국|최대 도시|결과 또는 남아 있는 조건',[[x['i'],starts[x['start']],focus[x['focus']],x['age'],span(x['turn']/12),x['actions'],*[x.get(k,'') for k in ('post','region','founded','max')],label(x)] for x in a])}
원자료는 evidence/natural93.json이다. initial과 마지막 능력, 시작 및 최종 소속, 상태 유효성, 지연 안건 관측 횟수가 있다.""")
modes=['고능력 장수','태수','도독','가신과 도독','가족과 도독','신생 군주','계승 군주','전쟁 중 군주','원정 위임 군주','통일 후 황제','두 전선','일반 장수','군주']
def stats(xs):
 n=len(xs);c=sum(x['days']==x['limit']*10 for x in xs)
 return [n,c,format(c/n,'.1%'),st.median(x['days'] for x in xs),sum(x['saves'] for x in xs)]
old=read('v092-auto');pr=read('paired93')
def batch(xs,mode):return [x for x in xs if x['limit']==9 and x['mode']==mode]
def stop(xs):return ' · '.join(k+' '+str(v) for k,v in C.Counter(x['stop'] for x in xs if x['stop']).most_common())
write('AUTO-PROGRESSION-REPORT',f"""# 중요 안건함과 자동 생활

미설정 군주는 긴급 사건만, 미설정 장수는 중요 사건에서 정지한다. 기존 저장에 명시된 설정은 유지한다. 개인 사건, 모든 사건 및 다음 사건까지 진행도 선택할 수 있다. 일반 보고와 성장 기록을 읽어도 선택이 남는다. 새로 보류한 생활 사건은 원칙적으로 54순까지 보관하며 만료 직전에는 긴급으로 승격한다. 일부 기존 초청은 별도 기한을 쓴다. 장소, 출현 자격, 보류 기한을 다시 확인한다. 사용자가 거절한 보류 사건에는 108순 재표시 제한을 둔다.

## 3,400회 시뮬레이션

tests/v93/auto.cjs에서 동일한 10일 처리기를 호출한다. 최초 3,240회는 기존 조건에 맞춘 비교군이고 1년 160회는 긴급만 정지하는 추가 시나리오다. days가 목표와 일치하면 마지막 날 사건이 있어도 기간 완료로 셌다.

{table('기간|시도|완료|완료율|중앙 일수|저장·재로드',[ [str(t*10)+'일',*stats([x for x in b if x['limit']==t])] for t in [1,3,9,18,36]])}
## 90일 결과

{table('조건|V0.9.2 완료|V0.9.3 시도|완료|완료율|중앙 일수|저장·재로드',[[modes[i],stats(batch(old,i))[1],*stats(batch(b,i))] for i in range(9)])}
고능력 비교군은 V0.9.2의 0/1,620에서 720/1,620으로 변했다. 평시 군주 360/360, 전시와 위임 군주 360/360으로 두 초기 목표를 넘었다. 이 표본에서 미위임 수도 위기는 없었다. 강제로 수도 공격을 발생시킨 별도 safety93 시나리오에서 정지를 확인했다. 기존 설정을 유지한 장수 및 지방관은 0/900으로 추가 개선이 필요하다. 90일 미완료 사유는 {stop([x for x in b if x['limit']==9])}이다.

{table('1년 시나리오|시도|완료|완료율|중앙 일수|저장·재로드',[[modes[i],*stats([x for x in b if x['mode']==i])] for i in range(9,13)])}
## 별도 일반 장수 비교

{table('194년 8세력|90일 달성 / 300|중앙 일수',[[v,sum(x['days']==90 for x in pr if x['m']==i),st.median(x['days'] for x in pr if x['m']==i)] for i,v in enumerate(['V0.9.2','V0.9.3','가신·자동 위임','추가 가족'])])}
동일 시드 장수는 두 판본 모두 137회 완료했다. 첫 고능력 표본과 섞지 않았다.

시간이 실제 증가한 {sum(x['saves'] for x in b):,}순마다 테스트 저장소에 쓰고 다시 읽었다. 날짜·지방 통치·군주 상태 불일치 0건, 정의한 필수 정지 조건 {sum(x['mandatory'] for x in b)}회 중 누락 0건, 단순 성장 정지 0건이었다. 같은 작전 재알림 8회 시도 중 중복 0건, 다음 ID는 별도 알림이었다. 보류 50건은 실행·도시 변경·기한 임박·만료·거절·복구·기존 설정을 분리 검사했다. 모든 무작위 사건에 대한 전수 보장은 아니다. 원자료는 auto93, v092-auto, paired93, edges92, agenda93, safety93이다.""")
write('UNIFICATION-REPORT',f"""# 왕위, 통일 조건과 최종 협상

거점 10곳, 국가 위신 20, 병력 1만, 소속 장수 2명, 치안과 민심 모두 50 이상인 도시 5곳과 공신 추대 회의가 칭왕 조건이다. 1~8자 왕호와 수도, 날짜, 공신 및 목표를 보존한다. 칭왕과 통일은 별개다.

통일 진행은 현재 시나리오에서 land가 있는 도시마다 소유자를 확인한다. 기준 시나리오는 72곳이다. 군주와 수도가 유효하고 모든 대상 도시가 자국령이며 다른 독립 세력이 없어야 한다. 진행 중인 이동, 전투, 외교, 원군, 수송, 잔여 세력, 필수 선택도 정리해야 한다. 마지막 상대와의 군사 회의는 한 번 기록한다. 비어 있는 인접 무주지에는 국고 40을 이전한다. 도시 없는 잔여군은 전력 우위, 정치·매력·위신, 자금 및 이동 조건을 충족해 귀순시켜야 한다. 동맹만으로는 완료할 수 없다.

{table('경로|통과|실행 조건',[[v,sum(x[1]==v for x in e),t] for v,t in [('무력 통일','완의 마지막 주둔군을 공성으로 점령'),('외교 통일','최종 합병 사절의 귀환과 편입'),('혼합 통일','선행 점령 이력 한 건을 설정한 뒤 합병'),('기존 왕조 계승','군주 계승 방식의 국가로 편입 완료')]])}
100개는 71개 도시를 이미 확보한 검증용 세계다. 외교 분기의 난수 입력을 0으로 고정해 성사 뒤 절차를 확인했다. 성공 확률 측정에는 사용하지 않는다. 남은 동맹국, 진군 중, 사절 이동 중, 즉위 직후 재호출의 잘못된 통일 승인은 관측되지 않았다. 칭왕 기록 {sum(bool(x[3]) for x in e)}건, 통일 뒤 성인 후계자로 전환 {sum(x[4] for x in e)}건이었다. tests/v93/setup.cjs 및 final.cjs, evidence/end93.json을 참조한다.""")
front=read('front93');joint=read('joint93');rt=read('routes93')
write('MULTI-FRONT-WAR-REPORT',f"""# 다중 전선과 도시 발전

전선 지도에서 보유 군단별로 이름·경로·성향·재보급과 도독 지휘를 지정한다. 승인 경로는 연결 도시 최대 12곳이며 동시에 12개 명령까지 기록한다. 실제 이동은 기존 군단 수송과 공격 명령을 거친다. 이미 출정했거나 한 군단에 두 명령이 있는 경우를 거부한다. 도독 교체, 관할 이탈, 보급 부족, 사기 30 미만, 잔존 병력 부족, 도로 단절, 전투 실패와 교전권 상실 시 재검토한다. 후속 명령 취소와 진행 중인 전투의 전략적 철수는 별개다.

## 허창의 두 군단

공성군 2,600명은 완으로, 주력 1,800명은 진류로 보냈다. 동맹군은 서쪽 전선 지원을 맡았다. 두 세트는 상대 병력과 협정 변경 조건이 다르다.

{table('조건|세계|두 곳 점령|한 곳 점령|점령 없음',[[n,len(xs),xs.count(2),xs.count(1),xs.count(0)] for n,xs in [('기본 배치, 협정 변경 포함',[sum(x[3]) for x in front]),('주둔군 600~2,000명',[sum(v[1] for v in x['attacks']) for x in joint])]])}
기본 배치는 완 6,801명, 진류 7,563명으로 양쪽 모두 열세였다. 전력 차이를 무시하는 승리 보정은 넣지 않았다. 16순 동안 각 세력 병력 장부와 유효성, 귀환과 재로드를 확인했다. 추가 시험은 조정한 주둔군 차이를 세력 총병력에 반영하고 32순씩 정산했다.

연속 명령 30개 세계는 완·신야·양양 주둔군을 각 140명으로 설정했다. 허창에서 신야로 바로 건너뛰는 시도를 거부했다. 허창 → 완 → 신야 승인 후 10건을 중도 취소했고 해당 10건의 신야 공격은 없었다. 나머지 20건 중 {sum(x['at']=='신야' for x in rt)}건이 신야까지 진출했다. 세 차례 재로드와 50순 추적을 실시했다. 원자료는 front93, joint93, routes93이다.

## 특화와 위임

농업·상업·군사·기병·수군·공성·인재·방어·수도를 구분한다. 자동 시설은 선택 사항이다. 도시별 특화와 위기, 군량 300 미만, 시설 등급, 재상·태수·수도 유무, 국가 시설 예산과 시재 보유액을 검사한다. 필요 차액만 국가에서 이전하고 건설 실패 시 되돌린다. 주요 시설의 목표 등급을 인구 규모로 구분한다. 자동화의 범위는 승인 경로와 기존 내정·복구 방침까지다.""")
write('ALLIANCE-ARMY-REPORT',f"""# 동맹군의 출진과 귀환

공동의 적, 전쟁·휴전 상태, 관계 점수, 동맹군 수도의 위협, 접경 출발지, 군량, 도착 가능 시점을 확인한다. 같은 동맹이 중복 출동하지 못한다. 출발지 주둔군과 해당 국가 군량을 차감하고 작전 ID로 전장에 연결한다. 도착한 부대만 공격 또는 방어 전력에 기여하고 생존자는 본국으로 귀환한다. 플레이어 소유로 바뀌지 않는다.

기본 시험 100회에서 이각군 장안성동 파병은 처음 {front[0][1]:,}명이었다. 실제 협공 기록 {sum(any('협공' in v for v in x[2]) for x in front)}건, 전투 합류 전 중단 42건이었다. 4회 중 1회는 동맹을 종료하고 6회 중 1회는 교전 상태를 해제하는 두 조건이 일부 겹쳤다. 재저장 후 원군 목록이 비워질 때까지 확인했다. 추가 joint93 100건에서는 출발 직후 총병력 불변과 출발지 차감, 군량 감소가 파견량과 같은지 확인하고 32순간 4세력의 병력 항목 합계를 대조했다.

접경 군사 지원과 기존 외교 보급이 대상이다. 독자적인 장거리 동맹 AI와 다자간 영토 분배, 모든 방어전 조합은 미검증이다. 원군 손실과 군량은 front93 및 joint93의 전선 기록에서 확인할 수 있다.""")

current=read('combat92');previous=read('combat-v092')
def vs(x,i):
 return [sum(r['win'] for r in x if r['g']==i and r['att']==side) for side in [True,False]]
def result(i,title):
 rows=[x for x in current if x['g']==i]
 return [title,*vs(previous,i),*vs(current,i),*[round(st.mean(x[k] for x in rows),1) for k in ['loss','food']],sum(r['withdraw'] for r in rows),sum(r['capture'] for r in rows)]
def total(rows):return ' · '.join(('공격' if v else '수비')+' '+str(sum(r['win'] for r in rows if r['att']==v))+'/1,024' for v in [True,False])
past=read('base-v092');now=read('base')
def trials(v):return [sum(z[0] for z in v['rows'][i::4]) for i in range(4)]
def survive(v):
 rows=v['rows'][3::4];return [sum(t[j] for t in rows) for j in (0,7,8)]+[sum(bool(t[8]) and t[2]<=5 for t in rows),sum(t[3] for t in rows)]
write('DELEGATED-BATTLE-REPORT',f"""# 위임 전투 및 기존 전투 회귀

## 군단 2,048판

장수 및 부대 조건별 공격 128판, 수비 128판이다. 기준 2,400명, 공격은 완 주둔군 1,000~3,300명, 수비는 허창 주둔 300명과 침공군 3,000~6,100명이다. 지휘자 능력은 기존 값에 부족분만 더해 목표 수준을 맞췄다. 공격 성향을 순환하고 손실 제한은 40을 사용했다. V0.9.2는 {total(previous)}, 이번 검사는 **{total(current)}**였다.

{table('조건|이전 공 승|이전 수 승|공 승|수 승|평균 손실|평균 군량|철수|점령',[result(i,n) for i,n in enumerate(['55 기준','95 기준','정예 경험 810','천명신궁','가신 기본','하후돈','조인 1,200 협공','850명'])])}
수치는 tests/v92/battle.cjs와 evidence/combat92.json, combat-v092.json에 대응한다. 조인 군단은 공격 명령에서 협공한다. 타국 연합군 지원은 별도의 front93과 joint93 시험에 포함된다. 생존을 포함한 전체 공격과 방어의 손실·군량 평균은 조건별 256판 기준이다.

세계 전력 계산은 지휘관의 유효 능력, 적성, 공적, 보유 기술과 장비, 군단 병력·훈련도·사기·경험을 쓴다. 장비 보정 합계는 15% 이내다. 공격은 지형과 병종, 군량, 공성과 협공 효과를 적용하고 실제 도착한 원군을 합산한다. 위임 보고의 기술과 장비는 전력 보정이다. 전술 턴에서의 개별 발동이나 타격 영상을 생성하지 않는다. edges92의 같은 전력 3,735 대 668에서 거점 작전은 전략적 성공으로 끝났고 도시 공격에서만 점령했다.

## 역사 전투 3,840판

직급 4, 직속 1,000명, 사기·군량 100, 훈련도 70, 시드별 생성 능력치. 각 성향 분모는 60, 각 진영 합계는 240이다. 이전과 같은 난수 입력을 사용했다.

{table('전투|진영|이전 승|현재 승|공격|균형|방어|생존',[[['광종','호로관','하비','역경','관도','적벽','이릉','오장원'][i//2],['공','수'][r['side']],sum(trials(past[i])),sum(trials(r)),*trials(r)] for i,r in enumerate(now)])}
{table('생존 공격|판본|승|전략 성과|철수|5턴 내 철수|잔존병 합계',[[n,v,*survive(ss[i])] for n,i in [('하비',4),('역경',6)] for v,ss in [('0.9.2',past),('0.9.3',now)]])}
조기 철수의 예외 범위를 해당 공성 상황으로 좁혔다. 하비는 변화가 없고 역경은 1승이 늘었으나 잔존병 합계가 줄었다. 생존 공격의 낮은 승률은 추가 검토 대상으로 남긴다. 일반 작전 12종 1,440판의 결과 배열은 이전과 {'일치한다' if read('ops8')==read('ops8-v092') else '다르다'}. 전투 원자료는 base, base-v092, ops8, ops8-v092에 있다.""")
write('ENDING-REPORT',"""# 엔딩 및 인생 기록

통일 시점의 인물, 날짜·나이, 위명·국호, 평가, 가족·가신 이름, 장비와 최대 4개의 대표 군단·직속대를 스냅숏으로 남긴다. 조건을 만족한 업적을 모두 표시한다. 한 왕조 재건과 만능 영웅을 차례로 우선하고 그 외에는 아래 순서의 첫 업적을 대표로 삼는다. 없으면 ‘천하의 황제’를 사용한다.

|황제 업적|기준|
|---|---|
|천하무쌍의 황제|무력 90 이상과 개인 승전 또는 점령|
|신산귀모의 황제|지력 90 이상과 국가 위신 20 이상|
|전설의 군신|통솔 90 이상과 점령 또는 군단 승리 기록|
|백성의 황제|정치 85 이상과 민심 75 이상인 도시가 절반 이상|
|인덕의 황제|매력 85 이상과 합병 또는 귀순|
|천하의 만능 영웅|다섯 기본 능력 모두 90 이상|
|가문의 영광|배우자와 자녀 기록|
|충성스러운 가신단|가신 3명 이상, 가신 중 공적 10 이상|
|한 왕조의 재건|한 세력을 군주 계승으로 이음|
|새로운 시대의 창시자|군주 계승 외 건국|

장수 연대기에서는 무력·지력·승전·통솔·정치·신임·가신과 매력·가문 명성에 따라 여덟 가지 결말을 고른다. 평화로운 은퇴는 무조건 열려 있으며 전투·포로·필수 선택 중에는 기록할 수 없다. 은퇴 결말은 한 번만 기록한다. 인생 기록은 최대 240개이며 구형 저장본의 누락된 과거 날짜를 지어내지 않는다.

통일 시험 100건에서 결말과 중복 실행 차단을 확인했다. 18개 조건의 모든 실제 생애 조합은 미검증이다. 신규 단편 여섯 주제 각 10개에 두 선택을 실행하고 10개 연속 이야기의 4개 분기씩을 실행했다. 160경로에서 같은 순 중복 선택 방지, 다시 불러오기, 연속 이야기 중간 장면과 마지막 효과의 차이를 확인했다. tests/v93/content.cjs 및 evidence/tales93.json에 경로별 선택과 효과가 있다.""")
write('POSTGAME-REPORT',f"""# 통일 후의 자유 생활과 국가 계승

통일이 끝나면 민생·교육·복구와 일반 내정을 권장하고 도시는 치안에 맞춰 복구와 민생 방침을 적용한다. 시간은 계속 흐른다. 개인 수련·장비·교류와 가족 생활 메뉴를 계속 이용할 수 있다. 자동 생성한 외부 위협을 넣지 않았다.

통일된 세계 100개에서 기존 세계 처리기를 720순씩 실행했다. 매년 72개 도시 보유, 남은 독립국·진군 없음, 전쟁 수 불변, 예비병 음수 없음, 저장 유효성을 검사했다. 마지막 상태 크기는 {min(x['size'] for x in q):,}~{max(x['size'] for x in q):,}바이트다. 검사 원자료는 peace93이다. 이는 세계 모의 시험이며 개별 가족의 모든 행동을 20년씩 검사한 결과는 아니다.

군주직만 넘기거나 조건을 갖춘 성인 자녀로 주인공을 바꾸는 기존 기능을 이어 쓴다. 자녀 계승 {sum(x[4] for x in e)}건에서 국가 재정·병력·시간 유지와 재로드를 확인했다. 브라우저에서도 즉위 후 10일을 보내고 새로고침한 뒤 자녀로 계승했다. 멸망 또는 양위 후 재야로 국가를 떠나려면 군단, 수송, 전쟁 및 교섭을 정리해야 한다. 이전 국가는 독립 ID로 최대 12개까지 보관한다. 재건 시험은 멸망 및 양위 각 1건으로 재건 가능한 거점으로의 위치를 설정한 조건 시험이다. 12대 연속 재건은 미검증이다.""")
write('SAVE-MIGRATION-REPORT',"""# 저장 이전 및 복구

기존 로컬 키와 버전 60을 유지한다. 새 저장에는 dataVersion 0.9.3을 기록한다. 이전 데이터에 front93, final93, 통일 기록과 연대기가 없으면 해당 기능을 이용할 때 초기화한다. V0.9.2에서 생성한 시험 세이브에는 철검 두 개, 장착 상태, 가신, 관할권, 군단, 군주 계승과 원정 중인 상태를 담았다. 원래 필드의 직렬화값을 새 엔진으로 읽은 값과 대조하고 10순 진행 후 전쟁 정산을 확인했다.

## 복구 방법

1. 진행 중 기록은 10일 처리마다 저장한다. 정기 보관은 슬롯마다 90일 간격 최대 5개다.
2. 통일 직전은 마지막 영토의 정산을 끝내고 즉위 확인을 하기 전이다. 통일 직후와 별도로 한 쌍을 보관한다.
3. 보관함에서 필요한 기록을 내보내거나 빈 슬롯에 복사한다. 통일 후 원본을 직접 덮어쓰지 않는다.
4. 저장 공간이 부족하면 날짜별 보관부터 정리한다. 브라우저의 사이트 데이터 삭제로 모든 로컬 슬롯을 잃을 수 있어 중요한 기록은 기기 파일로 내보내기를 권장한다.

## 확인한 오류 경로

tests/v93/safety.cjs의 8개 묶음에서 이전 원정 이전, 중복 원군 차단, 손상본 복구, 잘못된 버전과 중복 군단 거부, 왕위와 즉위 전후 보관, 저장 실패 시 변경 취소, 5개 날짜와 전후 두 사본, 빈 슬롯 복원, 저장소 용량 초과를 확인했다. 용량 제한은 저장소의 쓰기 실패를 모의했다. 별도 Chromium에서 실제 localStorage와 새로고침을 검사했다. 양위·멸망 후 재건과 수도·건강 위기도 포함했다. 기존 구형 저장과 모든 진행 중 전술 전투의 조합을 새로 전수 검사하지는 않았다.""")
ui=read('layout93')
write('UI-TEST-REPORT',f"""# 모바일 화면과 무작위 조작

Chromium의 오프라인 렌더러에서 테스트 상태를 주입해 실제 게임 뷰를 열었다. 태블릿과 휴대전화 크기는 CSS 픽셀이다. 캡처는 대사와 전투 결과가 들어 있는 검증용 저장 상태이며 자연 성장한 한 인물의 연속 기록은 아니다.

{table('너비 × 높이|화면|44px 미달|수평 넘침 또는 잘림|잘못된 값',[[str(w)+' × '+str(h),len(items),sum(len(x['small']) for x in items),sum(x['cut'] or x['over']>2 for x in items),sum(x['invalid'] for x in items)] for w,h in dict.fromkeys((x['width'],x['height']) for x in ui) for items in [[x for x in ui if (x['width'],x['height'])==(w,h)]]])}
16종 화면은 {', '.join(dict.fromkeys(x['title'] for x in ui))}이다. 대상은 열린 대화창의 표시 중인 버튼·입력·선택과 체크박스의 레이블이다. 가로 2px 오차를 허용했다. 대화창의 세로 스크롤은 허용한다. 412px 16장, 800px 4장과 360px 1장을 별도 캡처 ZIP에 수록했다.

## 조작 범위

허용한 메뉴 중 활성 버튼을 시드로 선택해 50묶음 × 100회, 총 {len(read('fuzz93')):,}회 실행했다. 서로 다른 동작 키는 {len(set(read('fuzz93')))}개였다. 360×640과 800×480을 교대로 설정하고 10회 저장 상태 재로드를 포함했다. 대상 메뉴에서 페이지 실행 오류나 다음 선택 불가를 발견하지 못했다. 전투 배속과 모든 파괴적 조작, 기기 뒤로가기, 모든 확대율과 물리적 회전은 이 시험의 범위를 벗어난다. 스크립트 주입 없이 별도로 통일 버튼부터 황제 생활과 계승까지 검사했다. 실제 폴드8 및 저사양 스마트폰은 미검증이다.

tests/v93/mobile.cjs, browser.cjs, fuzz.cjs와 evidence/layout93.json, fuzz93.json, webfinal.json을 참조한다.""")
assert all(P(k).is_file() for k in docs)
print(len(docs),'documents',lf)
