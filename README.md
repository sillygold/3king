# 삼국지 생존기 · 난세의 인생 V0.6.1

모바일·PC용 1인용 영웅 성장 RPG. SamgukjiSurvival-v0.6.1.html을 내려받아 브라우저에서 열거나 https://sillygold.github.io/3king/ 에 접속한다. 인터넷 없이도 기본 게임이 작동한다. 저장은 기기와 브라우저 주소별로 분리된다. 파일 앱의 미리보기에서는 JavaScript나 로컬 저장이 제한될 수 있다. 저장 관리에서 내보낸 뒤 옮길 곳에서 가져온다.

## 달라진 조작

- 영웅 소식을 누르면 대기 중인 선택과 일반 소식이 나뉜다. 보직 제안 알림은 상위만, 모든 신규, 끄기 중 고를 수 있다.
- 인물의 영웅 정보에서 보직을 열면 다른 직군에도 직접 신청할 수 있다. 군영의 자원 작전은 참여를 선택할 때만 시작한다.
- 전투에서 영웅 기술을 고른 뒤 지도에 강조된 부대나 이름을 누른다. 예상 효과와 성공률을 확인한 다음 실행하거나 취소한다.

## 빌드와 검증

GitHub에서는 source 디렉터리로 이동한다. 배포 ZIP에서는 압축을 푼 최상위가 같은 위치다. Python 3.9 이상과 Node 20 이상을 권장한다. 검사 환경은 Node 24와 Chromium이다. 실행본에는 외부 패키지가 필요 없다.

```
python build.py
node tests/v61/structure.cjs
node tests/v61/regression.cjs
node tests/hero/test.cjs --quick
bash tests/v61/suite.sh
node tests/v61/battles.cjs 240 old
node tests/v61/battles.cjs 240
OUTPUT=tests/v61/classes.json node tests/v61/battles.cjs 12 extra
ERA=190 node tests/v61/auto.cjs old
ERA=190 node tests/v61/auto.cjs
ERA=194 node tests/v61/auto.cjs old
ERA=194 node tests/v61/auto.cjs
node tests/v61/careers.cjs old
node tests/v61/careers.cjs
python tests/v61/long.py 2 --restore
python release.py
```

개발용 index.html과 data, js, css를 수정한 뒤 다시 빌드한다. 출력은 dist/index.html과 버전명 HTML이다. 과거 완성 HTML을 패치하지 않는다. release.py는 동봉된 문서와 검사 원자료까지 묶는다. evidence는 제출 시점 스냅샷이며 새 측정은 tests/v61과 logs 아래에 기록된다. 5,000명 검사는 수 시간이 걸릴 수 있다.

브라우저 검사는 playwright-core, Python playwright와 CHROME 환경 변수로 지정한 Chromium이 필요하다. node tests/hero/browser.cjs 및 python tests/recovery55.py를 실행한다. 주요 보고서는 reports.html로 통합했다. 이 버전은 안드로이드 설치 파일이 아니다.
