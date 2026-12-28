# 삼국지 생존기 · 난세의 인생 V0.9.1

배포 HTML을 내려받아 브라우저에서 열거나 [GitHub Pages](https://sillygold.github.io/3king/)에서 플레이한다. 오프라인 단일 파일에서는 브라우저에 따라 로컬 저장 공간이 제한될 수 있다. 사이트나 브라우저를 바꾸기 전 저장 관리에서 파일을 내보내고 새 환경에서 가져온다.

## 처음 운영하는 도시

1. 정청 → 지방 관직에서 자격과 실제 소유 도시를 확인한다. 현직 유지는 해당 군주와 관직의 알림을 끈다.
2. 본진의 도시 운영에서 내정 방향과 월 지출액을 설정한다. 건설은 시설에서 따로 지시한다.
3. 개인 가신과 성인 자녀는 해당 도시에 함께 있을 때 장수 → 공식 등용으로 추천한다.
4. 군단 지휘관을 먼저 정한다. 자동 배치는 남은 대기 장수만 대상으로 한다. 직속군과 주둔군은 따로 계산한다.
5. 회의에서 긴급 결정을 처리한다. 도독은 관할 지도에서 인접 도시로 보급과 병력을 보낸다.

## 개발자용

`index.html`은 분리 소스 진입점이다. Python 3.9 이상과 Node 20 이상에서 `python build.py`를 실행하면 네트워크 의존성 없는 `dist/index.html`과 `SamgukjiSurvival-v0.9.1.html`이 생긴다.

```sh
bash tests/v8/suite.sh
bash tests/v9/suite.sh
node tests/v7/battles.cjs 16 D
node tests/v9/mobile.cjs
node tests/v9/browser.cjs
LIFE_DIR=logs/release91 COUNT=4 bash tests/v8/life.sh
```

브라우저 검사에는 playwright-core와 /usr/bin/chromium이 필요하다. 장기 인생 검사는 같은 코드에서 전용 LIFE_DIR을 사용해 중단된 번호부터 재개할 수 있다. 전체는 COUNT=625에 8개 그룹이다. 기본 배포에는 검증 당시의 원자료를 포함한다. `node tests/v9/export.cjs`는 JSON을 생성하고 참조를 검사한다. Markdown과 통합 보고서는 `python tests/v9/report.py`와 `python tests/v9/reader.py`로 생성한다. 후자는 Pandoc을 사용한다. `python release.py`가 최종 압축 파일을 만든다. 화면 ZIP은 screenshots 폴더가 있을 때만 생성한다.
