---
id: phase-08-task-02
status: in_progress
phase: "08"
depends_on: [phase-08-task-01]
acceptance_criteria:
  - "day3/supabase-security: DB 개념(엑셀 비유), 공개 키·비밀 키, RLS 자물쇠 개념, 강사 위험 시연(유지), 보안 3가지(비밀 키 금지 → AI에게 RLS 요청 → 대시보드 경고 확인)만 남고 SQL 문장·정책 표·create policy 설명이 없다"
  - "day3/google-oauth: Supabase 준비는 가입·프로젝트 생성·주소/공개 키 복사뿐이고 schema.sql 전체 보기·SQL 실행 단계가 없다. Google Cloud·Supabase 설정 체크리스트와 대표 오류 4가지는 유지한다. STEP 프롬프트는 화면·동작 묘사다"
  - "day3/todo-db, day3/mole-ranking: 'AI에게 테이블을 만들어 달라고 요청 → 받은 SQL을 SQL Editor에 붙여 넣고 Run' 단계가 있고, schema.sql은 막혔을 때 예비안으로만 나온다. 기대 결과는 화면·대시보드 관찰로 쓴다"
  - "_partials/lock-check, capstone/build, capstone/presentation의 점검이 대시보드 경고 확인(Table Editor Unrestricted 없음, Security Advisor RLS 경고 없음)으로 바뀌고 pg_tables SQL이 없다"
  - "대시보드 표시 이름(Unrestricted, Security Advisor, Settings → API Keys 등)을 Supabase 공식 문서로 확인한 근거가 handoff에 있다"
  - "phase-08-task-01의 3일차·보안 관련 검사가 통과하고, docs-site e2e(로컬 빌드)가 통과한다"
verification: [lint, unit, e2e, task_validation]
---

# phase-08-task-02 3일차 Supabase를 AI에게 맡기고 보안 3가지만

- 관련 요구: FR-014(대체 기준), FR-015~017(가이드 절차), NFR-010
- 범위(08-01 결과로 보강): docs-site/day3/*.md(verification 포함), docs-site/_partials/lock-check.md, docs-site/capstone/build.md, docs-site/capstone/presentation.md
- 사전 조사: [supabase-facts](../../../harness_setup/evidence/phase-08-task-02/supabase-facts.md). Security Advisor를 1차 확인 수단으로 쓴다. Table Editor 'Unrestricted' 표시는 문서 미확인이라 보조로만 쓴다.
- 메모: 기능 수용 기준(로그인, 저장, A·B 분리)은 바뀌지 않는다. 캡처 이미지는 화면 결과이므로 유지한다. 시간표(목표와 시간 표)의 단계 시간 합은 배정 시간과 같게 맞춘다.
