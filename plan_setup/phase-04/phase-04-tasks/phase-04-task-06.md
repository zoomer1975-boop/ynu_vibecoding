---
id: phase-04-task-06
status: pending
phase: "04"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "대본대로 실행하면 unit 게이트 실패 → 수정 → lint·unit·e2e 통과가 재현된다"
  - "리허설 실행 시간이 15분 이하다(측정값 기록)"
  - "대체용 캡처가 instructor/에 있다"
verification: [lint, unit, e2e, task_validation]
---

# phase-04-task-06 하네스·Loop 시연 앱과 대본

- 관련 요구·결정: FR-022
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §7
- 범위: demo/harness-demo/: 플러그인으로 IDEA~Harness를 미리 만든 작은 앱 + 의도된 결함 1개. instructor/harness-demo-script.md(15분 대본, 한도 소진 경고 포함), 대체용 캡처.
