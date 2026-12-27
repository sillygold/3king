from pathlib import Path
from statistics import mean, median
from collections import Counter
import json
root=Path(__file__).resolve().parents[1]
def data(name):return json.loads((root/'tests/results56'/(name+'.json')).read_text())
def save(title,body): (root/(title+'.md')).write_text(body.strip()+'\n')
def table(labels,items):
    return '| '+' | '.join(map(str,labels))+' |\n|'+'---|'*len(labels)+'\n'+''.join('| '+' | '.join(map(str,row))+' |\n' for row in items)
def pct(a,k):
    seq=[v[k] for v in a if v[k]!=None]
    return '%.1f'%(100*mean(seq)) if seq else '—'
def select(a,**conditions):
    return [x for x in a if all(x[k]==v for k,v in conditions.items())]
def counts(seq):return ' · '.join('%s %d'%pair for pair in Counter(seq).most_common()) or '없음'
def loss(a):return '%.1f'%(100*(1-mean(x['rem'] if 'rem' in x else x['left'] for x in a)))
def win(a):return pct(a,'win')
def compare(a,b):return win(a)+' → '+win(b)
styles=['공격','균형','방어','생존']
base,now,stats=map(data,['base-all','tuned-all','tuneAbility-all'])
assert len(base)==len(now)==4320 and len(stats)==3840
assert all(all(x[k]==y[k] for k in ['year','side','id','i','style','f','h']) for x,y in zip(base,now))
names={190:'호로관',198:'하비',234:'오장원',184:'광종',222:'이릉',200:'관도',208:'적벽',199:'역경',194:'역경 가정'}
goals=[(60,75),(40,60),(45,65),(40,55),(40,60),(50,60),(45,65),(25,40),(25,40)]
body="""# 역사 전투 8종 · V0.5.6

**구현 완료 · 전장별 판정 및 지원 규칙. 테스트 통과 · 4,320판씩 비교, 능력치 별도 3,840판.**

기준 커밋 c4ef40e4의 startFront → makeGrid → endCheck를 확인했다. 적벽을 제외하고 수비 진영이라는 이유로 공성 지형을 생성했다. 시간 종료 시 벽이 남고 성문을 뚫리지 않은 채 20% 이상을 보전하면 상대 잔존율에 0.78을 곱한 기준을 썼다. 보급로 차단 시 0.58, 역경은 굴착대에 따라 1.16 또는 1.46이었다. 시한 전 직속대 붕괴와 적군 와해도 결과에 큰 영향을 미쳤다.

이제 출정 시 rules56으로 규칙을 고정한다. js/front56.js의 profiles56이 양쪽 목표와 시한, 거점, 잔존 하한, 사기와 보급 평가, 전투 준비가 된 지휘대의 가세, 성벽 비중 및 철수 기준을 정한다. 실제 거점 도달과 전력 붕괴는 시한보다 먼저 판정한다. 시한에는 남은 전력과 거점 주변의 배치, 돌파, 군량·사기, 지휘관이 이끄는 예비 전력으로 우세를 평가한다. 작전 성과가 있어도 교착이면 점령하지 않는다. 승률을 주사위로 고정하지 않는다.

- 호로관은 관문, 하비는 수문·보급, 광종은 주력 유지, 역경은 굴착대와 정찰에 따른 예비대 배치가 핵심이다.
- 오장원은 군량과 교두보, 관도는 오소 차단과 군량, 적벽은 수군·화공, 이릉은 산림·사기를 본다. 네 곳에 성문이나 벽을 생성하지 않는다. 이릉에서 3턴에 군량과 사기가 있는 아군 두 부대가 고지 주변을 확보하면 불길을 막아 피해를 줄인다.
- 수비군이 살아남아도 무조건 승리하지 않는다. tests/policy56.cjs는 호로관 방벽이 온전한 상태에서 12 대 80, 54 대 40, 86 대 35의 잔존 전력으로 패배·전략 성과가 있는 교착·승리를 구분했다. 16개 진영의 자동 한 턴 반복과 즉시 결과도 대조했다.

## 동일 시드 비교

Node 18, tests/front56.cjs. 직급 4, 직속 1,000명, 사기·군량 100, 훈련·무장 70, 병종 7종 순환. 양 진영을 각각 별도 플레이어로 생성하고 전위 집결과 준비 완료 후 즉시 진행했다. 전장·진영당 240판, 각 성향 60판, 8종 기본 3,840판과 역경 194년 추가 480판이다. 두 버전의 초기 양군 총병력과 인덱스를 대조했다. 연도별 새 세계에서 해당 시점으로 맞췄으며 194년 역경만 출정 가능 시기를 시험에서 열었다. 199년은 해당 연도 시나리오로서 194년부터 5년간 누적한 세계와는 구분한다. 외부 검사의 전체 시드와 병종 구성이 없어 그 수치의 정확한 복제 여부는 미검증이다.

승률은 %이며 V0.5.5 → V0.5.6 순이다. 공격과 수비는 서로 다른 플레이어 시뮬레이션이므로 합이 100일 필요가 없다.

"""
overview=[];detail=[];st=[];ends=[]
for (year,name),(lo,hi) in zip(names.items(),goals):
    label=name+' '+str(year);rates=[]
    for side,tag in enumerate(['공','수']):
        prev=select(base,year=year,side=side);a=select(now,year=year,side=side)
        rates.append(compare(prev,a));assert len(a)==len(prev)==240
        splits=[select(a,style=k) for k in styles];assert all(len(group)==60 for group in splits)
        st.append([label,tag,*[win(g) for g in splits]])
        detail.append([label,tag,pct(a,'objective'),pct(a,'draw'),pct(a,'retired'),pct(a,'own'),loss(a),pct(a,'cap'),pct(a,'commander'),pct(a,'gate'),sum(x['timeout'] for x in a)])
        ends.append([label,tag,counts(x['reason'] for x in a)])
    overview.append([label,*rates,f'{lo}~{hi}','범위 안' if lo<=100*mean(x['win'] for x in a)<=hi else '재검토'])
