"""Generate a portable reference package. The original JS is authoritative for arithmetic."""
from pathlib import Path as P
import json,hashlib,sys,os,shutil,collections,subprocess
os.chdir(P(__file__).resolve().parents[2])
V='1.0.1'
out=P('UnityMigration')
def write(name,text):
 p=out/name
 p.parent.mkdir(parents=True,exist_ok=True)
 if isinstance(text,(list,dict)):text=json.dumps(text,ensure_ascii=False,indent=1)
 p.write_text(text,encoding='utf-8')
def read(p):return p.read_text(encoding='utf-8')
def cp(p,d):write(d+'/'+p.name,read(p))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
groups={
'Officers':'officers','Cities':'cities roads facilities specializations','Factions':'factions nations faction-visuals',
'Government':'national-plans national-policies founding-rules succession-rules diplomacy offices government-offices',
'Skills':'growth growth-modes growth-simulation skills','Troops':'troop-types army-corps unit-traits unit-growth siegemaps front-orders','Equipment':'equipment',
'Events':'events event-chains nation-events final-stories','Relationships':'education household-roles','Endings':'endings'}
dirs={v:'Data/'+k for k,a in groups.items() for v in a.split()}
dirs.update({'growth-vectors':'TestVectors','appearance':'CharacterVisuals','animations':'EnvironmentReferences','action-states':'EnvironmentReferences','spaces':'EnvironmentReferences','logic-fixtures':'TestVectors','reference-vectors':'TestVectors'})
refs={'cityId':'cities','links':'cities','faction':'factions','claims':'factions','houses':'factions','officeId':'government-offices','facilityId':'facilities','baseId':'troop-types','friend':'officers','actionIds':'animations','ruler':'officers','city':'cities'}
def kind(v):return {str:'string',int:'integer',float:'number',bool:'boolean',list:'array',dict:'object',type(None):'null'}[type(v)]
def schema(rows,coll,depth=0):
 kinds=sorted({kind(x) for x in rows});o={'type':kinds[0] if len(kinds)==1 else kinds}
 if depth>8:return o
 lst=[e for x in rows if type(x)==list for e in x]
 if lst:o['items']=schema(lst,coll,depth+1)
 items=[x for x in rows if isinstance(x,dict)]
 if items:
  keys=sorted(set().union(*(x.keys() for x in items)))
  if len(keys)>80 and depth>=2:
   o['additionalProperties']=schema([e for x in items for e in x.values()],coll,depth+1)
   o['description']='인물·도시·동적 ID가 키인 사전. 키는 원문 그대로 유지.'
  else:
   ps=o['properties']={}
   o['required']=['id'] if depth==2 and coll!='save' and 'id' in keys else []
   for k in keys:
    v=[x[k] for x in items if k in x];a=ps[k]=schema(v,coll,depth+1)
    a['x-presence']=len(v)/len(items)
    if k in refs:a['x-referenceHint']=refs[k]
    if len(v)==len(items) and k in ('schema','rows','version','state') and depth==0:o['required'].append(k)
    if k=='id' and depth==2 and coll!='save':a['minLength']=1
 if set(kinds)<={'number','integer'}:o['x-observedRange']=[min(rows),max(rows)]
 return o
def spec(coll,rows):
 obj=schema(rows,coll)
 obj.update({'$schema':'https://json-schema.org/draft/2020-12/schema','title':coll,'description':'Web '+V+' 관찰 스키마. 임의 기본값 없이 원본 보존. 참조와 범위는 별도 검증.'})
 if coll!='save':obj['properties']['schema']['const']=V
 write('Schemas/'+coll+'.schema.json',obj)
files=[]
for k,d in dirs.items():
 p=P('unity/'+k+'.json');obj=json.loads(read(p));rows=obj['rows'];assert obj['schema']==V and len({x['id'] for x in rows})==len(rows)>0
 cp(p,d);spec(k,[obj]);files.append(dict(collection=k,path=d+'/'+p.name,rows=len(rows),sha256=digest(p)))
assert set(dirs)==set(json.loads(read(P('evidence/unity101.json'))))
samples=[]
for p in sorted(P('logs/samples').glob('*.json')):
 cp(p,'SaveSamples');samples.append(json.loads(read(p)))
