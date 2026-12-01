---
id: phase-01-task-02
status: pending
phase: "01"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "일차별 배정 시간 합계가 각각 6시간이다(unit 검사)"
  - "모든 차시에 학습 목표가 1~3개 있고 연결 산출물(슬라이드 장 범위·가이드 경로·예제 폴더) 필드가 있다"
  - "생성된 curriculum.md에 PRD §2 표의 모든 차시가 같은 순서·시간으로 나온다"
  - "시작·종료 시각과 쉬는 시간이 문서에 없다"
verification: [lint, unit, e2e, task_validation]
---

# phase-01-task-02 커리큘럼 원본과 시간표 문서

- 관련 요구·결정: FR-001
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §1·§4.4
- 범위: curriculum/curriculum.yaml(5일×차시: 배정 시간, 학습 목표 1~3개, 연결 산출물 경로) 작성과 curriculum.md 생성 스크립트.
