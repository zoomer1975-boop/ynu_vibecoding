---
id: phase-06-task-03
status: in_progress
phase: "06"
depends_on: [phase-06-task-01, phase-03-task-01]
acceptance_criteria:
  - "warning 장이 3장 이상이다"
  - "차시 순서·시간이 curriculum.yaml과 일치한다"
  - "빈 노트 0장"
  - "curriculum/curriculum.yaml의 3일차 차시 links.slides에 덱 이름과 장 범위가 채워지고 실제 pptx 장 번호와 일치한다 (unit) — FR-001 잔여(06-01에서 옮김)"
verification: [lint, unit, e2e, task_validation]
---

# phase-06-task-03 3일차 슬라이드 내용(RLS 경고 포함)

- 관련 요구·결정: FR-040, FR-014, NFR-008
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §5·§6-1
- 범위: content/day3.yaml: 보안 파트 시작·끝과 DB 실습 마무리에 warning 장, 위험 시연 흐름.
