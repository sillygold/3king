# Unity 데이터와 C# 대조 준비

node tests/v92/export.cjs가 분리 소스의 규칙과 데이터를 UTF-8로 내보낸다. 각 파일은 schema와 rows를 가진다. ID는 컬렉션 내에서 유일하다. nations의 realm92는 생성용 예약 키다. 저장 슬롯이나 실제 플레이어의 동적 장부는 포함하지 않았다.

|파일|행 수|
|---|---|
|officers.json|376|
|factions.json|85|
|cities.json|72|
|offices.json|34|
|skills.json|100|
|troop-types.json|31|
|equipment.json|181|
|events.json|1366|
|event-chains.json|85|
|facilities.json|15|
|action-states.json|12|
|nations.json|77|
|government-offices.json|15|
|diplomacy.json|15|
|national-policies.json|12|
|national-plans.json|8|
|army-corps.json|18|
|founding-rules.json|6|
|succession-rules.json|2|
|nation-events.json|140|
|faction-visuals.json|51|
|logic-fixtures.json|6|

## 규칙별 대조

|JS 진입점|입력과 조건|처리와 출력|난수|
|---|---|---|---|
|N.preview|현재 상태, 방식, 수도|참여자와 거점, 비용 및 부족 조건을 반환|없음|
|N.found|기존 상태, 건국안, 저장 함수|사본을 검증하고 소유권·국가 장부와 연대기를 확정|조건으로 결정|
|N.plan, N.month|방침, 합계 100 배분, 정책 최대 3개|월 1회 비용 확인 후 도시와 훈련에 적용|정책 지출은 결정적|
|N.pool, N.appoint|관직과 인물 ID|중복 업무를 걸러 임명, 태수·군단장 경로 분기|없음|
|N.terms, N.dip, N.foreign|외교 상대, 행동, 기간, 세계 날짜|사절 이동, 귀환과 협정 만료|도착 시 D.rand와 성공률 비교|
|N.command, N.resolve|군단 ID, 대상, 성향, 지원|기존 행군에 전력과 철수 기준 적용, 도시 정산|세계 seed와 전투 판정|
|N.abdicate|후계자와 플레이 전환 여부|NPC 주군 또는 성인 자녀로 전환|계승 조건 확인|

거절은 false 또는 null, 미달 사유는 why 배열이다. 정수 내림과 정책 비용 올림, 10일 정수 순, JS의 부호 없는 시드 연산을 맞춘다. logic-fixtures의 각 행은 tests/v92/base.cjs의 base(17, 방식 번호)를 호출해 얻은 수도·거점·초기 자산·유표군 친선 조건의 기대 결과다. 독립 실행 가능한 C# 구현은 포함하지 않는다.

전체 파일 재파싱과 ID·한글, 장수·세력·도시 연결·병종·장비 참조, 국가 정책 예산과 사건 분기 형태, 거점과 외교 대상 예시를 검사했다. 동적 군단 ID와 참조는 게임 검사에서 확인했다. 외형 키는 향후 연결용이다. 실제 Unity 실행, C# 동일성 검증이나 그래픽 제작은 수행하지 않았다.
