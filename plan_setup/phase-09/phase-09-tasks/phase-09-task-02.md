---
id: phase-09-task-02
status: completed
phase: "09"
depends_on: [phase-09-task-01]
acceptance_criteria:
  - "day1 슬라이드 오리엔테이션 범위에 LLM 작동 원리 장과 역사 연표 장이 있다(2~3장. 사용자 추가 지시 「시간에 구애받지 말고」에 따라 조정자가 1~2장에서 넓힘)"
  - "프롬프트·AI 디버깅 범위에 원칙 1장, To-Do 4단계 1장, 증상 1장, 세 규칙 1장이 추가됐고, 가이드와 같은 문구를 쓴다"
  - "curriculum.yaml의 day1 links.slides 범위가 새 덱과 일치하고 curriculum.md를 다시 생성했다. unit:slides·unit:slides:test·consistency가 통과한다"
  - "모든 장에 발표자 노트가 있고, 코드 장 규칙(NFR-009)을 지킨다. 바뀐 장의 렌더 캡처가 증거로 있다"
verification: [lint, unit, task_validation]
---

# phase-09-task-02 day1 슬라이드

- 관련 요구: PRD 추가 2, FR-040, FR-001
- 범위: slides/content/day1.yaml, slides/out/day1.pptx, curriculum/curriculum.yaml(day1 slides 범위)+md
