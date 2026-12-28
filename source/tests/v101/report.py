"""Regenerate the V1.0.1 balance and release notes from the committed measurements."""
from pathlib import Path as P
import json,statistics as st,hashlib,os
os.chdir(P(__file__).resolve().parents[2])
def read(k):return json.loads(P('evidence/'+k+'.json').read_text())
def write(name,s):P(name+'.md').write_text(s.strip()+'\n')
def digest(name):return hashlib.sha256(P(name).read_bytes()).hexdigest()
def table(t,rows):
 def line(a):return '| '+' | '.join(str(x) for x in a)+' |'
 return '\n'.join([line(t),line(['---']*len(t))]+[line(r) for r in rows])
app='SamgukjiSurvival-v1.0.1-WebFinal.html'
sim,base,check=map(read,['sim101','pilot101','protect101'])
ages=sim['ages']
def get(plan,mode='hero',stat='int'):
 return next(r['summary'] for r in sim['out'] if r['stat']==stat and r['plan']==plan and r['mode']==mode)
def means(plan,mode='hero',stat='int'):return [q['mean'] for q in get(plan,mode,stat)]
def fx(v):return f'{v:.2f}'
def summary(values):
 return [fx(st.mean(values)),f'{st.median(values):g}',f'{min(values):g}',f'{max(values):g}']
def stats(r):return [fx(r['mean']),r['median'],r['min'],r['max']]
def group(label,rows):
 return '\n\n### '+label+'\n\n'+table(['경로',*ages],[[k,*[fx(i) for i in y]] for k,y in rows])
def eight(r):
 return [f"{x['mean']:.2f} / {x['median']:g} / {x['min']:g}–{x['max']:g}" for x in r]
career=[read('career100'),read('career101')]
assert all(len(v)==72 and all(len(r['samples'])==8 for r in v) for v in career)
def world(version,focus):
 return [r['samples'] for r in career[version] if r['focused']==focus]
def scores(v,f,i):return [r[i]['int'] for r in world(v,f)]
def ratio(v,f):return fx(100*st.mean(r[-1]['n']/r[-1]['elapsed'] for r in world(v,f)))
def mean(v,f,i):return fx(st.mean(scores(v,f,i)))
def target(f,i):return '–'.join(map(str,sim['targets'][f][i]))
names=['일반','집중']
curve=json.loads(P('unity/growth.json').read_text())['rows']
tiers=[]
for n,r in enumerate(base['sample']):
 lo=r['level'];hi=base['sample'][n+1]['level']-1 if n<10 else 99
 a=curve[lo];assert a['fast']==r['old']
 tiers.append([f'{lo}–{hi}',a['fast'],r['initial'],a['hero'],fx(a['hero']/a['fast']),a['real']])
