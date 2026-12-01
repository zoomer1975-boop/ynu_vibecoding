---
id: phase-05-task-03
status: pending
phase: "05"
depends_on: [phase-05-task-01]
acceptance_criteria:
  - "나쁜 예/좋은 예 짝이 5개 이상이고 그중 하나가 RLS 요청이다"
verification: [lint, e2e, task_validation]
---

# phase-05-task-03 프롬프트·AI 디버깅 가이드

- 관련 요구·결정: FR-032, FR-014
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6-1
- 범위: /prompting/: 나쁜 예/좋은 예 5쌍 이상(RLS 요청 예 포함), 오류·스크린샷 넘기기, 되돌리기, 한도 확인.
