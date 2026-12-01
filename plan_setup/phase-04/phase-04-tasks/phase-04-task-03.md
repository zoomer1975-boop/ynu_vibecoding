---
id: phase-04-task-03
status: pending
phase: "04"
depends_on: [phase-03-task-01]
acceptance_criteria:
  - "docs/ 아래 IDEA·PRD·TRD·Plan 4개 문서가 있고 PRD 수용 기준에 '모든 테이블 자물쇠 잠금'이 있다"
  - "화면 3개 이하, 테이블 2개 이하 규칙을 지킨다"
  - "로컬 e2e(가로채기)로 메시지 작성·표시·본인 것 삭제가 통과한다"
verification: [lint, unit, e2e, task_validation]
---

# phase-04-task-03 종합 제작 완성본: 롤링페이퍼

- 관련 요구·결정: FR-019, NFR-008
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) database.md 종합 제작
- 범위: harness-loop-fullstack-kor로 IDEA·PRD·TRD·Plan을 실제로 작성한 뒤 app/ 구현(빌드 없는 구성), capstone.sql(messages, RLS).
- 사람 의존: 실 DB 검증은 강사 프로젝트 ② 준비 후(로컬 가로채기 e2e는 독립 진행 가능)
