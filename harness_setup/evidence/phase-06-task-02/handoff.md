너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라. PowerPoint 렌더는 너만 실행한다(한 번에 하나).

## 태스크
- id: phase-06-task-02 (1~2일차 슬라이드 내용, FR-040, FR-001)
- 대상: 커밋 3eec34e 의 slides/content/day1.yaml·day2.yaml, slides/assets/, slides/out/day1.pptx·day2.pptx, curriculum/curriculum.yaml(1~2일차 links.slides)·curriculum.md, curriculum/gen-curriculum.mjs, tests/slides/, tests/unit/curriculum.test.mjs

## 수용 기준 (원문)
1. curriculum/curriculum.yaml의 1~2일차 차시 links.slides에 덱 이름과 장 범위가 채워지고 실제 pptx 장 번호와 일치한다 (unit) — FR-001 잔여
2. 차시 순서·시간이 curriculum.yaml과 일치한다
3. 빈 노트 0장
4. PNG 렌더링 확인 기록이 있다

## 관련 요구 (원문 발췌)
- FR-040: 일차별 .pptx, 모든 장에 발표자 노트. PowerPoint에서 열리고 차시 순서와 시간이 FR-001과 일치. 디자인은 DESIGN 시안 A.
- FR-001: 차시마다 연결 산출물(슬라이드 장 범위 등).
- DESIGN 시각 품질 기준: 본문 24pt·코드 18pt 이상(메타 표시 예외 12pt 이상), 대비 4.5:1, 한 장 핵심 1개·글머리 3개 이하, 로고 위치.
- 내용 정확성(참고 판단): 설치 명령·Claude Code 기능(되돌리기, 사용량 확인 등)이 docs/TRD.md·공식 문서와 어긋나지 않는지, 실습 흐름이 examples/*/README.md와 맞는지. 비전공자 눈높이.

## 실행 방법 (.venv\Scripts\python.exe)
- `.venv\Scripts\python.exe tests/slides/check_slides.py`, `npm run unit:slides:test`, `node --test tests/unit/curriculum.test.mjs`
- 장 범위 직접 대조: python-pptx로 두 덱을 열어 section 장 번호를 뽑아 curriculum.yaml links.slides와 비교(저장소 밖 임시 스크립트).
- 렌더: `powershell -File slides/render.ps1 -Deck slides/out/day1.pptx`(day2도) → slides/out/render/ PNG를 열어 넘침·겹침·잘림·로고·대비 확인. 기존 기록: harness_setup/evidence/phase-06-task-02/*sheet*.png. 끝나고 PowerPoint 프로세스가 남지 않았는지 확인.
- 다시 빌드하지 마라(커밋된 pptx를 판정). 렌더 결과물(slides/out/render)은 git 제외 폴더라 괜찮다.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고(내용 정확성 포함) 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