body+=table(['전장','공격 승률','수비 승률','수비 목표','관측'],overview)
body+="""
표본 240판에서 승률 50% 부근의 단순 이항 근사 95% 오차폭은 약 6.3%p다. 외부 제시 값과 자체 기준은 다르다. 특히 기존 이릉 수비는 45.0%로 외부 85%와 차이가 컸다. 광종 공격은 여전히 어렵고, 호로관 수비는 상한에 걸쳐 있어 다른 출발 시점·부대 조합에서 추가 관찰이 필요하다.

## V0.5.6 결과

전략은 전투 승패와 독립적인 전략 목표 기록, 철수는 전체 판 중 성공한 자진 철수 비율이다. 직속 보전과 전체 아군 손실은 각 전투별 초기 인원 대비 비율의 평균이다. 장수는 아군 총대장이 특정된 판의 정산 후 생존율이다. 성문은 실제 문이 있는 판만 집계했다. 마지막 열만 건수이며 마지막 턴에 목표를 이룬 경우를 포함한다.

"""
body+=table(['전장','측','전략','교착','철수','직속 보전','전체 손실','포로','총대장 생존','성문 유지','시한 도달'],detail)
body+='\n## 성향별 승률\n\n'+table(['전장','측',*styles],st)
body+='\n전투 전체에서 생존 성향의 주된 평가지표는 직속 보전과 철수다. 보전율을 높인 대신 승률이 낮아지는 경향을 따로 표시했다.\n\n'
body+=table(['성향','승률 변화','직속 보전 변화','전체 손실','철수 성공','포로','인생 종료'],[[style,compare(select(base,style=style),a),pct(select(base,style=style),'own')+' → '+pct(a,'own'),loss(a),pct(a,'retired'),pct(a,'cap'),pct(a,'dead')] for style in styles for a in [select(now,style=style)]])
body+='\n## 단일 능력치 변화\n\n역경 194년을 뺀 16개 진영에서 전장·진영·변수·구간당 16판, 성향당 4판이다. 나머지 두 수치는 55다. 같은 대조군을 각 변수에서 다시 실행해 55 열의 표본은 서로 중복된다. 값은 승률 / 직속 보전율이다.\n\n'
body+=table(['변수','55','75','85','92','98'],[[label,*[win(a)+' / '+pct(a,'own') for n in [55,75,85,92,98] for a in [select(stats,cond=k+str(n))]]] for k,label in [('str','무력'),('int','지력'),('cmd','통솔')]])
body+='\n통솔과 지력은 정찰·아군 지원, 무력은 개인 전투와 보호 효과로 작용한다. 전체 평균과 개별 전장의 차이가 있으므로 특정 전투의 승리를 보장하지 않는다.\n\n## 종료 원인별 건수\n\n'+table(['전장','측','종료 원인'],ends)
save('HISTORICAL-BATTLE-BALANCE-REPORT',body)


