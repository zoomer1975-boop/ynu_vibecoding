너는 독립 검증자다. 아래 4개 태스크의 수용 기준을 직접 실행·관찰해 태스크별·기준별로 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: 460f027.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. 다른 워커(롤링페이퍼, 하네스 시연)가 e2e를 돌릴 수 있으니 run-e2e가 "포트 사용 중"이면 `E2E_PORT`를 4185 같은 다른 값으로 지정해라. 다른 워커 폴더(examples/capstone/rolling-paper, demo/, supabase/capstone.sql)는 대상이 아니다.

## 태스크 A: phase-03-task-03 두더지 랭킹 (FR-002, FR-016)
대상: examples/05-mole-ranking/**, tests/unit/mole-ranking.test.mjs, tests/e2e/mole-ranking.ego.mjs, tests/support/static-server.mjs(scores·leaderboard 확장)
1. 비로그인 상태로 게임을 끝내면 '로그인하면 기록이 저장됩니다'가 보이고 insert 요청이 없다 (e2e)
2. 로그인 상태(가로채기)로 끝내면 insert가 정확히 1회 일어난다 (e2e)
3. 저장 실패 시 '기록 저장에 실패했어요'가 보이고 게임 화면이 유지된다 (e2e)
요구: FR-016(로그인 사용자 점수 저장, 상위 10명 랭킹, 비로그인은 게임만·안내, 다른 사용자 기록 수정·삭제 불가 — 실제 DB는 03-04), FR-002 체크포인트 규칙, FR-014 자물쇠 점검 단계, docs/ARCHITECTURE/overview.md §4.2, database.md(leaderboard 계약).

## 태스크 B: phase-04-task-01 To-Do 리디자인 전/후 (FR-018)
대상: examples/06-todo-redesign/**, tests/e2e/todo-redesign.ego.mjs
1. after에서도 FR-017 동작(추가·완료·삭제, 비로그인 안내)이 e2e로 통과한다
2. 디자인 요청 프롬프트 예시가 3개 이상 있다
3. before/after 화면 캡처가 있다
요구: FR-018(Claude Design으로 리디자인하고 Claude Code로 적용), docs/TRD.md TD-010(Claude Design 경로·종료일), DESIGN 시안 A·대비 규칙. before가 04-todo-db/final과 같은지.

## 태스크 C: phase-05-task-02 환경 세팅·opencode·플러그인 가이드 (FR-031, FR-021)
대상: docs-site/setup/**, docs-site/opencode/**, docs-site/plugin/**, docs-site/.vitepress/config.mjs, harness_setup/evidence/phase-05-task-02/plugin-check.md
1. 설치 실패 대표 사례가 5개 이상 있다
2. 플러그인 가이드에 한도 소진 경고와 설치 실패 대처(재등록, 플러그인 없이 쓰기)가 있다
3. 이 PC의 Claude Code CLI에서 가이드 명령으로 플러그인 설치 후 idea-brainstorm이 호출된다(기록)
요구: FR-031, FR-021, docs/TRD.md TD-008(설치 명령·출처)·TD-009(opencode 데이터 경고). 기준 3은 plugin-check.md 기록을 읽고, 필요하면 `claude plugin list`로 상태만 재확인(재설치·추가 호출 금지).

## 태스크 D: phase-05-task-03 프롬프트·AI 디버깅 가이드 (FR-032, FR-014)
대상: docs-site/prompting/**
1. 나쁜 예/좋은 예 짝이 5개 이상이고 그중 하나가 RLS 요청이다
요구: FR-032(좋은 요청 쓰는 법, 오류·스크린샷 넘기기, 되돌리기, 한도 확인), FR-014(RLS 요청 예와 자물쇠 점검). 적힌 공식 출처 2~3개를 직접 열어 주장과 대조(웹 조회).

## 실행 방법
- `npm run lint`(전체), `npm run unit`(전체), `node --test tests/unit/mole-ranking.test.mjs`
- e2e: `node tests/e2e/run-e2e.mjs local mole-ranking todo-redesign todo-db harness-smoke`
- 가이드(C·D): PowerShell `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site` 후 `node tests/e2e/run-e2e.mjs local docs-site`. 그리고 정적 서버(예: `node tests/support/static-server.mjs 4186`)로 /setup/, /opencode/, /plugin/, /prompting/ 을 ego로 1366·390px에서 열어 렌더·코드 블록 복사 버튼·가로 스크롤·콘솔 오류·내부 링크를 확인(끝나면 네 서버만 종료).
- 각 태스크의 README·가이드 내용이 TRD·공식 문서와 어긋나지 않는지 참고로.

## 돌려줄 형식
`A-1 | PASS / FAIL / 판정 불가 | 근거` 식으로 기준마다 한 줄, 태스크마다 `X 종합: PASS/FAIL`, 참고 별도 줄.
