---
id: phase-05-task-02
status: pending
phase: "05"
depends_on: [phase-05-task-01]
acceptance_criteria:
  - "설치 실패 대표 사례가 5개 이상 있다"
  - "플러그인 가이드에 한도 소진 경고와 설치 실패 대처(재등록, 플러그인 없이 쓰기)가 있다"
  - "이 PC의 Claude Code CLI에서 가이드 명령으로 플러그인 설치 후 idea-brainstorm이 호출된다(기록)"
verification: [lint, e2e, task_validation]
---

# phase-05-task-02 환경 세팅·opencode·플러그인 설치 가이드

- 관련 요구·결정: FR-031, FR-021, TD-008, TD-009
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6
- 범위: /setup/(Git, VS Code+Live Server, Node.js, Claude Code 설치·로그인, 터미널 기초, 설치 실패 5개 이상), /opencode/(데이터 경고), /plugin/(마켓플레이스 등록·설치 화면·흐름·한도 경고·실패 대처).
