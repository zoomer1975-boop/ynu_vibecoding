---
id: phase-04-task-02
status: pending
phase: "04"
depends_on: [phase-01-task-01]
acceptance_criteria:
  - "두 SKILL.md 모두 1행부터 YAML 머리말(name, description)이 있다 (lint)"
  - "Claude Code CLI에서 스킬이 호출되고, 스킬 유무에 따라 결과가 달라지는 것을 캡처로 남긴다(예: rls-guard가 있을 때 생성 SQL에 enable row level security 포함)"
verification: [lint, task_validation]
---

# phase-04-task-02 스킬 예시 2종

- 관련 요구·결정: FR-020, NFR-008
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6-1·§7
- 범위: examples/07-skill-sample/.claude/skills/team-design-rules/SKILL.md, supabase-rls-guard/SKILL.md(테이블 생성 시 RLS·정책 생성과 rowsecurity 확인 규칙).
