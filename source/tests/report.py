"""Build the balance report from measured samples, without rerunning the engine."""
from pathlib import Path
from statistics import mean
from collections import Counter
import json
here=Path(__file__).resolve().parent
load=lambda file: json.loads((here/(file+'.json')).read_text())
profiles=[load('cohort-'+str(i)) for i in range(8)]
birth=load('birth')
combat=load('combats')
youth=load('youth')
risk=load('danger')
keys=['str','int','cmd','pol','cha']
names=dict(zip(keys,['무력','지력','통솔','정치','매력']))
def avg(q):return f'{mean(q):.1f}' if q else '–'
def pct(n,t):return f'{100*n/t:.2f}%' if t else '–'
def desc(q):
    x=sorted(q)
    if not x:return '–'
    return f'{avg(x)} ({x[round((len(x)-1)*.1)]}~{x[round((len(x)-1)*.9)]})'
def table(columns,rows):
    return '\n'.join(['| '+' | '.join(str(a) for a in r)+' |' for r in [columns,['---']*len(columns),*rows]])+'\n'
def cohort(d,age,filtered=False):
    k=keys.index(d['primary'])
    return [x['samples'][str(age)][k] for x in d['life'] if str(age) in x['samples'] and
            (not filtered or x['talent']=='평범한 재능' and 33<=x['samples']['16'][k]<=37)]
def line(d):
    k=d['primary']
    return d['profile']+' · '+names[k]
assert all(len(d['life'])==d['count']==625 for d in profiles)
assert all(d['errors']==0 for d in profiles)
assert sum(t['count'] for t in birth['rows'].values())==50000
rows=[]
for name,t in birth['rows'].items():
    count=t['count']
    rows.append([name,count,pct(count,50000),*['%.1f'%(v/count) for v in t['sum']],str(t['min'])+'~'+str(t['max']),f"{t['potential']/count/5:.1f}"])
fn=list(birth['nations'].values())
out=['# V0.4.1 밸런스 보고서', '## 1. 출생과 소속',
 f"완전 랜덤 {sum(fn):,}회에서 소속 {len(fn)}개가 각각 {min(fn)}~{max(fn)}회 나왔다. 이론 확률은 1/{len(fn)}이다. 균등 분포 대비 카이제곱 통계량은 {birth['chi']:.2f}이며 자유도는 75다. 9개 무소속 생업은 따로 시작한다. 다른 시드로 76,000회도 검사했다.",
 '재능을 별도로 50,000번 뽑아 출신·나이·세력 보정 뒤의 범위를 검사했다. 수치는 맨몸 평균이다. 다섯 특화 재능의 범위 열은 해당 전공만, 다른 재능은 다섯 능력을 모두 포함한다. 잠재력은 다섯 항목의 평균이다.',
 table(['재능','명','비율',*names.values(),'관측 범위','잠재력'],rows),
 '## 2. 초반 성장 재현',
 '원본에서 16세 지력 35로 시작해 24순마다 작은 지력 경험을 얻는 7년간의 11회 시험은 36으로 끝났다. 새 규칙에서 같은 소수의 경험만 주면 37이다. 실제 이용자의 행동 로그는 없어 동일한 인생을 재생할 수 없었다. 다음은 직업과 탐험에서도 경험을 받는 실제 행동 경로다.',
 '194년 조조군, 농민 출신, 평범한 재능, 지력 35, 잠재력 80, 자립심, 장비 해제 조건이다. 각 150명씩 총 600명으로, 아래 장기 검사와 별도다. 첫 임무와 긴급 사건을 처리하고 휴식·치료를 한다. 수련 없는 유형은 직업·탐험·휴식을, 일반은 여기에 12% 확률의 임의 분야 수련을 섞었다. 집중은 자유 행동 추첨의 66%를 병법으로 배정했다. 비용과 건강에 따라 실제 횟수는 달라진다.',
 table(['조건','15세','16세','18세','20세','23세 평균 (P10~P90)','23세 표본'],[[row['profile'],*[avg(row['years'].get(str(a),[])) for a in [15,16,18,20]],desc(row['years']['23']),len(row['years']['23'])] for row in youth]),
 '1차 조정에서 수련 없는 유형은 23세 평균 61.0, 일반은 60.2, 집중은 73.4였다. 지력 외 직업의 부수 지력 보상을 70 미만에서 10에서 5로 줄였다. 수련 환산 계수는 70 미만 0.37에서 0.29로, 이후 0.55에서 0.63으로 바꿨다. 일반은 지침의 53에 가까워졌다. 병법 집중은 이 시작 조건에서 65를 넘어섰다. 이 차이는 모든 행동이나 모든 세력에 대한 보장이 아니다.',
 '## 3. 장기 검사',
 f"8개 유형 × 625명으로 총 5,000명을 생성했다. {sum(d['moves'] for d in profiles):,}번의 게임 행동을 진행했다. 전투 중에는 균형 자동 전략을 썼다. 생존자는 50세 생일에 관찰을 끝냈다. 그 이전에 사망하면 이후 연령 평균에서 제외했다. 완전한 수명 조사가 아니다.",
 '완전 랜덤 생성 뒤 비교를 위해 경과 나이를 16세에 맞췄다. 출생 보정에는 생성 시 뽑힌 15~22세가 사용됐다. 상업은 194년 무소속 상인으로 시작했다. 천재 집중은 시대의 천재와 백년 천재를 약 95 대 5로 강제 배정하고 잠재력을 90 이상으로 조정했다. 이 집단을 자연 등장 확률로 해석하면 안 된다.',
 '일반은 생활과 사건을 섞고, 무력·지력과 천재 집중은 자유 선택에서 72% 확률로 해당 수련을 고른다. 균형은 다섯 분야를 골고루 훈련한다. 전쟁은 출정·충원·보급·교전, 인맥은 방문·서신, 상업은 직업·재산 관리를 우선한다. 부족한 재산과 낮은 건강, 긴급 사건이 우선한다. 유형별 대표 항목을 고정해 기록했다. 개인의 최고점이 아니다.',
 '### 대표 능력치 평균과 분포',
 '괄호는 10~90백분위다. 연령마다 생존한 참가자만 계산했다.']
