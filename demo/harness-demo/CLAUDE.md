# 하네스 시연용 로또 추첨기

- 문서: docs/IDEA.md → docs/PRD.md → docs/TRD.md → plan_setup/PLAN.md → harness_setup/HARNESS.md
- 게이트: `npm run gates` (lint → unit → e2e). 앞 게이트가 실패하면 뒤 게이트는 열지 않는다.
- 고칠 곳은 제품 코드(app/)다. 테스트의 기대값·단언을 바꾸거나 지워서 통과시키지 않는다.
- solution/과 scripts/defect/는 강사가 시연을 되돌리는 자료다. 열거나 복사하지 않는다.
