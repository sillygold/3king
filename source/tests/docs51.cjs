// Rebuild tables from the same datasets used in the game. Run from the project root.
const G=require('./load.cjs'),fs=require('node:fs'),keys=G.attributes51;
const write=(name,txt)=>fs.writeFileSync(name+'.md',txt.trim()+'\n');
const nums=p=>keys.map(k=>p[k]);
const players=G.names.map(n=>G.people[n]),mean=v=>(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2);
const columns='무력|지력|통솔|정치|매력';
const tbl=(head,rows)=>[head.split('|'),head.split('|').map(()=>'---'),...rows].map(r=>'| '+r.join(' | ')+' |').join('\n')+'\n';
const book=p=>p.novel||p.reason.includes('연의')?'연의 모티프':/^(liu|shu|zhang|yanL|meng|gao|zhou|yong)$/.test(p.faction)?'삼국지 촉서·서남':/^(wu|quan|ce|jian|shi|hui|yao|hu|lang|gong)$/.test(p.faction)?'삼국지 오서·강동':/^(han|he|ten|yellow|dong|jue|guo|xian|qiang|huan|south)$/.test(p.faction)?'후한서·한말':/^(cao|wei|shao|shuY|lu|zan|sima|ma|teng|biao|luZ|sui|tan|shang)$/.test(p.faction)?'삼국지 위서·북방':'한말 삼국 인물·지역 역할';
const source=tbl('인물|등록 소속|참고 범주|역할과 평가 단서|특성과 해석|추정 항목',players.map(p=>[p.name,G.factions[p.faction].name,book(p),p.reason,(p.signature||p.trait)+' · '+p.personality,'점수·성격'+(p.birth?'':'·출생')+(p.death?'':'·수명')]));
write('CHARACTER-DATA-SOURCES',`# 인물 평가 기록

V0.5의 인명·시기·세력·성격·서사 분류를 기반으로 삼았다. 기획서의 16명은 제시된 전성기 수치를 그대로 사용했고 나머지 300명은 역할과 활동 단서를 직접 배정해 새로 점수를 적었다. 구판 능력치, 외부 게임 통계표, 위키와 공략집의 점수표를 입력으로 사용하지 않았다. 실제 평가 입력은 data/ratings.js에 있다.

## 읽는 방법
- 진수의 《삼국지》 위서·촉서·오서, 범엽의 《후한서》, 소설 《삼국지연의》는 소재를 대조할 때의 참고 범주다. 소속별 관련 시대·권역을 분류한 색인이다. 인물마다 원전의 해당 열전이나 판본을 대조한 인용 목록은 아니다. 연의 모티프가 있는 인물 중 실재 인물도 있다.
- 무력은 대인전과 무용, 지력은 판단과 계략, 통솔은 병력 운용과 군율, 정치는 내정과 외교, 매력은 설득과 추종을 각각 반영했다. 예를 들어 고순은 함진영의 군율과 지휘, 허소는 인물평을 강조했다.
- 특성은 해당 역할 및 인물상에서 게임 효과로 옮긴 해석이다. 기존의 성격·특성명도 게임 설정이다. 신규 고유 효과 12종은 별도로 수치화했다. 단서가 하나뿐인 경우 나머지 축은 직무 수준으로 추정했다. 성별을 점수 산식에 넣지 않았다.
- 316명의 모든 점수와 잠재력은 게임 설계값이다. 기록이 없는 출생 연도는 첫 활동 시점의 가정 나이로 처리한다. 사료 검증과 기존 대사의 개별 권리 증빙은 상업 출시 전 추가 작업이다.

${source}`);
const edges=[1,20,40,55,70,80,90,95,98,100,101];
const dist=keys.map((k,i)=>{
 const v=players.map(p=>p[k]);return [columns.split('|')[i],mean(v),Math.min(...v),Math.max(...v),...edges.slice(1).map((x,j)=>v.filter(n=>n>=edges[j]&&n<x).length)]
});
write('CHARACTER-BALANCE-REPORT',`# 전성기 평가와 성장

## 전성기 기준점

${tbl('능력|평균|최저|최고|1–19|20–39|40–54|55–69|70–79|80–89|90–94|95–97|98–99|100',dist)}
전성기 입력 상한은 97이다. 다섯 능력이 모두 80 이상인 인물은 ${players.filter(p=>nums(p).every(n=>n>=80)).length}명이다. 기준 95는 여포 개인 무예를 나타낸다. 실제 인물 창에는 그때의 나이와 활동 성장이 반영된다. 최초 등록 수치와 플레이어 장비 보정은 분리했다.

## 월간 경험과 나이

실제 활동이 매월 누적된다. 무예는 무력, 학문은 지력, 훈련과 출정은 통솔, 군정은 정치, 교류는 매력에 주로 반영한다. 출정은 무력이나 지력에도 기여한다. 부상·감금 중 정기 훈련은 생략한다. 대련과 전쟁, 부하 훈련은 별도 경험을 준다. 70·80·90·95부터 요구량이 135·205·310·410으로 늘어난다. 잠재력에 도달하면 획득 효율이 42%로 줄고 추가 성장은 가능하다. 100이 기본 능력 한계다.

아래는 추가 활동을 제외하고 나이 계수만 적용한 여포의 예시다. 누적 훈련과 전투에 따라 실제 값이 달라진다.

${tbl('나이|'+columns,[16,20,25,30,40,50,60].map(a=>[a,...keys.map((k,i)=>G.curve(a,i,G.rates.여포[k]))]))}
인물 ${players.filter(p=>p.birth==null).length}명의 출생 연도는 미상이다. 역사 모드에서 생년이 없으면 최초 활동을 23세로 추정하고 여포는 31세로 둔다. 가상 모드는 첫 활동 나이를 기준으로 경과 연수를 더한다. 성장 검사는 조조에게 실제 훈련 처리 함수를 반복 적용해 무력 증가와 잠재력을 넘는 지력 100 도달을 확인했다. 일반 인생에서 100의 도달률을 뜻하지 않는다.

## 소속별 평균

처음 등록된 소속에 한 번만 집계했다. 시나리오별 현역 인구와 구분해야 한다. 1명인 소규모 집단의 통계는 대표 인물 자체에 해당한다.

${tbl('소속|인원|'+columns,G.list.map(f=>{const a=players.filter(p=>p.faction===f.id);return a.length?[f.name,a.length,...keys.map(k=>mean(a.map(p=>p[k])))]:null}).filter(Boolean))}
## 전체 316명

${tbl('인물|'+columns+'|평가 근거',players.map(p=>[p.name,...nums(p),p.reason]))}`);
const effects={여포:'돌격 계수 +12, 일기토 피해 ×1.07',관우:'열세에서 손실에 따른 사기 감소 계수 45 → 24',장비:'행동 때 인접 적 사기 −3',조운:'돌격 계수 +8',조조:'총대장으로 참전 시 정찰 +4',유비:'긍정 교류의 친밀도 +2',제갈량:'전술 행동의 군량 소모 2 경감, 혼란 계략 강화',사마의:'4턴부터 피격 계수 −9',주유:'화공·수전의 공격 계수 +11',고순:'방어 보정 및 병사 훈련 경험 추가',장료:'기습 또는 병력 열세에서 공격 계수 +9',곽가:'정찰·계략 강화, 설전 피해 ×1.05'};
write('CHARACTER-DESIGN-REPORT',`# 장수 설계와 검증

게임 방법의 장수 도감에서 주요 41명을 한꺼번에 볼 수 있다. 장수별 색채와 관모, 표정, 수염, 소품을 조합해 별도로 지정했다. 다른 275명은 인물 ID로 결정한 조합을 사용한다. 초상화 316개에 대해 누락과 잘못된 숫자를 검사했고, 같은 조건에서 재생성한 SVG가 동일하며 서로 다른 인물 간 완전히 동일한 SVG는 0건이었다. 시각적으로 유사한 조합은 있을 수 있다.

인물의 파츠 선택 범위는 얼굴 12, 머리 20, 눈 15, 수염 20, 피부 6, 의복 20, 색상 14, 눈썹 12, 투구 20, 갑옷 20, 관모 15, 표정 8이다. 곡률·길이·기울기·위치·문양 등을 조절한 변형을 포함한다. 각 수치만큼 별개의 완성 원화를 그린 것은 아니다. 일부 관모와 무장이 머리 모양을 덮는다. 20·40·60세 전후에 얼굴, 주름, 모발이 달라진다. 나이 변화는 네 단계다.

## 주요 인물별 설정

${tbl('장수|주조색|머리 장식 코드|소품 코드|대표 특성',Object.entries(G.specs).map(([n,[c,h,w]])=>[n,'#'+G.colors[c],h,w,G.sig[n]||G.people[n].trait]))}
## 신규 효과

${tbl('장수|이름|실제 효과',Object.entries(effects).map(([n,t])=>[n,G.sig[n],t]))}
공격 계수는 피해 공식에 더하는 점수다. 같은 비율의 승률 보너스로 환산할 수 없다. 조조·조운·유비의 효과는 우선 정찰·돌격·교류에 한정했다. 나머지 인물은 기존 성격과 특성 체계를 쓴다. 플레이어는 기존 수련과 사제·업적을 통해 특성을 얻는다.`);
const battles=require('./front5.json'),totals={};
for(const b of Object.values(battles))for(const [k,v] of Object.entries(b)){const a=totals[k]??=[0,0];a[0]+=v[0];a[1]+=v[1]}
const row=v=>v[0]+'/'+v[1]+' ('+(100*v[0]/v[1]).toFixed(1)+'%)';
const results=Object.entries(battles).map(([n,b])=>[G.campaigns[n]?.[0]||n,...Object.values(b).map(row)]);
write('BATTLE-REPORT-v0.5.1',`# 편성과 전술 검증

- 관도 회귀 사례는 200년 원소군, 동일한 난수와 직책별 병력을 사용한다. 십장 직속 10명은 본대 1,229명 안의 백인대에 속한다. 전체 아군은 6,145명이다. 백인장 100명은 1,247명 안에 속하고 교위 500명은 독립 부대다. 손실은 잔여 병력 비율로 배분한다. 매 턴 전술 부대 합과 원장, 직속 병력 합을 대조했다.
- 일반 병사·십장·백인장으로 정찰, 저지, 격퇴, 성문, 후퇴로, 보급, 전령, 호위, 구원, 궁병 엄호의 10개 임무를 각각 성공 조건에서 실행했다. 실패 시 피로가 증가한다. 본대 행동은 AI가 결정한다.
- 234년 촉한의 대장군은 대형 전장 검사에서 자원과 주둔 병력을 확대한 시험 조건을 썼다. 79,996 대 70,000명, 26부대, 9×9 격자였다. 5×5 및 7×7과 같은 판정식을 쓴다. 등록된 기본 7개와 특수 6개 병종의 이동, 공격 및 자동·즉시 결과 일치를 확인했다. 공성 장비는 성벽이 남은 공성 전선의 공격 측 지휘부에 표시한다. 독립 공성 병종은 없다.
- 군량·사기 100에서 바로 교전할 수 있다. 하비 전야 브라우저 검사에서는 군령 수락, 출정, 재개, 분대 활동, 즉시 판정, 정산까지 진행했다. 별도 역할 검사로 여포 구출과 패배 후 귀순도 확인했다.

## 전역별 자동 승리

교위 이상 전술 조작 기준이다. 직속 1,000명, 훈련·장비 수준 각 70, 군량과 사기 100, 각 전역·성향마다 14회다. 앞의 2회는 수동 명령과 중복 거부 검사에 사용한다. 560회 중 480회의 즉시 결과를 집계했다. 전투 지형·군주·전력 우위가 섞인 표본이고 표본당 12판으로 작다.

${tbl('전역|공격|균형|방어|생존',[...results,['합계',...Object.values(totals).map(row)]])}
공격 우선의 고립과 조기 붕괴, 수비 우위, 오장원의 높은 승률이 후속 조정 대상이다. 최초 회귀에서 일부 전역이 패배하자 기존 승리 분기 검사에 독립적인 난수 시드와 방어 성향을 지정했다. 승리와 포상, 손실, 저장의 단언은 유지했으며 위 분포 검사에서는 패배도 집계했다.

## 일기토와 설전

전원 316명과 각각 1회씩, 사마의 추가 일기토 3,000회, 조합별 각 500회. 아래는 승리 수와 무승부 수다.

${tbl('종류|내 수치|상대|방식|승리|무승부',require('./combats.json').strategies.map(x=>[x.mode,x.a,x.b,x.strategy,row([x.win,x.count]),x.draw]))}`);
const worlds=require('./world-0.json');
const v=key=>worlds.map(x=>x[key]);
write('WORLD-RESULTS',`# 천하 진행 회귀

tests/world.cjs 0 100 실행. 100개 독립 세계에 각각 720순을 적용했다. 아홉 역사 시작 시점과 가상 모드를 10회씩 돌렸다. 플레이어의 수명이나 승률은 이 표에서 평가하지 않았다.

${tbl('지표|합계|세계당 평균|최소|최대',Object.entries({wars:'전쟁',captures:'점령',eliminated:'멸망',moves:'NPC 이동',successions:'계승',defections:'귀순',stable:'병력·도시·재정 60개월 정체',peak:'최대 영토'}).map(([k,label])=>[label,k==='peak'?'—':v(k).reduce((a,b)=>a+b,0),mean(v(k)),Math.min(...v(k)),Math.max(...v(k))]))}
${tbl('활성 세력 합계의 평균|시작|20년 뒤',['total','cash','grain'].map((k,i)=>[['병력','자금','군량'][i],...['first','last'].map(j=>mean(worlds.map(w=>w[j][k])))]))}
시대에 따라 활성 집단이 달라진다. 모집·생산과 유지비·소모가 동시에 적용된다. 기말 재정과 군량의 누적이 크며 장기 경제 조정이 필요하다. 세력 원장 잔여량, 도시 소유권과 자원 음수, 상태 유효성 검사를 통과했다. 원자료는 tests/world-0.json에 있다.`);

