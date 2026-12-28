# 삼국지 생존기 · 난세의 인생 V0.9.2

[게임](https://sillygold.github.io/3king/) · [통합 보고서](https://sillygold.github.io/3king/reports.html) · [전체 소스](https://sillygold.github.io/3king/SamgukjiSurvival-v0.9.2-source-lite.zip) · [전체 보고서](https://sillygold.github.io/3king/SamgukjiSurvival-v0.9.2-reports.zip) · [Unity JSON](https://sillygold.github.io/3king/SamgukjiSurvival-v0.9.2-unity-data.zip) · [실행 화면](https://sillygold.github.io/3king/SamgukjiSurvival-v0.9.2-screenshots.zip)

## 플레이

1. 기존 저장을 먼저 내보내 보관한다. 같은 브라우저와 같은 사이트에서 저장을 불러온다. 파일 위치나 브라우저를 바꿀 때는 가져오기를 사용한다.
2. 본진의 정청 → 독립 준비 · 건국에서 방식을 변경하고 도시를 고른다. 참여 의사와 부족한 조건을 확인한다. 재야는 무주지에 도착해야 한다.
3. 국호와 깃발을 고르고 최종 확인한다. 본진의 군주 정청에서 인사, 방침, 외교와 원정을 관리한다. 초반에는 장수 배치와 도시별 예산을 먼저 확인하면 좋다.
4. 도시 공격은 공식 선전포고와 인접 도로, 출정 가능한 군단이 필요하다. 거점 공격은 소유권을 바꾸지 않는다.

## 오프라인 및 빌드

SamgukjiSurvival-v0.9.2.html을 열면 기본 게임을 오프라인에서 실행할 수 있다. 파일 URL의 저장 정책은 브라우저마다 다르다. 소스 ZIP의 루트 index.html은 템플릿이다. Python 3과 Node.js를 설치하고 압축을 푼 폴더에서 실행한다.

```sh
python3 build.py
node tests/v92/check.cjs
node tests/v92/edges.cjs
node tests/v92/export.cjs
bash tests/v8/suite.sh
node tests/v9/check.cjs
node tests/v7/battles.cjs 16 BDF
for name in natural battle auto paired resume world
do
    node "tests/v92/$name.cjs"
done
node tests/v92/mobile.cjs
node tests/v92/browser.cjs
python3 tests/v92/report.py
python3 tests/v92/reader.py
python3 release.py
```

브라우저 검사는 playwright-core 및 Chromium이 필요하고 CHROME으로 경로를 지정할 수 있다. 통합 보고서 생성에는 Pandoc이 필요하다. 장기 검사는 LIFE_DIR=logs/release92 COUNT=625 bash tests/v8/life.sh 로 재개한다. 완료된 JSON을 건너뛴다. 검사용 이전 버전 HTML과 배포 시점 원자료를 포함했다. 다시 빌드하면 dist/index.html과 버전 HTML이 생성된다.