write('GROWTH-BALANCE-REPORT',f"""# 영웅 성장 밸런스 · V1.0.1

새 인물의 추천 방식은 **영웅 성장**이다. 지력 60으로 출발한 16세 인물이 조조군에서 실제 행동을 선택한 비교에서 일반 수련의 평균은 20세에 {mean(0,0,1)} → {mean(1,0,1)}, 25세에 {mean(0,0,3)} → {mean(1,0,3)}이었다. 집중 수련은 20세 {mean(1,1,1)}, 25세 {mean(1,1,3)}였다. 수치는 장비를 뺀 기본 지력이다.

## 무엇을 조정했나

영웅과 초고속은 같은 행동에서 같은 경험치를 받는다. 영웅은 표의 요구량만 다르다. 80을 넘으면 지도와 전공의 고정 보상 가치가 커진다. 90에서 한 단계에 710, 95에서 1,400, 98부터 2,450이 든다. 나이별 상한은 없다. 목표는 평균적인 성장 속도이며 개인별 보장 범위는 아니다.

{table(['현재 기본치','V1.0 쾌속 = 초고속','초기 제안','영웅 확정','확정 배율','현실·구 일반'],tiers)}

초기 제안은 정수 반올림했다. 기존 수련 모형에서 20세 평균이 일반 {base['initial'][0][1]}, 집중 {base['initial'][1][1]}까지 올라갔다. 60–84 구간을 더 늦추고, 90 이후에는 초기안의 과도한 누적 부담을 덜어 40세에도 전설적인 영웅이 될 수 있도록 했다. 80대에서 실제 소모량은 계속 증가한다. 희귀 지도와 전쟁 보상은 보존했다.

## 경험치 계산

- `data/growth.js`의 `gain`과 `need`가 기준이다. 기본치 100이면 추가 경험치는 없고, 상승할 때 현재 구간 비용을 차감한 뒤 잔여분을 다음 구간으로 넘긴다. 100 도달 시 잔량은 0이다. 장비를 포함한 실전치는 100을 넘을 수 있다.
- 영웅·초고속 수련의 기초 경험치는 13–24의 균등 정수에 70 미만 1.9, 70–79는 2, 80 이상 2.15를 곱한다. 방법 계수는 직접 1, 자동 혼자 0.9, 수련장 1.5다. 반복 수련 감점과 잠재력 초과 감점은 없다.
- 다른 행동의 기초량은 `min(130, 입력값 × 계수)`다. 역사 1.6, 지도 1.8, 나머지는 입력 15 이상 1.55, 미만 1.15다. 전투와 사건 원래의 입력값은 바꾸지 않았다.
- 수령량은 `max(1, round(기초량 × 방법 × 재능 × (1 + 보너스/100) × 연령))`이다. 기존 연령 계수는 30세 미만 1.1, 30–49세 1, 50–59세 0.95, 60세부터 무력 0.8과 기타 0.9다. 연령 계수는 상승을 봉쇄하지 않는다. 보너스에는 능력별 특성, 공통 특성, 고아 출신, 지력 서적, 지도 학습이 적용된다.
- 현실과 구 일반은 V1.0의 `scale`, `tier52`, `ageRate`, 잠재력과 연속 수련 보정을 그대로 쓴다. `rate53`은 각각 0.75와 1이다. 자세한 분기는 이식 자료의 GameRules/Web/data/growth.js에서 확인할 수 있다.
- `js/legend54.js`는 영웅·초고속 특별 지도의 기본치 직접 상승 보상을 2–5로 유지한다. 적용 직전 90 이상이면 +1이며 100을 넘지 않는다. 사건 ID 횟수와 선택 토큰으로 같은 보상 재사용을 막는다. 일반 사건이나 지도의 모든 선택에 이 보상이 붙지는 않는다.
- 역사 장수, 가신, 자녀의 독립적인 경험치 및 교육식을 유지했다. 진급, 기술, 전용 장비, 관직의 해금 조건도 그대로다.

## 결과를 읽을 때

통제된 혼합 일정은 일반과 집중 각각 8개 연령의 평균·중앙값이 목표에 들었다. 실제 세계 행동에서는 집중 수련의 23·28·30세 평균이 상단을 각각 {float(mean(1,1,2))-83:.2f}, {float(mean(1,1,4))-92:.2f}, {float(mean(1,1,5))-95:.2f} 넘었다. 구형 모형처럼 수련 외 경험치가 적으면 일반 성장도 더 느리다. 연령 제한이나 추가 획득량 감점은 적용하지 않았다. 자세한 분포와 일정은 GROWTH-SIMULATION-REPORT.md에 있다.""")

worldstats=table(['나이','수련','목표','V1.0 평균','V1.0.1 평균','중앙값','최소','최대'],[
 [age,names[f],target(f,i),mean(0,f,i),*summary(scores(1,f,i))] for i,age in enumerate(ages) for f in range(2)])