a0,a1=data('base-ops'),data('tuned-ops')
ops=['국경 방어전','군량 호송전','장수 구출전','적진 돌파전','퇴로 확보전','원군 대기전','성문 공략전','적장 격파전','보급 차단전','매복 대응전','반란 진압전','주군 호위전']
risk='보통 어려움 쉬움 어려움 보통 보통 어려움 어려움 어려움 보통 어려움 어려움'.split()
bonus=[7,12,6,13,8,8,16,15,12,9,14,14]
body="""# 변경 작전 12종 · V0.5.6

구현 완료 및 자동 판정 테스트 PASS. tests/ops56.cjs에서 194년 조조군, 무력·지력·통솔 58, 군량 94, 사기 98, 훈련 73, 무장 70으로 비교했다. 작전마다 직급 1·10명 30회와 직급 4·1,000명 90회다. 성향별 30판씩, 자동 턴과 즉시 결과를 번갈아 수행했다. 작전별 표본을 확보하기 위해 출정 직후 작전 ID를 지정했다. 특정 작전이 배정되는 빈도나 모든 지역의 평균은 아니다. V0.5.5와 V0.5.6 각각 1,440판이다.

## 결과와 보상

아군 손실은 전투별 비율의 평균이다. 위험도는 준비 화면에서 볼 수 있다. 가산은 성공 시 활약도에 더하는 값이며 실제 공적에는 공통 상한과 손실 등이 반영된다. 마지막 열은 실제 승리한 판의 평균 획득 공적이다.

"""
lines=[];others=[]
for i,name in enumerate(ops):
 a=select(a1,id=i);before=select(a0,id=i);assert len(a)==len(before)==120
 victories=select(a,win=1)
 lines.append([name,risk[i],len(select(before,win=1)),len(victories),compare(before,a),a[0]['limit'],round(mean(x['turn'] for x in a),1),loss(a),bonus[i],round(mean(x['merit'] for x in victories),1)])
 others.append([name,*[win(select(a,style=style)) for style in styles],counts(x['why'] for x in a if not x['win'])])
