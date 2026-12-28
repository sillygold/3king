# 삼국지 생존기 · 난세의 인생 V1.0.1

[GitHub Pages에서 실행](https://sillygold.github.io/3king/) · [이번 성장 검사 보기](https://sillygold.github.io/3king/reports.html)

`SamgukjiSurvival-v1.0.1-WebFinal.html`을 브라우저로 열면 인터넷 연결 없이 플레이할 수 있다. 새 인물의 추천 방식은 **영웅 성장**이다. V1.0과 같은 속도를 원하면 초고속 성장을 선택한다. 이미 키운 인물은 원래 방식으로 계속 진행한다. **이어하기 → 설정 → 성장 방식**에서 해당 인물의 이후 성장 방식만 바꿀 수 있다.

같은 브라우저와 사이트에서 기존 슬롯을 연다. 다른 브라우저나 HTML 파일로 옮길 때는 먼저 이전 게임의 저장 파일을 내보낸다. 기기 저장소를 지우면 로컬 기록이 사라질 수 있다. 이번 버전의 저장을 이전 게임에 가져오는 방식은 지원하지 않는다.

## 빌드

Python 3.9 이상과 Node.js 22에서 아래 명령을 프로젝트 루트에서 실행한다. `index.html`은 개발용이고 `dist/index.html`과 버전명 HTML이 단일 파일 배포본이다. 이전 HTML은 회귀 비교에만 사용한다.

```sh
python build.py
node tests/v101/verify.cjs
node tests/v101/simulate.cjs
```

## 전체 검사 재현

긴 검사는 수 분 이상 걸린다. 유효성 검사에는 Python jsonschema, 보고서 변환에는 Pandoc, 브라우저 검사에는 playwright-core와 Chromium이 필요하다. 아래 마지막 두 브라우저 검사는 /usr/bin/chromium을 기준으로 작성했다.

```sh
set -e
mkdir -p logs
node tests/v101/pilot.cjs
bash tests/v101/suite.sh >logs/suite101-final
node tests/hero/test.cjs --quick >evidence/hero101.json
for v in tests/fixtures/v100.html dist/index.html
do
  BUILD="$v" node -r ./tests/v101/engine.cjs tests/v101/career.cjs
  BUILD="$v" node -r ./tests/v101/engine.cjs tests/v101/natural.cjs 36
done
BUILD=dist/index.html node -r ./tests/v101/engine.cjs tests/v101/natural.cjs 36 2400
node tests/v101/browser.cjs >logs/browser101
BUILD=dist/index.html node tests/v93/browser.cjs >>logs/browser101
python tests/v101/capture.py
```

## 이식 자료와 압축파일 생성

검사 원자료는 `evidence`에 들어 있다. 아래 명령은 동봉한 원자료와 현재 웹 빌드를 사용한다. 변경된 게임을 평가하려면 먼저 전체 검사를 다시 실행한다.

```sh
node tests/v93/export.cjs
python tests/v101/report.py
python tests/v93/audit.py
python tests/v93/migrate.py
python tests/v93/schema.py
python tests/v93/reader.py
python release.py
```

`data/growth.js`는 경험치, `js/actions.js`는 직접 행동, `js/legend54.js`는 특별 성장, `js/save-manager.js`는 슬롯, `js/main.js`는 설정 전환을 담당한다. `tests/v101`은 새 검사와 통계, `tests/v93`은 이전부터 사용하는 통합 검사와 이식 도구다. 새 검사의 파일 이름과 범위는 REGRESSION-REPORT.md에 정리했다. 이전 최종 보고서 및 버전 번호가 붙은 과거 검사 자료는 해당 버전의 기록이다.

UnityMigration에는 UTF-8 자료, 규칙, 입력별 기대 결과, 웹 기준 구현을 제공한다. 실제 C# 이식과 기기 성능 검사는 후속 단계다.