body=f"""# 성장 시뮬레이션 · V1.0.1

## 실제 게임 행동으로 비교한 지력

장비 효과를 제외했다. 194년 조조군, 16세 지력 60, 잠재력 75, 농민, 자립심, 평범한 재능으로 맞춘 뒤 실제 게임의 시간과 상태를 진행했다. V1.0 기본 쾌속과 V1.0.1 기본 영웅 각각 일반 36명, 집중 36명이다. 동일 시드와 행동 규칙을 사용했다. 결과에 따라 다음 행동이 달라질 수 있다.

{worldstats}

일반은 수련 비중 15–25%, 집중은 40–60%를 균등 배정하고 누적 수련 횟수가 계획보다 적으면 지력을 수련했다. 필수 사건과 회복, 생활비 확보, 의뢰를 우선하고 남는 시간은 일·탐험·휴식에 사용했다. 수련 중 25% 확률로 수련장을 이용했다. 최대치 이후에는 수련을 멈춘다. 40세까지 실제 경과 시간 중 수련 비중은 V1.0 일반 {ratio(0,0)}%, 집중 {ratio(0,1)}%, V1.0.1 일반 {ratio(1,0)}%, 집중 {ratio(1,1)}%였다. 특정 플레이 방식을 재현한 결과다. 모든 출신이나 재능에 대한 추정치는 아니다.

## 경험치 모형에서의 연령별 분포

기존 `growth55.cjs`는 구 성장 방식 3종, 초기치 6종, 재능 2종, 활동 6종, 시드 36종으로 구성된 7,776경로다. 두 버전에서 같은 결과를 확인했다. 이 검사의 원래 연령과 분위수는 그대로 보존했다.

새 검사는 별도로 영웅·초고속·현실·구 일반 4종 × 6유형 × 9일정 × 36시드 = 7,776경로다. 16세, 기본치 60, 평범한 재능, 농민, 잠재력 75, 초기 경험치 0에서 시작한다. 10일씩 864회 진행하고 매년 36번째 처리 후의 값을 쓴다. 난수는 55400–55435를 시작값으로 쓰는 32비트 선형 합동식이다. 중앙값은 정렬 후 가운데 두 값의 평균이다.

{table(['나이','수련','목표','평균','중앙값','최소','최대'],[[age,k,target(f,i),*stats(get(k)[i])] for i,age in enumerate(ages) for f,k in enumerate(names)])}

- 일반·집중은 같은 수련 비중과 수련장 비율을 쓴다. 24번째 수련에 성실 특성을 부여한다. 이동·휴식으로 전체의 25%를 비우고, 수련을 제외한 남은 시간에 25% 확률로 군령 경험치 22, 25% 확률로 생업 9–17을 주력 능력치에 입력한다. 나머지는 주력치 보상이 없다. 자동은 혼자 수련할 때만 효율 90%다.
- 전쟁 일정은 같은 일반 수련과 이동·휴식 이외에 33% 확률로 30–54 사이의 6 단위 보상, 그 외 12를 입력한다. 역사 보정 확률은 8%다. 임의 전투의 실제 승률을 예측하지 않는다.
- 특별 사건과 명장 지도 일정은 1년 후부터 3년 간격으로 해당 능력에 맞는 일회성 카드의 성공을 가정한다. 서로 다른 ID만 사용한다. 그 외 활동의 절반은 사건 12·20 또는 지도 13–24다. 이 모형은 보상의 가치를 비교한다. 방문 확률이나 실제 자격을 추정하지 않는다.
- 기존 일반·집중은 `growth55`의 틈틈이·집중 일정처럼 수련 외 시간의 21%만 8–20의 부수 경험치를 주고 별도 특성을 부여하지 않는다. 일반 25세 평균 {means('기존 일반')[3]}로 목표보다 낮다. 초기 배율 검토도 이 조건으로 했다.
- 무장·책사·지휘관·문관·인덕은 각각 무력·지력·통솔·정치·매력 하나에 집중한다. 동일 재능과 동일 입력을 쓰면 같은 결과가 나올 수 있다. 만능은 경험치를 받는 활동마다 다섯 능력을 순환한다. 이때만 인물별 다섯 기본치의 평균을 쓰므로 단일 주력치 목표와 직접 비교하지 않는다.

원자료는 `evidence/career100.json`, `career101.json`, `growth100.json`, `growth101.json`, `pilot101.json`, `paths101.json`과 `sim101.json`이다. 마지막 두 파일은 id로 결합할 수 있다.
"""
body+=group('동일한 구형 일정의 단계별 평균',[(tag+' '+names[f],a[f]) for tag,a in [('V1.0',base['fast']),('초기 배율',base['initial']),('확정',[means('기존 '+n) for n in names])] for f in range(2)])
body+=group('혼합 일정의 모드별 평균',[(title+' '+k,means(k,m)) for m,title in [('hero','영웅'),('fast','초고속'),('normal','구 일반'),('real','현실')] for k in names])
body+='\n\n## 영웅 성장 6유형 상세\n\n각 칸은 **평균 / 중앙값 / 최소–최대** 순서다. 모든 칸의 표본은 36명이다. 전체 모드별 세부 분포는 Unity의 growth-simulation.json에도 수록했다.'
for code,name in zip(['str','int','cmd','pol','cha','all'],['무장','책사','지휘관','문관','인덕','만능']):
 body+='\n\n### '+name+'형\n\n'+table(['일정',*ages],[[r['plan'],*eight(r['summary'])]for r in sim['out'] if r['mode']=='hero' and r['stat']==code])
