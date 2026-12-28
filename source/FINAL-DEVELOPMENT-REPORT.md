# 천하통일 · 웹 최종 개발 보고

**V1.0 Web Final**　2026-12-28 UTC 빌드. 원본은 sillygold/3king의 V0.9.2 커밋 `7dfb8c182fd1c8c9510ebcb61a751c05f519b8cc`이다. 소스와 규칙 0.9.3, 웹 배포판 1.0이다. 아래 체크는 93절의 필수 경로가 작동한 범위를 뜻한다. 세부 확장 기능과 표본 제약은 별도로 공개한다.


|필수 항목|판정|evidence 파일 또는 검사 기록|
|---|---|---|
|병사 성장과 건국|테스트 통과|natural93|
|위임 점령|테스트 통과|edges92, routes93, joint93|
|통일 조건|테스트 통과|end93|
|엔딩 기록|테스트 통과|end93, tales93, browserFinal|
|자유 진행|테스트 통과|peace93, browserFinal|
|계승|테스트 통과|check92, end93, browserFinal|
|안건함|테스트 통과|agenda93, edges92, auto93|
|저장 검증|테스트 통과|safety93, browserFinal, lives93|
|자산 검증|테스트 통과|world93, front93, joint93|
|성장 보존|테스트 통과|growth93, v092-growth|
|주요 회귀|테스트 통과|suite93, layout93, combat92, base, ops8, fuzz93|
|분리 빌드|테스트 통과|build.py|
|이식 자료|테스트 통과|schema93, unity93|
|한계 문서화|테스트 통과|KNOWN-ISSUES.md|

## 판본 식별

- V0.9.3 SHA-256　`d79d77c80c7171615fed6603e2a539b09af9c1753ca1a7c1b882ed51b3443e0c`
- Web Final SHA-256　`2ed05ce1c1a7ad12d6b4b51302452d32b86eedf632377516bb0e77665594c701`

## 기능별 범위

- **구현 완료 및 테스트 통과**　단일 오프라인 실행, 보류와 긴급 정지, 승인 경로별 군단 이동, 위임 점령, 접경 원군과 귀환, 통일 조건, 즉위 및 자유 생활, 자녀 계승 경로, 이전 저장 복구와 보관함, 정적 JSON 생성.
- **부분 구현**　기존 모듈별 안건 처리 방식, 도독의 제한된 후속 작전, 동맹 지원의 작전 유형, 장수 은퇴와 왕조 보관. 60개 단편은 별도 ID와 선택 효과를 가지며 10편은 각 3단계다. 일부 후속 선택과 표현은 공유한다.
- **추가 수정 필요**　일부 장수의 기존 정지 설정과 생존 전술의 낮은 공격 승률. 대규모 회귀 수치와 실제 게임 경로는 FINAL-TEST-REPORT와 NATURAL-LIFE-PROGRESSION-REPORT에 구분했다.
- **미구현 및 미검증**　위임 전투의 실시간 관전, 무제한 왕조 보관, 모든 인생 5,000명의 검증, 폴드8 실기기 및 Unity 실행. 권리 확인은 파일과 제작 기록을 대상으로 했다. 법률 의견은 포함하지 않는다.

게임은 외부 통신 없이 실행된다. JS 규칙과 데이터, 실행 예제, 검사 원자료는 소스 ZIP에 수록했다. 에셋과 잔여 범위는 FINAL-ASSET-AUDIT 및 KNOWN-ISSUES를 참고한다.
