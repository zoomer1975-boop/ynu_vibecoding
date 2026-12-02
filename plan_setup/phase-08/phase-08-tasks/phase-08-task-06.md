---
id: phase-08-task-06
status: completed
phase: "08"
depends_on: [phase-08-task-04, phase-08-task-05]
acceptance_criteria:
  - "전체 게이트: lint PASS, unit 전부 통과(새 검사 포함), unit:slides PASS, e2e local 전부 통과(DOCS_BASE 로컬 빌드), 기본 base 빌드 성공. e2e:db는 03-04 해소 전이면 미실행으로 기록한다(통과로 세지 않음)"
  - "가이드·슬라이드·커리큘럼·강사 자료·PRD 추가 1 사이에 보안 3가지 표현과 Supabase 수강생 범위가 일치한다"
  - "docs/UNVERIFIED.md에 대시보드 표시 이름 실기 확인, 2일차 새 구성 시간 리허설, AI가 만든 SQL에 RLS가 들어가는지 실제 확인 항목이 추가된다"
verification: [lint, unit, e2e, task_validation]
---

# phase-08-task-06 일치 점검과 전체 게이트

- 관련 요구: PRD 추가 1 전체, FR-001, FR-030, FR-040
- 범위: tests/unit/consistency.test.mjs(필요 시), docs/UNVERIFIED.md, plan_setup 상태
