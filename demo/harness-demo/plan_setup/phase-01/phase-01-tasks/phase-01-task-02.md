---
id: phase-01-task-02
status: pending
phase: "01"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "페이지·스타일·스크립트가 http로 열린다(응답 200)"
  - "첫 화면에 안내 문구와 [번호 뽑기] 버튼이 보인다"
  - "버튼을 50번 눌러도 매번 공 6개가 겹치지 않고 작은 수부터 보인다"
verification: [lint, unit, e2e, task_validation]
---

# phase-01-task-02 화면 연결

- 요구: FR-002 · 결정: TD-001, TD-003
- 범위: `app/index.html`, `app/style.css`, `app/script.js`의 `DOMContentLoaded` 부분
- 검사: `tests/e2e/lotto.e2e.test.mjs`
