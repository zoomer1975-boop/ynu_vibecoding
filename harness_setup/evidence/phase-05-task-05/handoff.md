너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: 8098f22.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. run-e2e가 "포트 사용 중"이면 E2E_PORT를 4198 등으로.

## 태스크
- id: phase-05-task-05 (4~5일차 페이지와 개념 자료; FR-018~023)
- 대상: docs-site/day4/**, docs-site/skills/**, docs-site/capstone/**, docs-site/public/captures/redesign-*.png, tests/unit/docs-site.test.mjs, tests/e2e/docs-site.ego.mjs

## 수용 기준 (원문)
1. 개발 언어마다 사용처·장단점·대표 서비스가 있고 후보 주제 하나로 언어를 고르는 예시가 있다
2. SDD·TDD 개념과 하네스 게이트(lint→unit→e2e) 연결 설명이 있다
3. 종합 제작 페이지에 자물쇠 점검 블록이 있다

## 관련 요구 (원문 발췌)
- FR-018 AI 디자인(Claude Design; TRD TD-010: claude.ai/design 2026-12-14 종료, 대화·Artifacts 경로, Export·Handoff·/design). Claude Design에 입력할 것과 Claude Code에 입력할 것이 구분되어야 함.
- FR-019 종합 제작 안내(후보·규칙·역할·발표, 자물쇠 필수), FR-020 스킬(실험 결과 단정 금지), FR-021 플러그인 흐름·한도 경고, FR-022 개념 + 시연, FR-023 언어 비교와 TRD 판단 예시.
- 대조 원천: examples/06-todo-redesign/README.md, examples/07-skill-sample/(SKILL.md, experiment/README.md), instructor/harness-demo-script.md, examples/capstone/ops/*, examples/capstone/quiz-ranking/docs/TRD.md.

## 실행 방법
- `npx vitepress build docs-site`, `npm run lint -- docs-site`, `node --test tests/unit/docs-site.test.mjs`(검사 코드가 기준을 실제로 보는지도)
- PowerShell `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site` 후 `node tests/e2e/run-e2e.mjs local docs-site`
- 정적 서버(예: 4199)로 9페이지를 ego로 1366·390px에서 열어 이미지·콘솔·가로 스크롤·복사 버튼 확인(끝나면 네 서버만 종료).
- 언어별 대표 서비스 중 2~3개를 웹 조회로 사실 확인(완화 표현이 적절한지).

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고(내용 정확성) 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
