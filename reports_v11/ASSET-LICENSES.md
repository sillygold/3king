# ASSET-LICENSES.md — 삼국지 생존기 Web V1.1

> 최종 갱신일: 2027-01-01 | 본 문서는 Web V1.1에 포함된 모든 그래픽·코드·데이터 자산의 출처, 제작 방식 및 상업 출시 전 권리 확인 사항을 기록한다.

## 1. Web V1.1 신규 추가 및 Unity 재활용 그래픽 자산 (141개 무손실 WebP)

Unity Edition V0.1~V0.2.1 개발 중 제작·보존된 독자 창작 픽셀아트 자산을 읽기 전용으로 추출하여 웹용 무손실 WebP(`assets/pixelart/`)로 변환·적용했다. **타 상업용 삼국지 게임의 캐릭터 디자인·스프라이트·배경·UI·음원은 단 하나도 복제하거나 사용하지 않았다.**

| 경로 / 대상 | 수량 | 제작 도구 및 방식 | 상업적 이용 및 확인 사항 |
|---|---:|---|---|
| 유명 장수 25인 초상화 및 4종 스프라이트 시트 (`portraits/*.webp`, `sprites/*.webp`) | 125개 | Antigravity 클라우드 이미지 생성(Nano Banana, 무료 할당량 내 호출) + 자체 Python 크로마 제거·발 정렬·프레임 애니메이션 후처리 | 독자 창작 동양풍 2.2등신 SD 픽셀아트. 상업 출시 전 AI 생성 이미지 약관 및 스토어 고지 정책 확인 대상 |
| 플레이어 비무장 기본체 (`player*.webp`) | 5개 | 동일 (Nano Banana + 자체 Python 후처리) | 동일 |
| 배경 3종 (`humble_village.webp`, `residence.webp`, `title.webp`) | 3개 | 동일 (Nano Banana + 자체 Python 배경 정리) | 서양 판타지 길드 복제 없음. 동양풍 기와·초가·성읍 독자 디자인. AI 생성물 약관 확인 대상 |
| 가구·가림막 11종 (`furniture/*.webp`) 및 조경 5종 (`landscaping/*.webp`) | 16개 | 저택 원화 정밀 마스크 분리 + 자체 Python 픽셀 정리 | 동일 |
| 이펙트 3종 (`effects/*.webp`), 활동 말풍선 5종 (`icons/bubble_*.webp`), 장비 아이콘 5종 (`equipment/*.webp`) | 13개 | 자체 Python 픽셀 절차적 생성 | 100% 자체 제작. 제3자 저작권 표시 의무 없음 |
| Web V1.1 그래픽 레이어 코드 (`css/v11-graphics.css`, `js/v11-graphics.js`, `build_v11.py`) | 3개 | 본 프로젝트 전용 신규 작성 (외부 JS 프레임워크·외부 CDN 미사용) | 자체 제작 코드. 오프라인 실행 중 외부 네트워크 요청 0건 |

- **원본 백업 보존 위치**: `D:\UnityProjects\SamgukjiSurvival_SourceRef\GeneratedArtRaw\` 및 `D:\UnityProjects\SamgukjiSurvival\Assets\Art\` (무수정 보존).

## 2. 기존 Web V1.0.1 기반 코드·데이터·오디오·폰트

| 대상 | 출처 및 구성 | 권리 및 확인 사항 |
|---|---|---|
| 게임 로직·데이터·SVG (`js/*.js`, `data/*.js`, `css/*.css`) | 사용자 보유 프로젝트 `삼국지 생존기 Web V1.0.1` (`SamgukjiSurvival-v1.0.1-WebFinal-source.zip`) | 기존 Web V1.0.1 `ASSET-LICENSES.md` 및 `FINAL-ASSET-AUDIT.md`의 기록을 그대로 승계함. 구판 문구·데이터의 최종 법적 권리 검토는 상업 출시 전 별도 확인 대상 |
| 폰트 | 운영체제 기본 시스템 글꼴만 사용 (외부 웹폰트 다운로드 0건) | 별도 폰트 배포 라이선스 부담 없음 (Unity용 나눔고딕 TTF는 웹 런타임에 포함하지 않음) |
| 음원 / 효과음 | 기존 Web V1.0.1의 Web Audio API 절차적 합성음 유지 | 외부 녹음 음원·상용 BGM 미추가 |

## 3. 유료 에셋 및 외부 라이브러리 사용 여부

- **유료 에셋 / 유료 API 결제**: **0건 (미사용)**.
- **외부 런타임 라이브러리 / CDN**: **0건 (완전 오프라인 실행)**.
- **개발·검증 도구** (`Python/Pillow`, `Node.js`, `Chromium/Playwright`): 빌드 및 테스트 전용으로 최종 배포 게임(`SamgukjiSurvival-v1.1.html`)에는 포함되지 않음.

> 본 문서는 프로젝트 자산의 투명한 출처 관리 기록이며, 상업 출시 전 법률 전문가의 최종 권리 검토를 대체하지 않는다.
