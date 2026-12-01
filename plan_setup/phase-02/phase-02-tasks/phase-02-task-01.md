---
id: phase-02-task-01
status: pending
phase: "02"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "1,000회 추첨에서 중복 0건, 1~45 범위 밖 0건, 항상 6개, 오름차순 (unit)"
  - "모든 체크포인트를 로컬 서버로 열었을 때 콘솔 오류 0개이고 버튼을 누르면 숫자 6개가 보인다 (e2e)"
  - "style.css의 :root 토큰이 examples/_tokens.css와 같다 (lint)"
verification: [lint, unit, e2e, task_validation]
---

# phase-02-task-01 로또 추첨기 예제

- 관련 요구·결정: FR-002, FR-010, NFR-002
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §3
- 범위: examples/01-lotto/step-1…final, 순수 함수 drawLotto(), 프롬프트 예시·막혔을 때 메모(README.md).
