---
id: phase-08-task-04
status: in_progress
phase: "08"
depends_on: [phase-08-task-01]
acceptance_criteria:
  - "instructor/harness-demo-script·checklist·student-notice에서 수강생이 schema.sql을 실행한다는 서술이 없고, 위험 시연 대본은 유지되며, 보안 3가지가 같은 순서로 있다"
  - "examples/07-skill-sample의 supabase-rls-guard 스킬이 보안 3가지(비밀 키 금지, 모든 테이블 RLS + 본인 것만, 대시보드 경고 확인 안내)를 지시하고 skills lint가 통과한다"
  - "examples/capstone/*/docs(PRD·TRD·plan)와 ops 문서의 보안 항목이 보안 3가지 표현과 같다"
  - "examples/04~06 README가 코드 설명 대신 '이 폴더를 열면 보이는 것'과 합류 방법 중심이다"
verification: [lint, unit, task_validation]
---

# phase-08-task-04 강사 자료·스킬 예제·종합 제작 예시 정렬

- 관련 요구: FR-041, FR-020, FR-019, NFR-010
- 범위(08-01 결과로 보강): docs-site/capstone/idea.md·prd.md·trd.md(NFR-009·010 검사 대상), instructor/, examples/07-skill-sample/, examples/capstone/, examples/0*/README.md
- 메모: 강사용 자료는 SQL을 담아도 된다(NFR-009 예외). 다만 수강생에게 읽히는 단계로 쓰지 않는다.
