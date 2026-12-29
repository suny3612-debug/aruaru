# ARUARU — 무료 미니앱 10

브라우저에서 바로 쓰는 무료 미니앱 10종의 공개 포털입니다. 설치·회원가입·로그인이 없고, 모든 계산과 이미지 처리는 사용자 기기 안에서만 이뤄집니다.

## 공개 주소

포털: https://suny3612-debug.github.io/aruaru/

### 실무 5종 · 직장인 · 마케터

| # | 앱 | 주소 |
|---|---|---|
| 01 | 제안서·PPT 실무 체크리스트 | https://aquamarine-basbousa-7bbfb5.netlify.app/ |
| 02 | 컬러 배색·폰트 스튜디오 | https://aruaru-color-studio.netlify.app/ |
| 03 | 이미지 규격 미리보기 | https://aruaru-crop-preview.netlify.app/ |
| 04 | 사진 용량 줄이기·모자이크 | https://aruaru-photo-clean.netlify.app/ |
| 05 | 아이디어 브레인스토밍 보드 | https://aruaru-idea-board.netlify.app/ |

### 라이프 5종 · 코디 · 뷰티 · 여행

| # | 앱 | 주소 |
|---|---|---|
| 07 | 퍼스널 컬러 드레이프 미러 v4 | https://aruaru-drape-mirror.netlify.app/ |
| 10 | 네일 컬러 & 쉐입 시안 미러 v3 | https://suny3612-debug.github.io/aruaru/nail-atelier/ |
| 08 | 여행 코디 & 캐리어 짐 싸기 v2 | https://suny3612-debug.github.io/aruaru/travel-capsule/ |
| 09 | 향수 노트 & 레이어링 아틀리에 | https://suny3612-debug.github.io/aruaru/scent-atelier/ |
| 06 | 화장대·스킨케어 루틴 | https://suny3612-debug.github.io/aruaru/vanity-routine/ |

## B안 요약

- **외부 요청 0**: 외부 스크립트·추적 픽셀·외부 폰트·외부 이미지 요청 없이 단일 HTML로 동작합니다.
- **2구획 포털**: 실무 5종 / 라이프 5종으로 나누고 상단 필터 칩(`전체(10)` · `실무(5)` · `라이프(5)`)으로 골라 봅니다.
- **06번 Pages 미러**: 화장대·스킨케어 루틴은 `./vanity-routine/` 같은 탭 상대 경로 + `Pages` 배지로 연결합니다(06·08~10번은 이 저장소의 정적 파일).
- **OG 공유 이미지 5장**: `og/portal.png` · `og/travel.png` · `og/scent.png` · `og/nail.png` · `og/vanity.png` (1200×630, 실제 앱 화면 캡처 합성).
- **`?src=` 전파**: 포털이 URL의 `?src=`(영문·숫자·`_`·`-` 1~24자)를 `sessionStorage`(`aruaru_src`)에 기억해 카드 링크에 붙이고, 4개 앱의 `← 무료 툴 10종 모음` 복귀 링크가 다시 `?src=`를 보존합니다. `localStorage` 키는 추가하지 않습니다.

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

- 06·08~10번 앱은 이 저장소의 정적 파일이며 GitHub Pages로 제공됩니다.
- 01~05·07번 앱은 Netlify의 공개 주소로 연결됩니다.
- 모든 앱은 외부 요청 없이 단일 HTML로 동작하고, 입력값은 브라우저 localStorage에만 저장됩니다.
