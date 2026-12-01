너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라.
(다른 워커가 examples/04-todo-db, tests/support/static-server.mjs, docs-site를 작업 중이다. 이 검증 대상이 아니다.)

## 태스크
- id: phase-03-task-05 (RLS 검사 강화)
- 대상: 커밋 4dc88b3 의 tests/lint/checks/rls-sql.mjs, tests/fixtures/rls-*.sql, tests/unit/harness-selftest.test.mjs, supabase/rls-check.mjs, tests/unit/supabase-sql.test.mjs, docs/ARCHITECTURE/database.md(예외 규칙 문장)

## 수용 기준 (원문)
1. lint의 RLS 검사가 create unlogged table과 create table … partition 같은 변형도 대상으로 잡고, enable row level security가 그 테이블의 create table 다음 SQL 문장이 아니면(사이에 다른 문장이 있으면) 실패한다. fixtures 음성 테스트로 확인한다
2. 시연 예외는 파일 이름이 supabase/demo-unlocked.sql이고 첫 줄 표시가 있을 때만 적용된다. 다른 파일에 표시만 붙이면 lint가 실패한다
3. rls-check.mjs의 거부 판정(항목 3·4·7)이 기대 오류 코드나 상태를 확인한다(예: RLS 거부 42501, check 제약 23514). 비로그인 insert에는 user_id를 넣어 not null 제약 때문에 거부되는 것과 구분한다. 가짜 fetch로 '잘못된 이유로 거부'하는 경우 FAIL을 내는지 unit으로 확인한다

## 배경
phase-03-task-01 검증자가 남긴 보완 권고(harness_setup/evidence/phase-03-task-01/validation.md)를 해소하는 태스크다. 그 권고 5건이 실제로 해소됐는지도 참고로 판단하라.

## 실행 방법
- `npm run lint` (저장소 전체 PASS여야 함), `node --test tests/unit/harness-selftest.test.mjs tests/unit/supabase-sql.test.mjs`
- 기준 1·2: 저장소 안 supabase/ 아래에 직접 임시 SQL을 만들어(사이에 grant 문, unlogged, partition of, 다른 파일명에 예외 표시 등) `npm run lint -- supabase` 종료 코드를 확인하고 반드시 지워라.
- 기준 3: rls-check.mjs 코드를 읽고, 저장소 밖 임시 스크립트에서 runChecks(env, { fetch })에 가짜 fetch를 넣어 42501/23514/23502/성공 응답별 결과를 직접 확인해도 된다. `node supabase/rls-check.mjs`는 .env.local이 없으니 종료 코드 3이 정상.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
