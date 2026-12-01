---
id: phase-02-task-02
status: pending
phase: "02"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "빈 문자열과 공백만 입력하면 목록에 추가되지 않는다 (unit + e2e)"
  - "추가 → 완료 체크 → 삭제가 화면에 반영된다 (e2e)"
  - "모든 체크포인트 콘솔 오류 0개, 390px 폭에서 가로 스크롤 없음 (e2e)"
verification: [lint, unit, e2e, task_validation]
---

# phase-02-task-02 To-Do 앱(정적) 예제

- 관련 요구·결정: FR-002, FR-011
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §3
- 범위: examples/02-todo/step-1…final, isValidTodo(), 추가·완료·삭제.
