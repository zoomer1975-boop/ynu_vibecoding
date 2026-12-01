너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라. PowerPoint 렌더는 한 번에 하나(tasklist로 POWERPNT 확인). 다시 빌드하지 마라(커밋된 pptx를 판정).

## 태스크
- id: phase-06-task-05 (1~5일차 슬라이드 내용 정합 보완)
- 대상: 커밋 465c665 의 slides/content/day1~5.yaml, slides/layouts.py, slides/build_slides.py, slides/out/day1~5.pptx, tests/slides/**, curriculum/curriculum.yaml(links.slides)·curriculum.md. (docs-site/day3/mole-ranking.md의 랭킹 점검 코드도 이번에 한 행 대상으로 바뀜 — 슬라이드와 일치하는지 참고)

## 수용 기준 (원문) — 태스크 파일 plan_setup/phase-06/phase-06-tasks/phase-06-task-05.md도 읽어라
1. 1~5일차 슬라이드의 프롬프트와 발표자 노트가 가이드(/day1/*, /day2/*)와 예제 README의 프롬프트·기대 결과와 어긋나지 않는다(노트가 말하는 동작이 슬라이드 프롬프트나 가이드 원문에 있다)
2. 되돌리기 장은 Esc 두 번이 입력창이 비어 있을 때 메뉴를 여는 것과 터미널 명령으로 바꾼 파일은 되돌아가지 않는다는 한계를 담는다. 설치 순서는 가이드(/setup/)와 같다
3. 고친 덱을 다시 렌더한 시트가 harness_setup/evidence/phase-06-task-05/에 있고 check_slides가 PASS다
4. 프롬프트 장의 입력 대상 라벨이 실제 도구와 맞는다(day4 7·8장은 Claude Design) — layouts.py의 practice 라벨을 장마다 지정할 수 있게 한다
5. 5일차 개발 언어 비교표의 모든 언어에 사용처·장단점·대표 서비스가 있다(FR-023), 발표 체크리스트 장에 필수 4개가 화면에 있다

## 이전 검증에서 짚은 항목 (해소 여부 확인)
harness_setup/evidence/phase-06-task-02/validation.md, phase-06-task-03/validation.md, phase-06-task-04/validation.md 의 "참고(06-05에서 수정)" 목록 전부.

## 실행 방법 (.venv\Scripts\python.exe)
- `.venv\Scripts\python.exe tests/slides/check_slides.py`, `npm run unit:slides:test`, `node --test tests/unit/curriculum.test.mjs`, `npm run lint`
- python-pptx 임시 스크립트(저장소 밖)로 각 덱의 프롬프트 상자 글자·라벨·노트를 뽑아, 가이드 docs-site/day1~4/*.md·capstone/*.md·setup/·prompting/ 및 examples/*/README.md 원문과 대조(요지로 실은 장은 라벨에 "원문은 가이드에서" 표시가 있는지). 노트가 말하는 동작이 화면 프롬프트나 가이드 원문에 있는지 표본이 아니라 프롬프트 장 전수로.
- 수정된 장을 렌더해 넘침·겹침·잘림 확인.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 이전 지적 항목별 해소 여부 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
