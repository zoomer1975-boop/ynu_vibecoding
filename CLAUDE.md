# 바이브코딩 강의 산출물

- 문서: docs/IDEA.md → docs/PRD.md → docs/DESIGN.md → docs/TRD.md → docs/ARCHITECTURE/overview.md
- 계획·상태: plan_setup/PLAN.md, plan_setup/STATE.md (태스크 status가 완료 판정의 정본)
- 검증 하네스: harness_setup/HARNESS.md (lint → unit → e2e → task_validation)
- 모든 Supabase 테이블은 RLS 필수(NFR-008). 비밀 키는 저장소에 넣지 않는다. 접속값은 .env.local(검증 전용)
