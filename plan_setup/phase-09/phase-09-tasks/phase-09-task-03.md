---
id: phase-09-task-03
status: in_progress
phase: "09"
depends_on: [phase-09-task-02]
acceptance_criteria:
  - "docs/TRD.md에 1일차 시간·목표를 쓴 곳이 있으면 새 값과 맞는다"
  - "instructor/checklist.md에 '1일차 대화 끊기 시연이 5분 안에 된다', 'CLAUDE.md 규칙이 새 대화에서도 지켜진다' 리허설 항목이 있다. 1일차 진행에 필요하면 instructor 자료도 맞춘다"
  - "docs/UNVERIFIED.md에 'To-Do 1시간·프롬프트 1시간 리허설'과 위 시연 항목이 사람 확인으로 추가된다"
  - "전체 게이트: lint, unit, unit:slides, unit:slides:test, 기본·로컬 빌드, e2e local이 모두 통과한다"
verification: [lint, unit, e2e, task_validation]
---

# phase-09-task-03 정합성과 전체 게이트

- 관련 요구: PRD 추가 2(작업 3), FR-041, NFR-006
- 범위: docs/TRD.md, instructor/*, docs/UNVERIFIED.md
