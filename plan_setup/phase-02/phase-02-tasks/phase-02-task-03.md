---
id: phase-02-task-03
status: pending
phase: "02"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "30초 뒤 게임이 멈추고 최종 점수가 보인다 (e2e, 시간 가속 허용)"
  - "ended 상태에서 클릭해도 점수가 오르지 않고, 다시 시작하면 점수·시간이 초기화된다 (e2e)"
  - "같은 칸이 연속으로 나오지 않는다 (unit)"
  - "캐릭터 이미지 파일과 생성 프롬프트가 저장소에 있고 상용 게임 이름·캐릭터가 프롬프트에 없다"
verification: [lint, unit, e2e, task_validation]
---

# phase-02-task-03 두더지 잡기 예제와 캐릭터 이미지

- 관련 요구·결정: FR-002, FR-012, NFR-004, TD-007
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §3
- 범위: examples/03-mole/step-1…final, 상태 ready→playing(30초)→ended, 응용 과제 2개. 캐릭터 이미지는 ego lite에서 ChatGPT 새 세션으로 생성하고 assets/generated/prompts.md에 프롬프트를 남긴다.
