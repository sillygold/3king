from pathlib import Path as P
import hashlib, re,os
os.chdir(P(__file__).resolve().parents[2])
names=re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"',P('index.html').read_text())
assert len(set(names))==len(names)
a=P('ASSET-LICENSES.md');prev=a.read_text()
if not prev.startswith('# V0.9.3'):
 a.write_text('''# V0.9.3 제작 기록

전선도와 인장은 js/v93/view.js 및 css/v93.css의 자체 SVG와 스타일로 생성한다. 기존 게임의 도시 좌표, 회로, SD 캐릭터와 시스템 글꼴을 사용한다. data/v93/stories.js의 한국어 장면은 사용자 설정에서 새로 작성했다. 화면 기록은 오프라인 빌드를 Chromium에서 실행한 결과다. 웹 런타임에 외부 폰트, 이미지 번들 또는 유료 서비스가 추가되지 않았다. FINAL-ASSET-AUDIT.md와 하단 구판 내역을 함께 본다.

'''+prev)
rows=['# 최종 에셋 확인','',
'2026-12-28 작업 환경에서 실행 HTML의 참조와 로컬 모듈을 대조했다. 대상은 실행 파일에 들어가는 '+str(len(names))+'개 소스 및 index.html이다. 파일 단위 기술 검사이며 권리자의 법률 의견은 포함하지 않는다.','',
'|경로 또는 종류|위치와 제작 방식|출처와 라이선스|상업 사용 판단과 후속 조치|','|---|---|---|---|',
'|js/art51.js, scenery.js, landscape53.js 및 v7/effects.js|장수 SD, 도시·전장, 연출을 도형으로 합성|기존 프로젝트 제작 기록|별도 도입 자료 미발견. 구판 제작권 확인|',
'|js/v93/view.js, css/v93.css|전선과 인장, 엔딩의 SVG·CSS|이번 작업에서 작성|신규 외부 라이선스 없음. 계약과 배포권 확인|',
'|js/ui-manager.js, kit.js, v7, CSS|병종·장비·공통 아이콘 및 화면|저장소의 기존 경로·도형·문자|원본 코드와 기기별 글꼴 적용 범위 확인|',
'|js/audio-manager.js|효과음 및 음악|기존 Web Audio 생성 로직|외부 음원 신규 사용 없음. 구판 제작 경위 확인|',
'|시스템 글꼴|OS 설치 폰트 참조|폰트 파일 미배포|Unity에 폰트를 포함하려면 새 라이선스 검토|',
'|data/characters.js, roster.js, ratings.js, history.js, events.js 및 장별 데이터|인명·사건·서사·설명|역사·문학 전승과 창작 혼합. CHARACTER-DATA-SOURCES 참조|현대 번역·각색의 문장과 사실 관계를 구별한다. 구판 문구별 법적 확인 필요|',
'|js/atlas.js, atlas-ui.js|도시 좌표와 도로·지도|웹 게임의 추상 지도|정밀 지리 자료로 사용하지 않는다. 구판 사용권 점검|',
'|data/v93/stories.js|60개 사건·10개 이야기|직접 작성한 게임 창작|실제 역사와 구분. 상업 이용 전 프로젝트 약관 확인|',
'|screenshots|테스트 세계 실행 화면|Chromium 캡처|원본 게임과 기기 폰트 표시를 따른다|','',
'구판 제거 목록의 이미지·서체 파일이 현재 실행 경로에 없는지 확인했다. 상업 출시 전 사용자 소유의 구판 원본, 계정 약관 및 관련 권리 계약을 확인해야 한다. 확인되지 않은 외부 자료가 발견되면 사용을 중지하고 원본 제작물로 교체한다. 테스트용 과거 HTML은 배포 런타임에서 참조하지 않는다.','',
'## 실행 소스별 SHA-256','', '|파일|SHA-256|','|---|---|']
for name in ['index.html']+names:
 data=P(name).read_bytes()
 assert not re.search(rb'faces\.webp|leaders\.webp|vista\.webp|brush\.woff|stroke\.svg',data)
 rows.append('|'+name+'|'+hashlib.sha256(data).hexdigest()+'|')
P('FINAL-ASSET-AUDIT.md').write_text('\n'.join(rows)+'\n')
print('PASS',len(names))
