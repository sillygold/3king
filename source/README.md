# 삼국지 생존기 · 난세의 인생 V0.8

**난세의 인연 · 나를 따르는 사람들**

SamgukjiSurvival-v0.8.html 한 파일을 브라우저로 열면 게임을 시작할 수 있다. 인터넷 연결은 필요 없다. GitHub Pages에서 플레이했다면 같은 브라우저와 사이트에서 이어 한다. 로컬 파일과 사이트, 다른 브라우저 사이에는 저장소가 공유되지 않을 수 있다. 이동 전 저장 관리에서 내보내고 새 환경에서 가져온다.

## 첫 가신과 가정을 만나려면

1. 본진의 **인맥 → 인연록 · 가신 · 가족 · 저택**을 연다. 창작 인재의 등장 설정과 현재 도시의 인연을 확인한다.
2. 정규군 십장 이상이면 인물 상세에서 합류 조건을 확인한다. 동료나 의형제가 자동으로 휘하에 들어오지는 않는다.
3. 가신을 선택해 역할과 육성 방향을 지정한다. 위임 전 성공률·기간·재산·군비를 확인한다. 자동 위임에는 별도의 지출 한도를 지정한다.
4. 같은 장비가 여러 개면 번호와 착용자를 먼저 확인한다. 가신에게 준 물건은 돌려받은 뒤 착용하거나 판매할 수 있다.
5. 결혼과 자녀는 선택 사항이다. 성인끼리 서로 동의해 결혼한 뒤 가족 화면에서 출생 희망을 켠다. 자녀는 6세부터 자동으로 교육받고 18세부터 진로를 선택할 수 있다.
6. 가문 이름과 문장을 정하고 저택·연표를 관리한다. 성인 자녀에게 계승하면 계급과 지휘권이 초기화된다. 결정을 내리기 전에 별도 슬롯에 저장해 두면 이전 주인공으로 돌아갈 수 있다.

군영의 정예 군단과 대회, 장비함의 공방과 도감, 시간 진행의 자동 관리, 기존 영웅 기술과 전장도 계속 이용할 수 있다.

## 소스 및 재현

Python 3.10 이상과 Node.js 22 이상을 권장한다. 분리된 index.html, css, data, js가 개발 원본이다. 빌드는 로컬 의존성을 포함해 dist/index.html과 실행 HTML을 만든다. reports.html은 오프라인용 문서 모음이다.

```sh
python3 build.py
node tests/v8/check.cjs
node tests/v8/edges.cjs
node tests/v8/events.cjs
bash tests/v8/suite.sh
node tests/v8/paired.cjs
COUNT=1 bash tests/v8/life.sh
python3 tests/v8/catalog.py
python3 release.py
```

- life.sh는 그룹별 COUNT명씩 검사한다. 지정하지 않으면 8개 그룹 × 625명이다. LIFE_DIR을 버전별로 다르게 두고 같은 빌드의 완료 파일만 재사용한다. GNU timeout이 필요하다.
- 브라우저 검사는 playwright-core와 Chromium이 추가로 필요하다. CHROME 환경 변수로 실행 경로를 지정하고 node tests/v8/browser.cjs 및 node tests/v8/mobile.cjs를 실행한다. screenshots 폴더가 없다면 먼저 생성한다.
- tests/fixtures의 이전 판본은 회귀 비교에 사용한다. 일부 구버전 개발 도구는 외부 과거 버전 경로가 필요하다. 이번 검증 범위는 REPORT-v0.8.md에 기재했다.
- release.py는 기존 보고서와 시험 자료를 묶는다. tests/v8/catalog.py는 인재·사건·표와 주요 수치 보고서를 최신 evidence 기준으로 갱신한다. HTML 문서 모음 갱신에는 Pandoc과 tests/v8/reader.py가 필요하다.

기존 출처와 라이선스 기록은 ASSET-LICENSES.md와 THIRD-PARTY-NOTICES.md에 있다.
