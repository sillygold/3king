# Chrome 화면 검사와 실제 캡처

Playwright Core 1.55.1과 GitHub Ubuntu의 Chrome, 한국어 Noto 글꼴로 검사했습니다. 게임 시작 직전에 시험용 상태 선택 함수를 넣어 훈련과 전투, 보직 및 이야기 장면을 열었습니다. 캡처용 별도 UI나 그림을 만들지 않았습니다.

| CSS 화면 크기 | 검사 화면 | 검출된 창 범위·문구·신규 터치 오류 |
| --- | --- | --- |
| 360×560 | 15 | 0 |
| 360×640 | 15 | 0 |
| 360×800 | 15 | 0 |
| 412×915 | 15 | 0 |
| 600×800 | 15 | 0 |
| 800×600 | 15 | 0 |
| 915×412 | 15 | 0 |
| 1280×720 | 15 | 0 |
| 1920×1080 | 15 | 0 |

영웅 정보, 무장·책사·지휘관 수첩, 위명, 보직, 군사 회의, 순위, 라이벌 사건, 이야기, 전투 기술, 자동 진행 결과, 개인 수련, 기술 사용 후 전투 및 첫 전장을 검사했습니다. 뷰포트보다 큰 대화창, 대화창 가로 넘침, 비정상 값 노출, 영웅 패널과 전장 기술 버튼의 44×44px 미달을 확인했습니다. 360×800에서는 기술 버튼을 클릭해 1턴 소비를 검증했습니다.

[검사 데이터](screenshots/results.json) · [캡처 전체 받기](SamgukjiSurvival-v0.6-screenshots.zip)

- [advisor-360x800.png](screenshots/advisor-360x800.png)
- [auto-360x800.png](screenshots/auto-360x800.png)
- [book-360x800.png](screenshots/book-360x800.png)
- [fight-360x800.png](screenshots/fight-360x800.png)
- [home-360x800.png](screenshots/home-360x800.png)
- [horizontal-360x800.png](screenshots/horizontal-360x800.png)
- [horizontal-915x412.png](screenshots/horizontal-915x412.png)
- [martial-360x800.png](screenshots/martial-360x800.png)
- [meeting-360x800.png](screenshots/meeting-360x800.png)
- [office-360x800.png](screenshots/office-360x800.png)
- [ranks-360x800.png](screenshots/ranks-360x800.png)
- [rival-360x800.png](screenshots/rival-360x800.png)
- [skills-360x800.png](screenshots/skills-360x800.png)
- [skills-600x800.png](screenshots/skills-600x800.png)
- [story-360x800.png](screenshots/story-360x800.png)
- [titles-360x800.png](screenshots/titles-360x800.png)
- [training-360x800.png](screenshots/training-360x800.png)

모든 글줄과 기존 모든 버튼의 실제 손가락 조작, 동일 전투 중 물리적 접기 전환과 발열은 미검증입니다. 915×412는 가로 모사 환경입니다. 실제 폴드8에서 테스트하지 않았습니다.
