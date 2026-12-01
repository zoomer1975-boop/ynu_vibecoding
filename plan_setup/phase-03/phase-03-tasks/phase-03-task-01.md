---
id: phase-03-task-01
status: pending
phase: "03"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "schema.sql의 모든 create table 바로 다음에 enable row level security가 있다 (lint)"
  - "RLS 없는 create table을 넣은 임시 SQL로 lint 검사를 돌리면 실패한다 (검사 자체의 음성 확인)"
  - "rls-check.mjs가 database.md 확인 항목 7개를 모두 검사 항목으로 가진다"
verification: [lint, unit, task_validation]
---

# phase-03-task-01 SQL·RLS 계약과 자물쇠 검사

- 관련 요구·결정: FR-014, FR-016, FR-017, NFR-003, NFR-008
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6-1, database.md
- 범위: supabase/schema.sql(todos·scores·leaderboard), demo-unlocked.sql(만들기/잠그기/정리, 시연 전용 표시), rls-check.mjs(테스트 사용자 A/B), 저장소 SQL의 create table마다 enable row level security 검사.
