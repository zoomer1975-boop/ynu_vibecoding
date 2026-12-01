너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: 99f0502.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. 다른 워커가 e2e를 돌릴 수 있으니 run-e2e가 "포트 사용 중"이면 E2E_PORT를 4193 등으로.

## 태스크
- id: phase-04-task-04 (종합 제작 완성본: 퀴즈 게임 + 랭킹, FR-019, NFR-008)
- 대상: examples/capstone/quiz-ranking/**, supabase/capstone.sql(퀴즈 구획), tests/support/static-server.mjs(quiz_scores·quiz_leaderboard·/__seed 확장), tests/unit/quiz-ranking.test.mjs, tests/e2e/quiz-ranking.ego.mjs

## 수용 기준 (원문)
1. docs/ 아래 IDEA·PRD·TRD·Plan 4개 문서가 있다
2. 퀴즈를 끝내면 점수가 표시되고 비로그인이면 저장하지 않는다 (e2e)
3. 화면 3개 이하, 테이블 2개 이하

## 관련 요구 (원문 발췌)
- FR-019: 완성본 예시와 그 예시의 IDEA·PRD·TRD·Plan 문서(배포 동작은 강사 프로젝트 ② 준비 후 — 판정 안 함).
- NFR-008: 모든 테이블 RLS + 정책. examples/capstone/ops/topics.md 퀴즈 항목(누구나 읽기, 본인 user_id로만 추가, 수정·삭제 막기, 점수 조작은 RLS로 못 막는다는 한계 설명).
- 형식 기준: 이미 검증된 롤링페이퍼 완성본(examples/capstone/rolling-paper)과 같은 구성.

## 확인 방법
- `npm run lint`, `node --test tests/unit/quiz-ranking.test.mjs tests/unit/rolling-paper.test.mjs`, `node tests/e2e/run-e2e.mjs local quiz-ranking rolling-paper mole-ranking`
- capstone.sql 퀴즈 구획: create table 바로 다음 RLS, 정책 의미, 뷰 security_invoker, 점수 상한과 문제 수 일치. 롤링페이퍼 구획이 바뀌지 않았는지(git diff f900140 -- supabase/capstone.sql).
- 앱을 정적 서버로 직접 열어(ego, 390·1366px) 퀴즈를 끝까지 풀어 보고 화면 수·점수 표시·콘솔 오류 확인(끝나면 네 서버만 종료). 문제 내용이 비전공자에게 맞고 사실 오류가 없는지 참고로.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
