---
id: phase-06-task-01
status: in_progress
phase: "06"
depends_on: [phase-01-task-02]
acceptance_criteria:
  - "샘플 content로 7개 레이아웃이 모두 생성되고 PowerPoint PNG 렌더링에서 글자 넘침이 없다(캡처 확인)"
  - "notes가 빈 장이 있으면 빌드가 실패한다 (unit)"
  - "본문 24pt·코드 18pt 미만이면 검사가 실패한다 (unit)"
  - "curriculum/curriculum.yaml의 모든 차시 links.slides에 덱 이름과 장 범위가 채워지고(정본 위치는 curriculum.yaml, 상단 주석도 맞춤) 실제 pptx 장 번호와 일치한다 (unit) — FR-001 잔여"
verification: [lint, unit, e2e, task_validation]
---

# phase-06-task-01 슬라이드 생성기와 검사

- 관련 요구·결정: FR-040, TD-006
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §5
- 범위: slides/build_slides.py, layouts.py(title·section·bullets·code·practice·image·warning), check_slides.py(장 수·빈 노트·글자 크기·YAML 일치), PowerPoint COM PNG 내보내기 스크립트. 슬라이드가 생기면 curriculum/curriculum.yaml의 links.slides(현재는 덱 이름 day1~day5)에 장 범위를 채운다(01-02 워커 보고 반영, 조정자 2026-12-01).
