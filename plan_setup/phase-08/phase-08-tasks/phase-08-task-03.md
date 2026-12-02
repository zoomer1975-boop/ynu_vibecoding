---
id: phase-08-task-03
status: completed
phase: "08"
depends_on: [phase-08-task-01]
acceptance_criteria:
  - "day2/html-css-js가 코드 읽기 없이 2시간 구성이다: HTML(뼈대)·CSS(옷)·JS(동작) 비유, F12로 '웹페이지는 파일'임을 보기, AI에게 글자·색·버튼 동작을 바꿔 달라고 요청하고 결과를 확인하는 실습 3개 이상, 바꾸다 망가졌을 때 되돌리기"
  - "day1/web-basics·lotto·todo, day2/mole, day4/ai-design, skills/index에서 <<< 코드 포함이 빠지고 프롬프트가 금지 함수 이름 없이 화면·동작 묘사다"
  - "phase-08-task-01의 NFR-009 검사가 위 페이지에서 통과하고, docs-site e2e(로컬 빌드)가 통과한다"
verification: [lint, unit, e2e, task_validation]
---

# phase-08-task-03 2일차 코드 설명 차시 재구성과 프롬프트 쉬운 말

- 관련 요구: NFR-009, FR-001(2일차 1차시 목표), FR-002
- 범위(08-01 결과로 보강): docs-site/setup/index.md, docs-site/prompting/index.md, docs-site/day4/harness-concepts.md, docs-site/day1/*.md, docs-site/day2/html-css-js.md, docs-site/day2/mole.md, docs-site/day4/ai-design.md, docs-site/skills/index.md
- 메모: 스킬 파일(SKILL.md)은 마크다운 지시서라 코드가 아니다. 스킬 페이지에서는 보여 줘도 되는지 검사 예외로 둘지 08-01과 맞춘다.