body+=table(['작전','위험','이전 승','현재 승','성공률 %','시한','평균 턴','손실 %','가산','승리 공적'],lines)
body+="""
## 자동 지휘와 실패

각 판에서 추적한 상태로 실패를 분류했다. 사기 소진을 포함한 목표부대 손실, 직속대 붕괴, 자진 철수, 제한 턴에 도달한 미달성, 기타 전력·거점 손실 순으로 구분하며 여러 요인이 동시에 작용할 수 있다.

"""
body+=table(['목표',*styles,'실패 건수'],others)
body+="""
- 군량 호송과 퇴로 확보는 대상 부대가 실제 표식으로 이동하고 아군은 이를 따라간다. 국경과 원군 대기는 거점 수비와 지휘대 보존을 요구한다. 주군 호위에서는 적도 호위 대상을 추적한다.
- 장수 구출은 단순 인접에서 끝나지 않는다. 접촉 후 호위하며 안전 지점으로 이동해야 한다. 성문 공략에는 공성대의 전진 배치와 접근 거리 판정을 추가했다.
- 적진 돌파와 매복 탈출은 출구까지의 이동, 보급 차단은 보급 거점 진입 또는 수송대 무력화가 핵심이다. 적장 격파는 접근을 개선하고, 반란 진압은 실제 두 지휘대의 훈련·군량·사기를 조정해 첫 목표가 무너진 후 두 번째를 추적한다.
- 설정한 쉬움 70~85%, 보통 45~70%, 어려움 25~45% 기준으로 이번 묶음은 범위 안이다. 주군 호위는 하한에 걸쳤고 군량 호송은 어려움과 보통 경계에 있다. 실사용 체감 난도와 장기 보상 적절성은 추가 관찰이 필요하다. 자동 목표 이해는 경로·판정 및 실제 성공 여부로 확인했고 최적 수를 찾는 검사는 수행하지 않았다.
"""
save('BATTLE-OBJECTIVE-REPORT-v0.5.6',body)
body="""# 자동 진행 · V0.5.6

**구현 완료 및 테스트 통과.** 이동 대응을 자동 생활과 설정의 위임·정지 항목에서 선택한다. 이동 중에는 현재 여정 계속도 선택할 수 있다. 군령 임지로 가는 도중에는 남은 진행량이 한 순이어도 한 순씩 행군한다.

- 안전 우선은 위험을 피하는 우회·대기를 10일씩 나누어 수행한다. 빠른 이동은 상단의 부탁 또는 건강 50 이상·스트레스 65 이하·대응 수치 90 이상에서 짧은 대응을 택한다. 적극 대응은 전장이 아니며 건강 60 이상, 스트레스 60 이하, 대응 수치 55 이상에서도 살피기를 시도한다. 대응 수치는 실제 판정의 장비 포함 지력과 사병 수를 합해 100에서 제한한 값이다. 실패하면 기존대로 건강 9 감소, 스트레스 8 증가 및 부상 위험이 있다.
- 폭우·매복·검문은 지력과 사병, 전투 및 적대 여부, 현재 건강과 스트레스에 따라 구분한다. 위험한 적군, 포위, 떠돌이 무사, 희귀 보물과 건강 위험은 자동으로 처리하지 않는다. 직접 선택과 모든 개인·전체 사건 정지는 낮은 위험도 멈춘다. 직접 선택한 기간 수련은 이동을 대신하지 않는다.
- 우회 첫 10일에 detour56을 기록해 재개 시 두 번째 10일만 쓴다. 길을 살피기와 우회의 시간·재산·부상, 경험치, 월 경계 및 세계 갱신은 기존 walk와 complete를 사용한다. 이동 대응 내용과 반복 횟수는 활동 결과에 나타난다.

## 자연 발생 이동 사건

tests/marches56.cjs. 버전별 400건. 194년 조조·여포·유표·원소·유비군의 직급 3, 직속 400명, 재산 150냥으로 3~6순 거리의 실제 도시를 뽑아 정찰 군령을 부여했다. 이후에는 실제 세계와 이동 사건을 그대로 진행했다. 모드별 같은 100개 시드라서 네 집단이 독립적인 400명은 아니다. V0.5.5는 별도 대응 설정이 없으며 같은 입력을 네 번 확인했다.

"""
def perf(a):
 return [len(a),sum(x['days']==90 for x in a),round(100*mean(x['days']==90 for x in a),2),median(x['days'] for x in a),sum(x.get('events',0) for x in a),sum(x.get('resolved',0) for x in a),sum(x['writes'] for x in a)]
