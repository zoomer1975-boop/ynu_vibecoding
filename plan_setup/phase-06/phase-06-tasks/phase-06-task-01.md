---
id: phase-06-task-01
status: in_progress
phase: "06"
depends_on: [phase-01-task-02]
acceptance_criteria:
  - "샘플 content로 7개 레이아웃이 모두 생성되고 PowerPoint PNG 렌더링에서 글자 넘침이 없다(캡처 확인)"
  - "notes가 빈 장이 있으면 빌드가 실패한다 (unit)"
  - "본문 24pt·코드 18pt 미만이면 검사가 실패한다 (unit)"
verification: [lint, unit, e2e, task_validation]
---

# phase-06-task-01 슬라이드 생성기와 검사

- 관련 요구·결정: FR-040, TD-006
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §5
- 범위: slides/build_slides.py, layouts.py(title·section·bullets·code·practice·image·warning), check_slides.py(장 수·빈 노트·글자 크기·YAML 일치), PowerPoint COM PNG 내보내기 스크립트. (장 범위 채우기는 day 덱이 생기는 06-02~04로 옮김 — 06-01 시점에는 day 덱이 없어 만족할 수 없는 기준이었음, 조정자 2026-12-01)
