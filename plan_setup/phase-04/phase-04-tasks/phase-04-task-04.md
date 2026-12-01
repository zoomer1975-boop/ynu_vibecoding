---
id: phase-04-task-04
status: pending
phase: "04"
depends_on: [phase-03-task-01]
acceptance_criteria:
  - "docs/ 아래 IDEA·PRD·TRD·Plan 4개 문서가 있다"
  - "퀴즈를 끝내면 점수가 표시되고 비로그인이면 저장하지 않는다 (e2e)"
  - "화면 3개 이하, 테이블 2개 이하"
verification: [lint, unit, e2e, task_validation]
---

# phase-04-task-04 종합 제작 완성본: 퀴즈 게임 + 랭킹

- 관련 요구·결정: FR-019, NFR-008
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) database.md 종합 제작
- 범위: 롤링페이퍼와 같은 방식. quiz_scores(RLS), 문제는 코드 안 JSON.
- 사람 의존: 실 DB 검증은 강사 프로젝트 ② 준비 후(로컬 가로채기 e2e는 독립 진행 가능)