a=data('tuned-marches');prior=data('base-marches')
modes={'safe':'안전 우선','fast':'빠른 이동','active':'적극 대응','manual':'직접 선택'}
body+=table(['조건','표본','90일','완주 %','중앙 일수','발생','처리','저장'],[['V0.5.5',*perf(prior)],['V0.5.6 전체',*perf(a)]]+[[name,*perf(select(a,mode=k))] for k,name in modes.items()])
body+='\n최종 안전 우선 정지 사유 · '+counts(x['stop'] or '기간 종료' for x in select(a,mode='safe'))+'\n'
body+="""
## 별도 비교군

기존 auto55 1,200회는 일반 활동, 수련, 군령, 전시, 재야 등 10개 조건을 그대로 재사용했다. 강제 이동 사건이 거의 없는 이 조건에서는 V0.5.5와 결과가 같다. 길 위의 사건 경계 검사는 별도로 road56에서 시작부터 7개 이동 사건 또는 평온 상태를 지정하고 지력과 건강을 바꿔 1,280번 실행했다. 시작부터 정지 조건인 경우도 포함한다. 외부 검사 23%와 각 표본의 구성은 다르다. 180일은 다음 사건까지 진행의 상한이며 일찍 멈추는 것이 정상일 수 있다.

"""
rows=[]
for label,b in [('기존 묶음',data('../auto55')),('이동 경계',data('tuned-road'))]:
 for limit in sorted({x['limit'] for x in b}):
  v=select(b,limit=limit);days=[x['days'] for x in v]
  rows.append([label,limit*10,len(v),round(mean(d==limit*10 for d in days)*100,1),median(days),sum(x['writes'] for x in v),sum(x.get('handled',0) for x in v),sum(x.get('checks',x.get('checked')) for x in v)])
body+=table(['검사','상한 일','회','완주 %','중앙 일수','저장','사건 해결','진행 후 필수 정지 감지'],rows)
assert data('../auto55')==data('base-auto55')
total=a+data('tuned-road')+data('../auto55')
assert all(x['writes']*10==x['days'] for x in total)
body+=f"""
전체 {len(total):,}건, 완료한 {sum(x['writes'] for x in total):,}순에서 메모리 저장소 쓰기 누락 0건. 검출한 필수 정지와 별도로 지정한 고위험 이동 사례에서 누락 0건이다. 모든 사건의 모든 조합을 검증한 수치는 아니다. 일반 도로 45건과 수동·자동 12쌍에서 시각, 비용, 경험치 및 세계 상태를 조건별 대조했고 중복은 없었다. 브라우저에서 우회 중간의 실제 로컬 저장과 새로고침, 상단 보수 9냥, 보물 앞 자동 정지도 통과했다. 진행 가능한 사건까지 임의로 건너뛰지 않으므로 긴급 소집이나 이야기 선택으로 자주 멈출 수 있다.
"""
save('AUTO-PROGRESSION-REPORT-v0.5.6',body)


