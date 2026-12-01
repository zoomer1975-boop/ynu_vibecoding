---
id: phase-01-task-01
status: pending
phase: "01"
depends_on: []
acceptance_criteria:
  - "한 번 뽑으면 숫자가 정확히 6개다"
  - "1,000번 뽑아도 모든 숫자가 1~45 정수다"
  - "1,000번 뽑아도 한 번의 추첨 안에 같은 숫자가 두 번 나오지 않는다"
  - "숫자는 작은 수부터 큰 수 순서다"
verification: [lint, unit, e2e, task_validation]
---

# phase-01-task-01 번호 6개 뽑기

- 요구: FR-001 · 결정: TD-002
- 범위: `app/script.js`의 `drawLotto()`
- 검사: `tests/unit/lotto.test.mjs`
