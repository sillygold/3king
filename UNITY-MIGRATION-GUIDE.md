# Unity 2D 이식 가이드

기준 데이터와 웹 규칙은 0.9.3이다. 이 묶음은 자료, 웹 기준 구현 및 검사 예다. Unity 프로젝트, C# 실행기, 모바일 네이티브 저장 변환기나 스프라이트는 포함하지 않는다.

## 가져오는 순서

1. DATA-MANIFEST.json의 파일 경로, UTF-8 인코딩, 행 수, SHA-256을 대조한다. Schemas의 해당 파일을 읽고 schema와 rows를 확인한다. 서버 없이 StreamingAssets에서 읽을 수 있다. Dictionary와 혼합 배열이 있어 일반 JsonUtility만으로 역직렬화하기 어렵다. 배열 인덱스를 ID로 대체하거나 재정렬하지 않는다.
2. 장수·세력·지형·경험치 및 순수 계산부터 이식한다. Data/Officers와 CharacterVisuals는 id로 조인한다. Data/Cities/roads는 양방향 도로를 방향별로 담았다. 도시 이름은 실제 도시 ID다. 동적으로 만든 왕조의 표시명은 각 저장 데이터에 있다.
3. GameRules/Web/index.html의 스크립트 순서로 공통 의존성을 확인한다. data/growth.js와 js/game-engine.js는 성장과 한 행동의 정산, time54.js는 자동 진행, realm.js는 세계 시간과 이동, faction-engine.js는 세력 활성 조건을 맡는다. 순을 건너뛰거나 같은 달에 두 번 정산하지 않는다.
4. 전투는 js/war.js, tactics.js, front56.js, objectives55.js, hero 및 v7에서 본다. 대결, 이동, 범위, 실제 피해, 승리, 전공의 순서와 난수 호출 횟수를 맞춘다. 세계 위임 전투는 v9/army.js 및 v92/campaign.js로 별도 계산한다. 전력 보정을 기술 애니메이션의 실제 발동으로 기록하지 않는다.
5. v8은 가신·가족·개별 장비, v9는 도시와 군단, v92는 국가와 외교, v93은 안건·전선·왕조·엔딩이다. GameRules/RULES.md, EXACT-JS.md 및 같은 버전 전체 JS에서 수치 처리와 예외를 확인한다. main.js와 각 view는 명령과 표시를 연결한다. C#에서는 화면이 도메인 객체를 직접 변경하지 않게 한다.
6. SaveSamples는 실제 게임의 시험 캐릭터 네 상태다. march는 원군 이동 중, found는 건국 후, last는 마지막 상대와 협상 전, ending은 통일 후다. 테스트 재현을 위해 저장 시각만 0으로 정규화했다. 전체 Web 상태를 역직렬화한 뒤 save-manager.js의 검증을 먼저 옮긴다. 병력 수는 소유국의 총계에서 할당하며 군단·동맹군을 다시 합하지 않는다. 안건을 재개하기 전 인물·소속·위치·기한을 재평가한다.
7. TestVectors에서 건국 6경로, 성장·도시·전술·통일 비교 입력을 읽는다. 입력의 fixture는 GameRules/Web/tests의 생성 함수다. 전술은 start 이후의 draws 배열을 순서대로 소비하고, 준비 단계는 battles.cjs의 시드를 사용한다. 정수 오버플로는 JS의 하위 32비트를 유지한다. 도시간 이동, 외교, 성장, 전투 테스트를 먼저 맞춘 뒤 10일 단위 저장 전체를 비교한다. 테스트 소스 전체와 구버전 fixture는 웹 소스 ZIP에 있다.
8. 외형은 대표색 accent와 body, face, hair, beard, hat, helmet, clothing, armor, weapon, mount, expression을 사용한다. priority 1~10은 여포·관우·장비·조운·제갈량·조조·유비·손권·사마의·주유의 시범 제작 순서다. 기본 키는 기존 look51에서 유도했으며 아트 디렉션 참고값이다. 동적 인물은 고유 ID와 출생 시 고정한 외형 시드, 나이 단계와 장비 슬롯을 별도 보관한다. EnvironmentReferences의 행동과 공간은 그래픽 참조다. 애니메이션을 건너뛰어도 정산은 한 번만 한다.

## 한계와 권리

관찰 스키마는 외부 저장의 의미 검증을 모두 수행하지 않는다. JS 콜백, 전투 AI, 선택 후효과는 원문과 함께 옮겨야 한다. 실제 Unity 로딩과 기기 최적화는 후속 작업이다. Licenses와 웹판 KNOWN-ISSUES를 우선 검토한다. 시각 자료의 키가 실제 역사 복식의 고증이나 상업 사용 권리를 보장하지 않는다.