x=data('../growth55')
y=data('growth55-previous')
assert x==y
a=[v for v in x['out'] if v['mode']=='fast' and v['base']==60 and v['talent']=='평범한 재능']
save('GROWTH-REGRESSION-REPORT',"""# 성장 회귀 검사 · V0.5.6

**PASS** · tests/growth55.cjs를 다시 실행했다. V0.5.5의 결과와 JSON 바이트가 일치했다. 6개 시작 지력(35·50·60·70·80·90), 3개 성장 모드, 평범한 재능과 시대의 천재, 6개 전략, 36개 시드로 버전별 7,776개 경량 성장 경로다. 504순, 나이 16~30세. 동일한 재능과 난수로 수련·사건 빈도를 지정하고 실제 G.gain을 호출하는 모델이다. 전쟁 전체를 플레이한 표본과는 구분한다.

초기 지력 60, 평범한 재능, 쾌속 성장의 평균이다. 양쪽 결과가 같다.

"""+table(['전략',*x['years']],[[v['plan'],*[r[0] for r in v['result']]] for v in a])+"""
틈틈이 15~25%, 집중 40~60%로 수련하며 수련 중 25%는 수련장을 이용한다. 소수점은 경로별 평균을 반올림했다. 각 행의 평균·정렬 표본 4번째·19번째·33번째 값은 tests/growth55.json에 있다. 기존 상한, 90 이후 필요량, 자동 혼자 90%, 직접 수련 및 수련장 보정과 NPC 성장식을 바꾸지 않았다. 1~99의 경험치 경계에서 성장 모드를 왕복한 뒤 누적량이 같았다.

실제 게임 함수를 쓰는 youth 별도 600명 검사에서 지력 35로 시작한 병법 집중 150명은 23세 평균 100이었다. 일반 16세 시작은 72.93, 15세 시작은 77.55, 수련 없이 일과 탐험은 71.51이었다. 사용자별 플레이 시간이나 난이도 체감에 대한 검사는 미실시다.
""")
ui=data('../ui56');u0=data('base-ui');measurements=[]
for i,((tag,w,h,x),(prev,ow,oh,y)) in enumerate(zip(ui,u0)):
 assert (tag,w,h)==(prev,ow,oh)
 for j,v in enumerate(x['all']):
  assert v['width']>=44 and v['height']>=44 and v['ok']
  if tag=='profile56' and j>0 or tag=='mission56' and j==2:continue
  measurements.append([w,h,{'profile56':'본진 프로필','list56':'인맥 첫 행'}.get(tag,v['text']),round(y['all'][j]['height'],1),round(v['width'],1),round(v['height'],1)])
assert len(ui)==len(u0)==36
save('UI-TEST-REPORT-v0.5.6',"""# 모바일 및 PC 화면 · V0.5.6

**브라우저 PASS · 실제 폴드8 미검증.** Chromium 156의 독립 세션에서 360×560, 360×640, 360×800, 412×915, 600×800, 800×600, 915×412, 1280×720, 1920×1080 CSS px로 검사했다. 360×560은 가용 높이 감소를 가정한다. 실제 주소창 동작·힌지·발열·기기 배율은 측정하지 않았다.

- tests/baselineUI56.py 및 ui56.py에서 같은 장면을 열어 비교했다. 최소 44×44 영역 안쪽의 중심, 상하좌우, 대각선 9점을 elementFromPoint로 확인했다. 초기 44×44 정찰·전령에서 둥근 모서리의 판정이 빠져 56px 이상으로 넓혔다. 비활성 일기토도 영역을 측정하되 불가능한 명령을 실행시키지 않았다.
- 360×560의 33px는 본진 상단 프로필에서 재현됐다. 인맥 목록 첫 행은 이미 90px를 넘었다. 기존 전투 좌우 분할과 수련 화면을 유지했다. 전투 중 화면 크기를 변경한 뒤 전투 상태가 같았다.
- ui55.py 12종 × 9개 108건과 hero54.py 7종 × 9개 63건은 겹치는 장면이 있다. 본진, 수련 5종, 자동 진행, 결과, 소식, 지도, 인물, 전투, 정산, 저장, 순위 및 설정에서 지정한 영역의 잘림·클릭 검사를 통과했다. ui56.py의 세부 터치 36건은 별도다.
- random55.py의 허용된 메뉴 내 무작위 조작 2,000회와 resume52.py의 전투·지도 확대, 드래그, 배속, 새로고침 및 정산 재진입을 검사했다. 자동화는 모든 휴대폰에서의 플레이 편의성을 보증하지 않는다.

## 터치 영역 실측값

"""+table(['화면 폭','높이','항목','이전 높이','현재 폭','현재 높이'],measurements))

