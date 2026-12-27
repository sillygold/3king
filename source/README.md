# 삼국지 생존기 · 난세의 인생 V0.7

천하무쌍 · 나만의 정예 군단

## 바로 실행하기

SamgukjiSurvival-v0.7.html을 저장해 최신 데스크톱 또는 모바일 브라우저로 연다. 실행 중 서버와 통신할 필요가 없다. 저장은 브라우저의 로컬 저장소에 남는다. 파일을 바꾸거나 사이트 데이터를 삭제하기 전에 저장 관리에서 내보내기를 권장한다.

- 군영 → 정예 군단에서 직속대를 고르고 병종, 깃발, 지휘관, 분할과 합류를 관리한다. 병사로 시작하면 승진 후 직속대를 편성한다.
- 군영 → 대회에서 무술·전략·지휘·외교·추천 대회를 선택한다. 작전 신청에서 평시 출전 기회를 확인한다.
- 장비함 → 공방 · 도감에서 강화, 잠금, 전용 무기 제작을 진행한다.
- 시간 진행 → 군단 자동 관리에서 예산과 행동을 설정한다. 전체·간단히·끄기 연출도 이 메뉴에서 정한다.
- 영웅 기술에서 강조된 부대 또는 빈 칸을 선택하고 예상 효과를 확인한다. 대기 중인 군단 이야기는 영웅 소식이나 군영에서 이어 간다.

## 소스와 빌드

개발 진입점은 index.html이다. js/v7은 상태, 군영, 전투, 공방, 대회와 사건을 구현한다. data/v7은 병종·장비·독립 사건·연대기 정의를 관리한다. css와 이전 js, data 모듈을 함께 사용한다. Python 3.12와 Node 24 환경에서 검사했다. 로컬 실행 파일은 build.py로 생성한다.

    python build.py
    node tests/v61/structure.cjs
    node tests/v7/check.cjs
    node tests/v7/field-rules.cjs
    node tests/v7/compare.cjs
    node tests/v7/fall.cjs
    node tests/v7/conservation.cjs
    node tests/v61/regression.cjs
    bash tests/v61/suite.sh
    python release.py
    python tests/v7/verify.py

마지막 명령은 기존 측정 자료의 표본과 ZIP 내용을 점검한다. 같은 폴더에 없는 별도 묶음은 SKIP으로 표시한다.

## 측정 다시 실행하기

결과를 덮어쓰므로 사본에서 실행한다. 장기 검사는 실행 시간이 길다. 모바일 검사에는 playwright-core와 Chromium이 필요하다. CHROME 환경 변수로 실행 파일을 지정할 수 있다. 단일 게임 HTML에는 두 도구 모두 필요하지 않다.

    node tests/v7/battles.cjs 240
    node tests/v7/battles.cjs 32 ABCDEF
    node tests/v7/hero-credit.cjs
    node tests/v7/natural.cjs
    node tests/v7/paired.cjs
    ERA=190 node tests/v7/auto.cjs old
    ERA=194 node tests/v7/auto.cjs old
    ERA=190 node tests/v7/auto.cjs
    ERA=194 node tests/v7/auto.cjs
    node tests/v7/careers.cjs
    node tests/v7/paths.cjs
    node --expose-gc tests/v7/soak.cjs
    node tests/v7/mobile.cjs
    node tests/v7/offline.cjs
    python tests/v61/long.py 2

처음부터 실행하려면 logs/lives가 없는 새 사본에서 위 명령을 쓴다. 배포 자료에 수록한 결과를 복구하고 빠진 인원만 실행하려면 마지막 명령 뒤에 --restore를 붙인다. 기존 기록 복구는 신규 실행 횟수에 포함하지 않는다.

reports.html은 전체 문서를 오프라인에서도 보여 준다. 상단 링크는 GitHub Pages 자료로 연결되며 내려받을 때만 인터넷이 필요하다. 소스 압축은 이전판 시험본과 증거 자료를 포함하고 화면 PNG는 별도 묶음이다. Pages는 저장소 루트 index.html을 사용하며 source/index.html은 개발 진입점이다.
