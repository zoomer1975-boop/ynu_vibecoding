---
id: phase-03-task-03
status: pending
phase: "03"
depends_on: [phase-02-task-03, phase-03-task-01]
acceptance_criteria:
  - "비로그인 상태로 게임을 끝내면 '로그인하면 기록이 저장됩니다'가 보이고 insert 요청이 없다 (e2e)"
  - "로그인 상태(가로채기)로 끝내면 insert가 정확히 1회 일어난다 (e2e)"
  - "저장 실패 시 '기록 저장에 실패했어요'가 보이고 게임 화면이 유지된다 (e2e)"
verification: [lint, unit, e2e, task_validation]
---

# phase-03-task-03 두더지 랭킹 예제

- 관련 요구·결정: FR-002, FR-016
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §3·§4.2
- 범위: examples/05-mole-ranking/step-1…final, ended 진입 시 한 번만 저장, leaderboard 표시, 비로그인 안내.
