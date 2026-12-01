---
id: phase-07-task-02
status: in_progress
phase: "07"
depends_on: [phase-05-task-04, phase-05-task-05, phase-06-task-02, phase-06-task-03, phase-06-task-04, phase-06-task-05, phase-07-task-01]
acceptance_criteria:
  - "curriculum.yaml·슬라이드·가이드 사이드바의 차시 순서·시간이 모두 일치한다"
  - "lint·unit·e2e 전체가 통과하고 사람 확인 항목(OAuth 실로그인, 휴대폰, 리허설 시간, Pro 한도)이 미검증 목록으로 정리된다"
verification: [lint, unit, e2e, task_validation]
---

# phase-07-task-02 전 산출물 일치 점검

- 관련 요구·결정: FR-001, FR-030, FR-040, NFR-001
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §8
- 범위: curriculum↔슬라이드↔가이드 목차 일치, 모든 게이트 재실행, 미검증 항목 목록 정리.
