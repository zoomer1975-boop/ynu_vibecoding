너는 독립 검증자다. 아래 2개 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: c24b025.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. PowerPoint 렌더는 한 번에 하나. run-e2e가 "포트 사용 중"이면 E2E_PORT 변경.

## 태스크 A: phase-07-task-02 전 산출물 일치 점검 (FR-001, FR-030, FR-040, NFR-001)
대상: tests/unit/consistency.test.mjs, tests/slides/check_slides.py(--dump), docs/UNVERIFIED.md, harness_setup/evidence/phase-07-task-02/**, 경미 수정(slides/content/day3·day5, docs-site/capstone/trd.md Swift)
1. curriculum.yaml·슬라이드·가이드 사이드바의 차시 순서·시간이 모두 일치한다
2. lint·unit·e2e 전체가 통과하고 사람 확인 항목(OAuth 실로그인, 휴대폰, 리허설 시간, Pro 한도)이 미검증 목록으로 정리된다
요구: PRD FR-001(차시마다 목표·시간·연결 산출물), FR-030, FR-040, NFR-001(Windows 재현, 확인 못 한 단계는 미검증 표시), NFR-006(리허설), OQ-004.

## 태스크 B: phase-07-task-04 가이드 홈 오리엔테이션 본문
대상: docs-site/index.md, tests/unit/docs-site.test.mjs(마지막 전역 stub 검사)
1. 가이드 홈(/, 1일차 오리엔테이션 차시)에 준비 중 문구 없이 바이브코딩 개념·3단계·5일 로드맵·체크포인트 안내가 있고 day1 슬라이드 2~6장과 내용이 맞는다
2. 가이드 사이트 전체 md에 stub 표시와 준비 중 문구가 남으면 unit이 실패한다(음성 확인)

## 실행 방법
- `npm run lint`, `npm run unit`, `npm run unit:slides`, `npm run unit:slides:test`
- 가이드 로컬 빌드(PowerShell `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site`) 후 `node tests/e2e/run-e2e.mjs local` 전체
- consistency 테스트가 실제로 불일치를 잡는지: 저장소 밖 임시 사본 또는 되돌릴 수 있는 방식으로 한 가지 이상 음성 확인(끝나면 원상복구, git status 확인)
- docs/UNVERIFIED.md를 PRD·HARNESS 한계·evidence의 validation.md "리허설에서 확인"·"미검증" 항목과 대조해 빠진 것이 없는지 판단(전수에 가깝게)
- B: 홈을 ego로 1366·390px에서 열어 확인. day1 슬라이드 2~6장 텍스트(python-pptx, 저장소 밖 임시 스크립트)와 대조. 전역 stub 검사는 임시로 다른 md에 `<!-- stub -->`를 넣어 unit이 실패하는지 본 뒤 반드시 되돌려라.
- 하네스 시연 demo/harness-demo의 `npm run gates`는 결함 상태 FAIL이 정상이다(그대로 둘 것).

## 돌려줄 형식
`A-1 | PASS / FAIL / 판정 불가 | 근거` 식으로 기준마다 한 줄, 태스크마다 종합, 참고(UNVERIFIED 누락 여부 포함) 별도 줄.
