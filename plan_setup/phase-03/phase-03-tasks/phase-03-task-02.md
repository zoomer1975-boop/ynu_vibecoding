---
id: phase-03-task-02
status: pending
phase: "03"
depends_on: [phase-02-task-02, phase-03-task-01]
acceptance_criteria:
  - "config.js가 자리표시 값이면 안내 띠가 보이고 Supabase 요청이 없다 (e2e)"
  - "로그아웃 상태에서는 목록 대신 로그인 버튼이 보인다 (e2e)"
  - "Supabase 요청 실패를 흉내 내면 오류 문구가 보인다 (e2e, 요청 가로채기)"
  - "service_role 문자열이나 비밀 키가 없다 (lint)"
verification: [lint, unit, e2e, task_validation]
---

# phase-03-task-02 To-Do DB 저장 + Google 로그인 예제

- 관련 요구·결정: FR-002, FR-015, FR-017
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §3·§4.1·§4.3
- 범위: examples/04-todo-db/step-1…final, config.js 자리표시와 안내 띠, signInWithOAuth(redirectTo=현재 주소), 자물쇠 점검 단계 메모.
