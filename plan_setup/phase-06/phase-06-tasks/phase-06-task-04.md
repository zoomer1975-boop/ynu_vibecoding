---
id: phase-06-task-04
status: in_progress
phase: "06"
depends_on: [phase-06-task-01, phase-04-task-05, phase-04-task-06]
acceptance_criteria:
  - "4일차에 한도 소진 경고 장과 자물쇠 warning 장이 있다"
  - "차시 순서·시간이 curriculum.yaml과 일치한다"
  - "빈 노트 0장"
  - "curriculum/curriculum.yaml의 4~5일차 차시 links.slides에 덱 이름과 장 범위가 채워지고 실제 pptx 장 번호와 일치한다 (unit) — FR-001 잔여(06-01에서 옮김)"
verification: [lint, unit, e2e, task_validation]
---

# phase-06-task-04 4~5일차 슬라이드 내용

- 관련 요구·결정: FR-040, FR-020, FR-021, FR-022, FR-023
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §5
- 범위: content/day4.yaml·day5.yaml: 스킬·하네스·SDD/TDD, 플러그인, 한도 경고, 종합 제작 기획(자물쇠 warning 1장), 개발 언어·TRD, 발표.
