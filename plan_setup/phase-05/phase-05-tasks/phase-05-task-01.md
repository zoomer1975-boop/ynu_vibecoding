---
id: phase-05-task-01
status: pending
phase: "05"
depends_on: [phase-01-task-02]
acceptance_criteria:
  - "빌드가 성공한다"
  - "1366px·390px 폭에서 가로 스크롤이 없다 (e2e)"
  - "모든 코드 블록에 복사 버튼이 있다 (e2e)"
  - "사이드바 순서가 curriculum.yaml과 같다 (unit)"
verification: [lint, unit, e2e, task_validation]
---

# phase-05-task-01 VitePress 골격과 시안 A 테마

- 관련 요구·결정: FR-030, TD-005
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6
- 범위: docs-site/ VitePress, 사이드바를 curriculum.yaml에서 생성, 시안 A 테마(상단 YU Blue, Pretendard), base 경로, GitHub Actions 배포 설정(push는 강사 승인 후).
- 사람 의존: GitHub Pages 실제 배포는 강사 push 승인 후(빌드·로컬 검증은 독립 진행)