write('GROWTH-SIMULATION-REPORT',body)
write('SAVE-MIGRATION-REPORT',f"""# V1.0 저장과 성장 방식 변경

## 이용 방법

기존 슬롯을 이어서 연다. 본진의 **설정 → 성장 방식**에서 영웅 성장을 직접 선택하면 그 인물의 진행률을 환산해 저장한다. 취향에 따라 초고속이나 현실로 변경할 수 있다. V1.0 일반 성장으로 플레이하던 인물은 구 일반으로도 돌아갈 수 있다. 저장 공간이 부족해 기록할 수 없으면 설정 변경을 취소한다.

새 게임의 추천값은 hero다. 타이틀 설정에서 지정한 기존 초고속·현실 선호는 유지된다. 저장 슬롯의 pace는 새 게임 설정과 별개다. 이전 슬롯의 fast는 V1.0 쾌속, real은 현실, normal은 구 일반이다. V1.0에서 pace가 생략된 슬롯은 기존처럼 fast로 해석한다. 0.5.3 이전의 구형 경험치 눈금은 종전 전환 절차를 거친다.

## 반올림과 중복 방지

현재 기존 요구량과 새 요구량이 다른지 능력별로 확인한다. 요구량이 같으면 변환이 필요 없다. 진척률 a/b를 새 눈금으로 옮길 때 `min(새 요구량 − 1, floor(a × 새 요구량 / b + 0.5))`를 쓴다. 정수 표시에서 최대 1 EXP 미만의 오차가 생긴다. 모드 변경만으로 다음 단계에 오르지 않는다. 기본치 100은 그대로다.

`state.fractions54[k]`에는 [기본치, 원래 경험치, 원래 요구량, 표시 경험치]를 기록한다. 기본치, 표시량과 환산 검증이 모두 맞을 때만 재사용한다. 다음 실제 경험치를 얻거나 직접 상승 보상·가문 계승이 발생하면 해당 기준을 지운다. `normal101`은 이전 일반 모드로 돌아갈 수 있는 선택 필드다. 저장 버전은 60을 유지하며 dataVersion은 1.0.1이다. V1.0이 기록한 0.9.3, 0.9.2와 기존 버전 변환도 지원한다.

## 확인 결과

{table(['기존 pace','기본 지력','실전','기존 EXP','영웅 EXP','왕복 EXP'],[[r[k] for k in ['from','level','effective','before','after','restored']] for r in check['saves']])}

실제 V1.0 HTML에서 20세 지력 85, 오자병법 +2로 실전 91, 가신·도독·건국·출정 상태를 구성했다. 기존 상태 전체와 복원한 상태를 비교했다. 변경 후 새로 불러와 원래 방식으로 되돌리고 원정을 진행했다. 네 경우 모두 50%를 보존했다. 별도 가문·전선·통일 표본에서 저장 실패 취소와 복구, 가족 관계, 보유 자산과 능력치도 확인했다.

1–100 전 구간과 네 모드에서 0, 절반, 상한 직전의 서로 다른 시작 경험치를 골라 11,920회 왕복했다. 획득 직후 1,192건을 추가 대조했다. 지력 99의 마지막 1 EXP에서 100으로 성장한 후 잔량 0, 장비 포함 {check['cap'][1]}을 확인했다. 지도 선택 후 저장 복구와 같은 토큰의 재사용도 차단됐다.

이전 버전에서 새 저장을 읽는 역호환은 보장하지 않는다. 기기나 브라우저, 파일 실행 경로를 바꾸기 전에 기존 슬롯을 파일로 내보내는 편이 안전하다. 실제 사용자 기기 저장은 열람하거나 수정하지 않았다.""")

control,players,extended=map(read,['natural100','natural101','extended101'])
comparisons=read('regression101')
assert comparisons['build']==digest(app) and comparisons['baseline']==digest('tests/fixtures/v100.html')
assert all(len(v)==36 and all(r['valid'] and not r.get('error') for r in v) for v in [control,players,extended])
def times(group,k):
 a=[r[k]/36 for r in group if r.get(k)!=None]
 return f'{len(a)}명 · '+(fx(st.median(a))+'년' if a else '—')