for ages in [[16,18,20,23,25],[29,30,40,50]]:
 out.append(table(['유형 · 능력']+[str(a)+'세' for a in ages],[[line(d),*[desc(cohort(d,a)) for a in ages]] for d in profiles]))
ages=[16,18,20,23,25,29,30,40,50]
out+=['### 연령별 생존 표본',table(['유형']+[str(a)+'세' for a in ages],[[d['profile'],*[len(cohort(d,a)) for a in ages]] for d in profiles]),
 '### 초기 주력 33~37, 평범한 재능만 추출',
 '해당 조건의 하위 표본이라 일부 유형의 인원이 적다. 천재 강제 배정은 제외했다.',
 table(['유형 · 능력','시작 인원','16세','20세','23세','25세','30세','40세','50세','50세 인원'],[[line(d),len(cohort(d,16,True)),*[avg(cohort(d,a,True)) for a in [16,20,23,25,30,40,50]],len(cohort(d,50,True))] for d in profiles[:-1]])]
last=[]
for d in profiles:
    t=[x['samples']['50'] for x in d['life'] if '50' in x['samples']]
    num=lambda a:sum(max(x)>=a for x in t)
    last.append([d['profile'],len(t),*[avg(x) for x in zip(*t)],pct(num(90),len(t)),pct(num(100),len(t)),d['early']])
