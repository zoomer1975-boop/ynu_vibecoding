---
id: phase-01-task-01
status: pending
phase: "01"
depends_on: []
acceptance_criteria:
  - "`git status`가 동작하고 `.env.local`이 git 추적 대상이 아니다"
  - "`npm install` 후 eslint·html-validate 명령이 실행되고, ego lite e2e 실행기(`npm run e2e`)가 동작한다"
  - "`examples/_tokens.css`에 DESIGN 시안 A 색(#153974, #00AACA, #EAE3D2, #9D9D9C)과 Pretendard 지정이 있다"
verification: [lint, task_validation]
---

# phase-01-task-01 저장소 골격과 개발 도구

- 관련 요구·결정: FR-002, NFR-002, NFR-003, TD-011
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §1·§2·§3
- 범위: git init, 루트 package.json(eslint·html-validate·playwright·vitepress), .gitignore(.env.local, node_modules), .env.local.example, examples/_tokens.css(시안 A 토큰), tests/ 골격.
