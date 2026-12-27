# 외부 구성 요소

게임 HTML에 외부 JavaScript 라이브러리, 외부 배포 글꼴, 외부 지도 타일, 음원 파일을 동봉하지 않는다. 시스템에 설치된 한국어 글꼴을 브라우저가 선택한다. Web Audio, SVG, localStorage는 웹 플랫폼 기능이다.

빌드는 Python 표준 라이브러리, 엔진 검사는 Node.js, UI 자동화는 Python Playwright와 Chromium을 사용했다. 이 도구들의 바이너리와 라이브러리는 배포본과 소스 ZIP에 포함되지 않는다. 별도로 설치하는 테스트 도구에는 각각의 이용 조건이 적용된다.

구판에서 동봉한 글꼴과 그 고지 파일은 함께 제외했다. 신규 코드에 별도의 제3자 이미지 표시 조건은 확인되지 않았다. 기존 게임의 대사와 인물명 자료에 대한 확인 범위는 ASSET-LICENSES.md와 CHARACTER-DATA-SOURCES.md에 기록했다.
