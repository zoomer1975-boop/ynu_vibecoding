너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라. PowerPoint 렌더는 한 번에 하나(tasklist로 POWERPNT 확인). 다시 빌드하지 마라.

## 태스크
- id: phase-06-task-04 (4~5일차 슬라이드 내용; FR-040, FR-020~023, FR-014)
- 대상: 커밋 1e64047 의 slides/content/day4.yaml·day5.yaml, slides/out/day4.pptx·day5.pptx, slides/assets/redesign-*.png, curriculum/curriculum.yaml(4~5일차 links.slides)·curriculum.md, 증거 *sheet*.png

## 수용 기준 (원문)
1. curriculum/curriculum.yaml의 4~5일차 차시 links.slides에 덱 이름과 장 범위가 채워지고 실제 pptx 장 번호와 일치한다 (unit) — FR-001 잔여
2. 4일차에 한도 소진 경고 장과 자물쇠 warning 장이 있다
3. 차시 순서·시간이 curriculum.yaml과 일치한다
4. 빈 노트 0장

## 관련 요구 (원문 발췌)
- FR-020 스킬 개념·만들기, FR-021 플러그인 설치·흐름·한도 경고, FR-022 스킬·하네스·SDD·TDD 개념과 시연, FR-023 개발 언어 비교(사용처·장단점·대표 서비스)와 TRD 판단 예시, FR-018 AI 디자인(Claude Design), FR-019 종합 제작. FR-014: 4일차 종합 제작 기획에 자물쇠 warning, 5일차 발표 체크리스트 자물쇠 필수.
- 내용 대조 원천: examples/06-todo-redesign/README.md, examples/07-skill-sample/experiment/README.md, docs-site/plugin/index.md, instructor/harness-demo-script.md, examples/capstone/ops/*, docs/TRD.md TD-008·TD-010.

## 실행 방법 (.venv\Scripts\python.exe)
- `.venv\Scripts\python.exe tests/slides/check_slides.py`, `npm run unit:slides:test`, `node --test tests/unit/curriculum.test.mjs`
- python-pptx 임시 스크립트(저장소 밖)로 section 장 번호, warning 장 위치·문구, 노트를 직접 뽑아 대조.
- `powershell -File slides/render.ps1 -Deck slides/out/day4.pptx`(day5도) → PNG를 열어 넘침·겹침·잘림 확인.
- 내용 정확성(참고): 스킬 실험 결과를 단정하지 않았는지, Claude Design 종료일·경로가 TRD와 맞는지, 언어별 대표 서비스 예가 사실과 맞는지(확인할 수 있으면 웹 조회), 플러그인 명령이 가이드와 같은지.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고(내용 정확성) 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