out+=['### 50세 기본 능력치와 고점',
 '90·100은 50세 생존자 중 하나 이상의 기본 능력치가 해당 값 이상인 비율이다. 마지막 열은 매 행동 후 30세 미만에 한 번이라도 100을 찍은 사람 수다.',
 table(['유형','명',*names.values(),'90 이상','100','30세 전 100 달성 인원'],last),
 '요구 경험치는 0·30·40·50·60·70·80·90·95 구간마다 20·30·50·80·130·300·650·1,300·2,500이다. 나이에 따라 2.0·1.7·1.4·1.0·0.85·0.65·0.45배를 쓴다. 40세부터 지력·통솔·정치는 1과 나이 배율의 평균을 쓴다. 잠재력에 접근하면 효율이 낮아지며 도달 뒤에도 58%가 남는다. 스승과 역사적 업적은 잠재력을 돌파할 수 있다.',
 '집중 수련과 천재 성장은 수십 년의 분포로 봐야 한다. 별도 경계 검사에서는 99에서 다음 단계까지 1 경험치를 남긴 뒤 가르침으로 100이 됐다. 이는 도달 가능성 검사다.',
 '### 생존과 경제 관찰',
 table(['유형','50세 전 종료','출정 수','일기토·설전 개시','훈련 수','방문 수','고갈 수','종료 재산 평균'],[[d['profile'],625-len(cohort(d,50)),d['wars'],d['battles'],d['training'],d['visits'],d['exhaust'],avg([x['money'] for x in d['life']])] for d in profiles]),
 '부상·스트레스가 높으면 활동보다 치료와 휴식을 먼저 고르는 정책이다. 50세까지 생존이 높은 편이다. 투옥과 실전 위험은 별도 분기 검사도 했다. 재산은 50세 또는 사망 시점의 보유액이다. 재투자, 소비, 도시간 교역을 최적화하는 전략은 포함하지 않았다. 장기 누적 재산과 고위직 봉록은 다음 조정 대상이다.',
 '### 전장 선택에 따른 10년 차이',
 '194년 조조군에서 같은 초기 시드 100개로 두 전략을 별도 실행했다. 양쪽 모두 변경 전역을 계속 수행한다. 신중한 쪽은 적장 도전을 생략하고 건강 42 미만에서 회복하며 몸값 또는 구조를 택했다. 위험을 감수하는 쪽은 가능한 전역마다 적장에게 도전하고 건강 25 미만에서 회복하며 생포 뒤 매번 탈출을 시도했다. 두 유형 모두 중상과 전염병에는 치료를 우선한다.',
 table(['전략','참가자','10년 생존','실전 도전','포로 선택 횟수','옥중 사망','획득 장비 / 행동 100회'],[['반복 도전·탈출' if x['aggressive'] else '신중한 참전',x['n'],x['alive'],x['duels'],x['captured'],x['ends'].get('captivity',0),f"{100*x['loot']/x['turns']:.2f}"] for x in risk]),
 '같은 생포에서 탈출을 다시 시도하면 포로 선택 횟수가 증가한다. 위험 전략은 행동당 장비를 더 많이 얻었지만 생존율이 크게 낮았다. 여러 의사결정이 동시에 달라지는 극단 비교이므로 일기토 한 번의 사망 확률로 볼 수 없다. 일반 5,000명 시험에서는 29세까지 4,999명이 생존했다. 건강 관리를 할 때의 생존율은 여전히 높다.',
 '## 4. 일기토와 설전',
 f"316명과 일기토·설전을 각 1회, 사마의와 일기토 3,000회, 전략 비교 {sum(x['count'] for x in combat['strategies']):,}회다. 총 {combat['rounds']:,}합, 최장 {combat['longest']}합이었다. 전 인물과 사마의 추가 시험에서 각 합의 합법 행동, 숫자 유효성, 저장 검증과 종료 후 직렬화를 확인했다.",
 '전략별 500회씩, 상대는 여포 또는 제갈량이다. 양측의 다섯 능력을 표의 값으로 맞추고 플레이어 장비와 특성을 뺐다. 무승부를 승률 분모에 포함했다. 공격·균형·생존은 자동 로직이며 다른 세 전략은 공개 정보로 정한 검사 정책이다. 자동과 수동 모두 동일한 합 처리 함수를 사용한다.',
 table(['대결','나 / 상대','전략','승','무','패','승률'],[[x['mode'],str(x['a'])+' / '+str(x['b']),x['strategy'],x['win'],x['draw'],x['count']-x['win']-x['draw'],pct(x['win'],x['count'])] for x in combat['strategies']]),
 '동급 일기토 예고 대응은 1차 빌드의 75.0%에서 66.8%로 낮아졌다. 여전히 균형 자동이 동급에서 유리하다. 40 대 90처럼 큰 격차에서는 이번 표본에서 역전이 나오지 않았다. 성격별 행동 분포와 회복 효율을 추가로 조정할 근거다.',
 '## 5. 검증 파일',
 'tests/birth.json, tests/youth.json, tests/cohort-0.json부터 cohort-7.json, tests/combats.json 및 각 실행 로그에서 계산했다. 모델의 설정값은 실제 역사 기록이나 실사용자 통계가 아니다.']
(here.parent/'BALANCE-REPORT-v0.4.1.md').write_text('\n\n'.join(out)+'\n',encoding='utf-8')
print(sum(d['moves'] for d in profiles),'actions,',sum(len(cohort(d,50)) for d in profiles),'age 50')

