---
id: phase-03-task-06
status: in_progress
phase: "03"
depends_on: [phase-03-task-05]
acceptance_criteria:
  - 'lint의 RLS 검사가 한글 등 유니코드 이름(create table 할일 …)과 따옴표 이름("내 표")을 검사해, 잠그지 않으면 실패하고 잠그면 통과한다'
  - 'E 문자열(백슬래시 이스케이프) 뒤에 있는 RLS 없는 create table을 놓치지 않는다'
  - "select … into 로 만든 테이블도 바로 다음 문장에서 잠그지 않으면 실패한다"
verification: [lint, unit, task_validation]
---

# phase-03-task-06 RLS 검사 사각지대 보완 (03-05 검증 참고)

- 관련 요구·결정: FR-014, NFR-008
- 배경: phase-03-task-05 독립 검증은 PASS였다. 검증자가 판정 밖 참고로 한글 이름 누락·오탐, E 문자열 누락, select into 미검사를 재현했다. 수강생이 AI에게 한글 테이블 이름을 요청할 수 있어 NFR-008의 거짓 통과로 이어질 수 있다.
- 범위: tests/lint/checks/rls-sql.mjs, tests/unit/harness-selftest.test.mjs (조정자 구현, 공유 하네스 파일)