assert len(samples)==5
spec('save',samples)
for p in [*P('js').rglob('*.js'),*P('data').rglob('*.js'),*P('css').glob('*.css'),P('index.html'),P('build.py')]:write('GameRules/Web/'+str(p),read(p))
for p in [P('tests/load.cjs'),P('tests/v8/setup.cjs'),P('tests/v7/battles.cjs'),P('tests/v92/base.cjs'),*P('tests/v93').glob('*.cjs')]:write('GameRules/Web/'+str(p),read(p))
for p in ['GROWTH-BALANCE-REPORT','GROWTH-SIMULATION-REPORT','SAVE-MIGRATION-REPORT']:cp(P(p+'.md'),'GameRules')
for k in ['export','schedule','pilot','simulate']:cp(P('tests/v101/'+k+'.cjs'),'GameRules/Web/tests/v101')
cp(P('evidence/sim101.json'),'GameRules/Web/evidence')
for p in ['ASSET-LICENSES','FINAL-ASSET-AUDIT','THIRD-PARTY-NOTICES','CHARACTER-DATA-SOURCES']:cp(P(p+'.md'),'Licenses')
write('OriginalAssets/README.md','# 원본 그래픽과 소리\n\nGameRules/Web/js의 art51.js, landscape53.js, scenery.js, atlas.js, audio-manager.js, v7/effects.js 및 v93/view.js에서 그리거나 합성한다. 외부 폰트와 음원 파일은 포함하지 않는다.\n')
write('Schemas/README.md',"""# 읽기 계약

파일 이름의 컬렉션 안에서 행마다 문자열 id가 유일하다. 타 컬렉션과 값이 같아도 합치지 않는다. UTF-8로 읽고 한글 키와 대소문자를 유지한다. 슬래시는 경로가 아닌 ID의 일부다. schema, rows, 행 id는 필수다. 구판과 미지원 버전은 별도 변환기가 필요하다. 중복 ID와 알 수 없는 필수 참조는 파일명·경로를 붙여 거부한다. '-'는 군주·소속 등이 없는 관례값이다. 비어 있는 선택 필드와 0은 구분한다.

각 schema.json은 타입, 속성, 배열 항목, 필수 키를 명시한다. x-presence는 표본 내 존재 비율이고 x-observedRange는 내보낸 수치의 관측 범위다. 게임의 상한과 하한은 Web의 validate, valid, check 함수 및 아래 규칙이 정한다. 건물 단계 0~5, 능력과 사기 0~100, 인물 연령과 자원은 음수가 될 수 없다. 허용되지 않은 값은 임의 보정하지 않는다. 기본값 표기가 없는 속성은 누락으로 남기고 각 모듈의 init에서 초기화한다. x-referenceHint는 문맥에 따른 참조 후보로, 식별자와 명칭을 함께 쓰는 구형 데이터는 export.cjs의 검사 기준을 본다. 일부 구형 배열은 위치 기반이고 이질적인 배열을 통합한 추론 스키마는 모든 조합을 제한하지 않는다.

save는 고정 목록이 없는 상태 스냅샷이다. version 60, dataVersion 1.0.1, time(저장 시각, 예제는 0), state, settings 및 book을 사용한다. state 안의 fid와 land[*].owner는 저장본의 nations 키 또는 세력 ID를 쓴다. realm92는 현 왕조, court93_N은 보존된 옛 나라다. gov91.forces[*].column은 realm.columns[*].uid, crew는 인물 ID를 참조한다. kin8.id, kids, elders, ties는 동적으로 생긴 인물도 포함한다. armory8.list의 소유자와 강화는 개체 단위다. crown92.deals는 상대 ID로 접근한다. 진행 중인 선택은 card, realm.saga54, hero60, tales92, final93, run55 등을 모두 보존한다. 사전 오류를 알린 뒤 마지막 정상본으로 되돌릴 수 있게 한다.
""")
write('GameRules/RULES.md',"""# 기준 엔진과 순서

모든 수식의 기준은 이 폴더의 Web 원본이다. 웹의 Math.round는 정확히 절반인 값에서 양의 방향으로 반올림한다. C# 은행가 반올림과 다르다. 비트 연산 뒤 unsigned 32비트 변환을 보존한다.

|영역|입력과 계산 및 결과|원본 위치 (Web/js)|
|---|---|---|
|성장·경험치|gain에서 base × method × speed × (1+b/100) × efficiency × age × rate × repeat × rate53을 반올림하고 최소 1을 준다. 자동 수련 method 0.9, 수련장 1.5. 신규 hero는 fast와 획득식이 같다. 필요량은 growth의 해당 모드, 현재 레벨 행을 반복 차감하고 100에서 경험치를 비운다.|../data/growth.js, time54.js|
|세계 시간|순 0~2, 월 12개, 36순이 1년이다. 자동 진행도 step55 한 번에 10일, 매번 저장하고 긴급 사건을 검사한다.|time54.js, realm.js|
|건강과 스트레스|자동 정지 기준은 건강 27 미만, 스트레스 88 이상, 중상 또는 전염병이다. 실제 사망과 처리 순서는 생활 모드에 따른다.|time54.js, life41.js, ending-engine.js|
|전술 전투|명령 유효 칸을 options로 확인하고 play, hit와 턴 순서, 목표 판정을 거친다. 도시나 병력을 임의 승리 값으로 대체하지 않는다.|tactics.js, front56.js, objectives55.js|
|일기토와 설전|기존 대결과 대회가 별도다. 행위, 체력, 상대 특성, 장비와 난수로 결과와 보상을 갱신한다.|battle.js, v7/tournaments.js|
|영웅 기술|대상, 사거리, 횟수 및 행동을 확인한 뒤 적용한다. 위임 전력 보정은 실제 발동 기록에 넣지 않는다.|hero/battle.js, hero/core.js|
|장비와 정예병|강화 계수 100·105·110·116·123·130%, 일반 수치만 0.01 단위로 반올림한다. 등급은 경험치 이하인 gates의 개수에서 1을 뺀다.|v7/forge.js, v8/inventory.js, v7/field.js, v7/legion.js|
|세계 AI·역사|활성 연도, 패망, 보존, 왕조, 목표 도시를 함께 평가한다. 역사는 현재 상태와 발동 이력을 확인한다.|faction-engine.js, realm.js, legend54.js|
|인맥·가신·가족|친분, 신뢰와 충성은 별개다. 친밀도만으로 자동 등용하지 않는다. 성년 18세, 자녀 성장·혼인·임무를 별도로 진행한다.|people.js, v8/bonds.js, v8/service.js, v8/family.js|
|도시 운영|개발 점수는 (농업+상업+치안+민심+min(100,인구/1200))/5 + 시설 단계 합×0.36. 경계는 38,61,74,85,97이다. 같은 달은 다시 정산하지 않는다.|v9/economy.js, v9/staff.js|
|군단 이동|인접 도로, 국적, 교전권과 비용을 재검사한다. 표준 원정은 2순, 산지는 3순, 수송 지연과 포위가 추가될 수 있다. 국고 병력에서 주둔, 도로, 전장, 개인, 군단과 동맹 출동분을 뺀 예비군을 검증한다.|v9/army.js, v92/campaign.js, v93/fronts.js, realm.js|
|건국|preview로 참가자와 이전 가능량을 구한 뒤 복사본에서 변경하고 검증과 저장에 성공하면 교체한다.|v92/founding.js|
|외교|terms가 사절, 비용, 기간과 odds를 계산한다. 동맹과 전쟁은 별도 상태다. 사절 도착 시 D.rand×100과 성공률을 비교한다.|v92/diplomacy.js|
|국가 운영|여섯 예산 총합은 100, 정책 최대 3개. 관직 임명과 개인 충성, 소유자와 지휘관을 분리한다.|v92/government.js, v9/authority.js|
|통일과 엔딩|progress의 미소유 도시, 잔여 세력, 작전과 선택이 모두 해소되어야 한다. evaluate와 picture로 당시 인생과 영예를 고정하고 unify는 재실행을 거부한다. 조건별 식은 아래 발췌를 사용한다.|v93/throne.js, v93/dynasty.js|
""")
write('GameRules/EXACT-JS.md',read(P('logs/formulas.md')))
cp(P('UNITY-MIGRATION-GUIDE.md'),'.')
for p in out.rglob('*.json'):json.loads(read(p))
manifest={'version':V,'webSHA256':digest(P('SamgukjiSurvival-v1.0.1-WebFinal.html')),'encoding':'UTF-8','files':files,'checksums':{str(p.relative_to(out)):digest(p) for p in sorted(out.rglob('*')) if p.is_file() and p.name!='DATA-MANIFEST.json'}}
write('DATA-MANIFEST.json',manifest)
print(len(files),len(manifest['checksums']))
