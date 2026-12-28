# 삼국지 생존기 · 난세의 인생 — 천하통일

[웹에서 시작](https://sillygold.github.io/3king/) · [개발 보고서](https://sillygold.github.io/3king/reports.html) · [현재 알려진 한계](KNOWN-ISSUES.md)

군령과 수련으로 공적을 쌓고 가신을 모아 태수와 도독에 도전하세요. 재야에서 시작해 나라를 세울 수도 있습니다. 본진의 **안건함**에서 목표와 미룬 이야기를 확인하고 **시간 진행**에서 정지 조건을 선택합니다. 군주는 안건함의 전선 지도에서 군단별 목표를 승인하고 **통일 진행**에서 남은 도시와 세력을 확인할 수 있습니다. 통일 이후에도 계속 플레이할 수 있습니다.

## 저장과 실행

`SamgukjiSurvival-v1.0-WebFinal.html` 한 파일로 실행할 수 있습니다. 브라우저에 따라 file 주소의 저장이 제한됩니다. 온라인판과 로컬 파일의 저장 공간은 다릅니다. 옮기기 전에는 저장 관리에서 내보내고 다른 위치의 빈 슬롯에 가져오세요. 브라우저 데이터 삭제와 시크릿 창 종료 시 로컬 기록이 사라질 수 있습니다. 플레이에 외부 서버와 계정이 필요하지 않습니다.

## 빌드

소스 압축파일을 풀고 루트에서 Python 3와 Node.js로 아래 순서대로 실행합니다.

```sh
python build.py
python tests/v93/gates.py
python build.py --web-final
```

첫 명령은 V0.9.3과 `dist/index.html`을 만듭니다. 마지막 명령은 보관된 증거와 후보 해시가 일치해야 최종 파일을 만듭니다. 저장된 검사 판정은 신규 시뮬레이션을 대신하지 않습니다. 소스 변경 후에는 해당 검사를 다시 실행해야 합니다. 템플릿은 `index.html`, 규칙은 `js/`, 콘텐츠는 `data/`, 화면은 `css/`에 있습니다.

`tests/v93/`의 Node 검사 파일은 루트에서 실행합니다. 웹 화면 검사에는 playwright-core와 Chromium이 필요하며 CHROME으로 실행 파일을 정합니다. 자료 내보내기는 `mkdir -p logs`, `node tests/v93/export.cjs`, `python tests/v93/migrate.py`, `python tests/v93/schema.py` 순서입니다. 스키마 검사는 jsonschema를 사용합니다. 보관된 결과로 보고서를 다시 만들 때는 `python tests/v93/report.py`와 Pandoc을 사용하는 `python tests/v93/reader.py`를 실행합니다. `python release.py`는 소스와 문서, 존재하는 이식 폴더 및 캡처를 묶습니다.

웹판 이후 개발 기준은 V1.0 Web Final이며 데이터와 저장 호환 기준은 0.9.3입니다. C# 이식 순서와 한계는 UNITY-MIGRATION-GUIDE.md를 참고하세요.