def unified(group):return sum('통일' in (r.get('end') or '') for r in group)
def founded(group):return sum('founded' in r for r in group)
milestones=[('rankUp','첫 군사 계급 상승'),('hero','첫 기술 조건'),('special','특별 보직 신청 가능'),('troop','특수 병종 접근'),('elite','정예병 이상 관측'),('craft','전용 장비 제작 가능'),('join','가신 합류'),('post','태수 임명'),('region','도독 임명'),('founded','독립·건국')]
auto=read('auto93')
assert len(auto)==3400 and all(r['saves']*10==r['days'] for r in auto)
matches=[]
for k,name in [('growth','기존 성장'),('battle','역사 전투'),('ops','일반 작전')]:
 a=read(k+'100');b=read(k+'101')
 assert a==b and digest('evidence/'+k+'101.json')==comparisons['equal'][k]
 n=len(a['out'])*a['n'] if k=='growth' else sum(len(x['rows']) for x in a) if k=='battle' else len(a)
 matches.append([name,f'{n:,}','일치',k+'100.json · '+k+'101.json'])
assert len(read('end93'))==100 and len(read('front93'))==100
br=read('browser101')
assert len(br['rows'])==3 and br['errors']==[]
assert len(read('access101')['types'])==24
write('REGRESSION-REPORT',f"""# V1.0.1 회귀 검사

## 동일 입력 비교

`tests/fixtures/v100.html`은 기존 GitHub Pages 원본이다. 각 HTML의 인라인 규칙 53개를 Node.js로 읽어 같은 시드와 행동을 사용했다. 아래 세 쌍의 JSON을 바이트 단위로 대조했다. 성장은 기존 검사에서 출력하는 연령별 통계, 전투는 각 시도의 기록값을 비교했다.

{table(['대상','버전별 수','결과','evidence 파일'],matches)}

- 역사 전투는 8종 × 공수 2개 × 4성향 × 60판이다. 일반 작전은 12종 × 120판이다. 같은 초기 능력치에서 결과가 일치했다. 성장 차이로 다른 능력치로 참전하면 결과도 달라질 수 있다.
- 영웅·초고속의 수령량과 V1.0 각 모드의 경험치를 100단계 × 4모드 × 5연령 × 6종 입력으로 대조했다. 수령량 12,000건이 같았다. 신규 영웅은 V1.0 쾌속에 대응시켰다. 성장 구간 돌파 판정은 각 방식 자체의 요구량을 쓴다.
- NPC 능력표 {check['npcCount']}건과 여포·관우·조운·제갈량·사마의의 개별 훈련 각 100회 결과를 대조했다. 가신 월별 훈련과 자녀의 18년 교육은 같은 초기 상태에서 4개 모드가 V1.0과 일치했다.
- 여포의 특별 지도로 무력 80에서 82로 오른 직후 저장 복구, 같은 카드의 재실행과 토큰 재사용 차단을 확인했다. 장수 생존과 사망 판정 코드는 유지했다. danger의 120개월 위험 행동 검사에서 조심스러운 경로는 100명 모두 진행을 유지했다. 공격적인 경로는 100명 중 41명이 계속 플레이했고 42명은 사망, 17명은 포로 결말을 맞았다. 별도 의사 결정 규칙을 쓴 결과이므로 영웅 모드의 개인별 사망 확률로 해석하지 않는다.

## 실제 행동으로 확인한 진입 시점

194년 조조군 24명, 공융군 6명, 재야 상인 6명으로 시작했다. 양쪽 기본 설정으로 동일한 36개 시드를 실행했다. 초기 능력치·재산·관직을 올려 주지 않았다. 한 경로에서 의사 결정 함수를 최대 1,200회 실행했다. 시간 단위는 1년 36순이다. 표는 관측한 인원과 그 인원의 **시작 후 경과 연수 중앙값**이다. 세력과 경로에 따라 건너뛰는 단계가 있다.

{table(['진입 항목','V1.0 쾌속','V1.0.1 영웅'],[[txt,times(control,k),times(players,k)]for k,txt in milestones])}

기술과 직책은 신청 또는 해금 조건을 확인한 시점이고, 태수·도독 및 건국은 실행된 시점이다. 병종은 군영이 있는 상태로 첫 전환 가능 여부를 확인했다. 정예병은 건국 전 임명 루틴이 관찰한 수다. 다른 조건을 거치지 않는 재야 경로도 집계에 포함했다. 시작부터 해금된 경우는 0년이다.

1,200회 안에 V1.0은 건국 {founded(control)}명, 통일 {unified(control)}명, V1.0.1은 건국 {founded(players)}명, 통일 {unified(players)}명이다. **진입과 통일이 늦어지는 경로가 있다.** 같은 V1.0.1 시드 36개를 처음부터 2,400회 한도로 재실행했을 때 건국 {founded(extended)}명, 통일 {unified(extended)}명이었다. 별도 신규 인원으로 더하지 않았다. 이 결과는 특정 자동 선택 규칙에 의존하며 모든 플레이어가 이 시간 안에 통일한다는 뜻은 아니다. `natural100.json`, `natural101.json`, `extended101.json`에 개별 경로와 미달 조건을 담았다.

## 주요 콘텐츠와 시스템

- 기본 5능력 85, 군사 계급 인덱스 4, 공적 350, 명성 80, 신임 90, 전쟁 승리 3회, 재산 500과 분야별 전공을 갖춘 조조군 표본에서 특별 보직 11종 신청 가능, 1종 임명, 병종 24종 전환 자격, 전용 무기 제작과 장착, 가신 합류, 허창 태수와 도독, 도독 거병 및 복구를 나누어 확인했다. 실제 성장 검사와 구별한 조건 검사다.
- 전용 제작은 주력 85·명성 15·공적 30·65냥 이상 및 안전한 상태 등이 필요하다. 태수의 기본 능력 기준은 정치 또는 통솔 75, 도독은 지력 또는 통솔 85다. 전공에 따른 태수 공적 완화와 도독 경험 대체 조건은 남아 있다. 상위 일부 기술과 대도독에는 여전히 높은 조건이 있다.
- 영웅 기술 60종 중 전술 38종과 정책 22종의 실행·재사용·복구를 확인했다. 별도 38종 전술의 잘못된 대상과 7개 지역 선택도 검사했다. 병종 24종, 부대 분할·재편·손실 정산, 장비 80종과 강화 400단계, 전용 장비 제작, 개인 장비 보존도 통과했다.
- 자동 진행 {len(auto):,}회에서 경과 10일마다 저장하고 불러온 {sum(r['saves'] for r in auto):,}회 모두 시간과 행정·국가 상태가 일치했다. 안건 50건과 저장 안전 검사 8건도 통과했다.
- 임명·수송·도시 작전, 건국 6경로, 국가 관직 15종을 확인했다. 통일 직전 상태로 만든 별도 시나리오 100건에서 통일과 복구 후 재처리 차단을 검사했다. 다중 전선도 100건 진행했다. 이 수는 자연 성장 성공 인원과 분리했다.
- 오프라인 Chromium {br['version']}에서 360×560, 412×915, 915×412로 새 게임 기본값과 과거 3모드의 변경·새로고침·복귀를 확인했다. 별도로 통일·엔딩·계승을 클릭해 확인했다. 폴드8 실기기, 다른 모바일 브라우저 및 실제 Unity 실행은 미검증이다.

## 검사 도구의 호환 수정

- before5의 선택적 V0.4.1 소스 재생성이 전역 SG를 바꾸는 현상을 두 HTML에서 재현했다. 현재 엔진을 필요한 시점에 불러오도록 고친 뒤 기존 전투 저장, 전투 진행, 재저장 검사를 모두 통과했다.
- V0.5.6 저장에 V0.8부터 추가되는 개별 장비 armory8 때문에 구 검사에서 변경으로 판단했다. 이 항목은 V1.0의 동일 변환 결과와 비교하고, 원래 상태 전체의 일치 검사도 유지했다. `tests/hero/test.cjs --quick`을 다시 통과했다.
- 이번 버전에서 다시 실행한 검사는 `evidence/regression101.json`과 본문에 명시한 범위다. V1.0의 장기 인생 5,000명 전체와 기존 전 기기 검사를 재실행하지 않았다.

## 기준 파일

- 기존 V1.0 SHA-256 `{comparisons['baseline']}`
- V1.0.1 SHA-256 `{comparisons['build']}`
- 데이터 버전 1.0.1, 저장 형식 60, 웹 소스 1.0.1, 2026-12-28 UTC
""")
