---
id: phase-03-task-05
status: in_progress
phase: "03"
depends_on: [phase-03-task-01]
acceptance_criteria:
  - "lint의 RLS 검사가 create unlogged table과 create table … partition 같은 변형도 대상으로 잡고, enable row level security가 그 테이블의 create table 다음 SQL 문장이 아니면(사이에 다른 문장이 있으면) 실패한다. fixtures 음성 테스트로 확인한다"
  - "시연 예외는 파일 이름이 supabase/demo-unlocked.sql이고 첫 줄 표시가 있을 때만 적용된다. 다른 파일에 표시만 붙이면 lint가 실패한다"
  - "rls-check.mjs의 거부 판정(항목 3·4·7)이 기대 오류 코드나 상태를 확인한다(예: RLS 거부 42501, check 제약 23514). 비로그인 insert에는 user_id를 넣어 not null 제약 때문에 거부되는 것과 구분한다. 가짜 fetch로 '잘못된 이유로 거부'하는 경우 FAIL을 내는지 unit으로 확인한다"
verification: [lint, unit, task_validation]
---

# phase-03-task-05 RLS 검사 강화 (03-01 검증 보완 사항)

- 관련 요구·결정: FR-014, NFR-008, TD-002
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6-1·§8, [database.md](../../../docs/ARCHITECTURE/database.md)
- 배경: phase-03-task-01 독립 검증은 PASS였지만 검증자가 참고 1~5를 남겼다. lint 위치 검사가 없고, unlogged 테이블이 누락되고, 예외 범위가 넓고, rls-check가 잘못된 이유의 거부도 통과시킬 수 있다. 03-04에서 실제 DB를 판정하기 전에 고친다.
- 범위: tests/lint/checks/rls-sql.mjs(조정자 공유 파일, 이 태스크 워커에게 수정 허용), tests/unit/harness-selftest.test.mjs, tests/fixtures/*.sql, supabase/rls-check.mjs, tests/unit/supabase-sql.test.mjs, docs/ARCHITECTURE/database.md(예외 규칙 문장)
