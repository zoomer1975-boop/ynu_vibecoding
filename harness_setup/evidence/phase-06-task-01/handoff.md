너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라(다른 워커가 쓴다). PowerPoint 렌더는 너만 실행한다.

## 태스크
- id: phase-06-task-01 (슬라이드 생성기와 검사, FR-040, TD-006)
- 대상: 커밋 e742153 이후 현재 HEAD의 slides/layouts.py, slides/build_slides.py, slides/content/sample.yaml, slides/render.ps1, tests/slides/check_slides.py, tests/slides/test_check_slides.py (slides/ 변경은 e742153 뒤로 없음)

## 수용 기준 (원문)
1. 샘플 content로 7개 레이아웃이 모두 생성되고 PowerPoint PNG 렌더링에서 글자 넘침이 없다(캡처 확인)
2. notes가 빈 장이 있으면 빌드가 실패한다 (unit)
3. 본문 24pt·코드 18pt 미만이면 검사가 실패한다 (unit)

## 관련 요구 (원문 발췌)
- FR-040: 일차별 .pptx, 모든 장에 발표자 노트. PowerPoint에서 열리고 차시 순서·시간이 FR-001과 일치, 노트 빈 장 없음, 디자인은 DESIGN 시안 A.
- DESIGN 시각 품질 기준: 본문 24pt 이상·코드 18pt 이상, 명도 대비 4.5:1 이상, 한 장 핵심 1개·글머리 3개 이하, 로고 위치(표지 왼쪽 위 시그니처·오른쪽 아래 천마 교표 작게, 본문 오른쪽 위 시그니처), 로고 원본 비율 유지. 시안: docs/design/preview/shot-a.png
- TD-006: python-pptx + PowerPoint COM PNG 확인. 서체 Pretendard(이 PC 설치됨).

## 실행 방법 (Python은 .venv\Scripts\python.exe)
- `.venv\Scripts\python.exe slides/build_slides.py sample` → slides/out/sample.pptx
- `.venv\Scripts\python.exe tests/slides/check_slides.py --deck sample`
- `.venv\Scripts\python.exe -m unittest discover -s tests/slides` — 테스트가 기준 2·3을 실제로 음성 확인하는지 코드도 읽어라. 필요하면 저장소 밖 임시 폴더에서 노트 빈 장·20pt 본문 덱을 직접 만들어 확인.
- `powershell -File slides/render.ps1 -Deck slides/out/sample.pptx` → slides/out/render/sample/*.png. PNG 7장을 모두 열어(이미지 보기) 글자 넘침·겹침·잘림, 로고 위치·비율, 대비를 눈으로 확인하고 시안과 비교. 끝나고 PowerPoint 프로세스가 남지 않았는지 확인(네가 띄운 것만 종료).
- 7개 레이아웃(title, section, bullets, code, practice, image, warning)이 sample에 모두 있는지 확인.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
