# ARUARU — 무료 미니앱 13

브라우저에서 바로 쓰는 무료 미니앱 13종의 공개 포털입니다. 설치·회원가입·로그인이 없고, 모든 계산과 이미지 처리는 사용자 기기 안에서만 이뤄집니다.

## 공개 주소

포털: https://suny3612-debug.github.io/aruaru/

### 실무 6종 · 직장인 · 마케터

| # | 앱 | 주소 |
|---|---|---|
| 01 | 제안서·PPT 실무 체크리스트 | https://aquamarine-basbousa-7bbfb5.netlify.app/ |
| 02 | 컬러 배색·폰트 스튜디오 | https://aruaru-color-studio.netlify.app/ |
| 03 | 이미지 규격 미리보기 | https://aruaru-crop-preview.netlify.app/ |
| 04 | 사진 용량 줄이기·모자이크 | https://aruaru-photo-clean.netlify.app/ |
| 05 | 아이디어 브레인스토밍 보드 | https://aruaru-idea-board.netlify.app/ |
| 13 | 주간보고 한장 | https://suny3612-debug.github.io/aruaru/weekly-onepage/ |

### 라이프 7종 · 코디 · 뷰티 · 여행 · 머니

| # | 앱 | 주소 |
|---|---|---|
| 07 | 퍼스널 컬러 드레이프 미러 v4 | https://aruaru-drape-mirror.netlify.app/ |
| 10 | 네일 컬러 & 쉐입 시안 미러 v3 | https://suny3612-debug.github.io/aruaru/nail-atelier/ |
| 08 | 여행 코디 & 캐리어 짐 싸기 v2 | https://suny3612-debug.github.io/aruaru/travel-capsule/ |
| 09 | 향수 노트 & 레이어링 아틀리에 | https://suny3612-debug.github.io/aruaru/scent-atelier/ |
| 06 | 화장대·스킨케어 루틴 | https://suny3612-debug.github.io/aruaru/vanity-routine/ |
| 11 | 옷장 코디·컬러 조합 플래너 — 실착 화보 30선 · 5피스 보드 · 48색 · 이너 컬러 매칭 · 핀치 줌 · PWA | https://suny3612-debug.github.io/aruaru/wardrobe-stylist/ |
| 12 | 주간 가계부·구독료 누수 점검기 | https://suny3612-debug.github.io/aruaru/money-leak-check/ |

## B안 요약

- **외부 요청 0**: 외부 스크립트·추적 픽셀·외부 폰트·외부 이미지 요청 없이 단일 HTML로 동작합니다.
- **2구획 포털**: 실무 6종 / 라이프 7종으로 나누고 상단 필터 칩(`전체(13)` · `실무(6)` · `라이프(7)`)으로 골라 봅니다.
- **06·08~13번 Pages 미러**: 화장대·스킨케어 루틴은 `./vanity-routine/` 같은 탭 상대 경로 + `Pages` 배지로 연결합니다(06·08~13번은 이 저장소의 정적 파일).
- **OG 공유 이미지 8장**: `og/portal.png` · `og/travel.png` · `og/scent.png` · `og/nail.png` · `og/vanity.png` · `og/wardrobe.png` · `og/money-check.png` · `og/weekly-onepage.png` (1200×630, 실제 앱 화면 캡처 합성).
- **`?src=` 전파**: 포털이 URL의 `?src=`(영문·숫자·`_`·`-` 1~24자)를 `sessionStorage`(`aruaru_src`)에 기억해 카드 링크에 붙이고, Pages 앱의 `← 무료 툴 13종 모음` 복귀 링크가 다시 `?src=`를 보존합니다. `localStorage` 키는 추가하지 않습니다.
- **PWA(옷장 코디 v4.0)**: `wardrobe-stylist/`는 3D 옷걸이 랙 아이콘 3종과 `manifest.webmanifest` · `sw.js`(`aruaru-wardrobe-v4`)로 홈 화면·바탕화면 설치와 오프라인 실행을 지원합니다.
- **PWA 7페이지 일괄 지원(2026-12-30)**: 포털(`/`)과 Pages 미러 6개 앱(`nail-atelier/` · `travel-capsule/` · `scent-atelier/` · `vanity-routine/` · `money-leak-check/` · `weekly-onepage/`)에 `manifest.webmanifest` · 폴더별 독립 스코프 `sw.js`(`aruaru-portal/nail/travel/scent/vanity/money/weekly-v1`) · 아이콘 3종(`icon-192.png` · `icon-512.png` · `apple-touch-icon.png`)과 '앱 추가'(포털은 '홈 화면·바탕화면에 추가') 버튼·설치 안내 시트를 추가했습니다. 포털 SW는 자기 리소스만 캐시하고 하위 앱 경로는 네트워크 패스스루합니다. 재주입: `python3 mini-apps/_pwa_kit/pwa_inject.py` · 검증: `python3 mini-apps/_pwa_kit/test_pwa_7.py`

## 채널별 `?src=` 주소

- YouTube: https://suny3612-debug.github.io/aruaru/?src=yt
- Instagram: https://suny3612-debug.github.io/aruaru/?src=ig
- Threads: https://suny3612-debug.github.io/aruaru/?src=th
- Blog: https://suny3612-debug.github.io/aruaru/?src=blog

## 채널

- YouTube https://www.youtube.com/channel/UCgjOX33NUT6kNhEQwRQLMUg
- Instagram https://www.instagram.com/suny3612/
- Threads https://www.threads.com/@suny3612

## 안내

- 06·08~13번 앱은 이 저장소의 정적 파일이며 GitHub Pages로 제공됩니다.
- 01~05·07번 앱은 Netlify의 공개 주소로 연결됩니다.
- 모든 앱은 외부 요청 없이 단일 HTML로 동작하고, 입력값은 브라우저 localStorage에만 저장됩니다.
