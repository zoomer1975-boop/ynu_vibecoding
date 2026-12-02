# STATE

- 현재 단계: **Loop 실행 중**(2026-12-01 시작, 사용자 확인)
- 작업 폴더: `C:\dev\vibe\vibeCodingLecture` (git 저장소, 하네스 준비 때 init)
- 합의 참조: [PRD §6 자율운영 합의](../docs/PRD.md) — 폴더 안 자유 변경, 로컬 npm·브라우저 테스트 도구 설치, 로컬 커밋 허용, push·배포는 강사 확인 후, 모델 Opus 5.5, 한도 도달 시 대기 후 재개, 3회 시도 후 미완료 보고, 1차 완성 12/15
- 차단: phase-03-task-04 (강사 Supabase 프로젝트 ①, `.env.local`, Google OAuth, push 승인)
- 미결: OQ-004(Pro 한도, 리허설), OQ-104(Claude Design → 01-03), OQ-105(opencode → 07-03)
- 마지막 검증: 계획 파일 28개의 YAML 필수 키, id와 파일명 일치, 의존 대상 존재, 순환·역방향 phase 의존 0건 (2026-12-01)
- 하네스: [HARNESS](../harness_setup/HARNESS.md). e2e는 ego lite(사용자 지정). 게이트 자체 검사 통과, 제품 검사는 미활성
- Loop: [LOOP](../loop_setup/LOOP.md) 준비 완료. 실행 환경은 Paseo 탭(조정자 = 이 세션, 워커 Opus 5.5, 검증 Sonnet 5.5). 동시 작업 3개, 무거운 작업 1개
- 진행 중: phase-08-task-05(워커 phase-08-task-05-worker, 시작 커밋 61d4711) — Loop 재개 2026-12-02(사용자 "루프재개")
- **요구 변경(2026-12-02, 사용자 결정): [PRD 추가 1](../docs/PRD.md)** — 초보자 눈높이 전환. phase-08 태스크 6개(pending)를 추가했다. 구현 시작은 사용자 승인 후다(계획만 작성). 변경 직전 게이트: lint PASS, unit 161, slides PASS, e2e local 99/99(DOCS_BASE 로컬 빌드), 기본 빌드 PASS
- 완료(34/38개, phase-08 추가 전 기준 30/32, 태스크 파일 status 기준): 01-01, 01-02, 01-03, 02-01, 02-02, 02-03, 03-01, 03-02, 03-03, 03-05, 03-06, 04-01, 04-02, 04-03, 04-04, 04-05, 04-06, 05-01, 05-02, 05-03, 05-04, 05-05, 06-01, 06-02, 06-03, 06-04, 06-05, 07-01, 07-02, 07-04, 08-01, 08-02, 08-03, 08-04
- 남은 것
  - phase-03-task-04 **blocked**(12/02 점검: .env.local·Pages 준비됨. 남은 것: ① schema.sql 적용, ② capstone.sql 적용, ①② Google 제공자 켜기, 테스트 사용자 A 이메일·비밀번호 확인):  강사 Supabase 프로젝트 ①(schema.sql 적용, 테스트 사용자 A·B, Google 제공자), `.env.local`, GitHub Pages 설정(Settings → Pages → GitHub Actions). 해소되면 `node supabase/rls-check.mjs`, `npm run e2e:db`(db 스펙 작성 포함), 사람 확인(Google 로그인·휴대폰)으로 판정한다
  - phase-08: 08-01 completed(독립 검증 PASS). 08-02·03·04 진행, 08-05·06 대기. 순서 08-02·03·04 병렬 → 08-05 → 08-06. 새 검사(beginner 31건·unit:slides)는 08-05까지 의도된 FAIL
  - phase-07-task-03 **pending(날짜 조건)**: 2026-12-15 무렵 opencode 설치법과 무료 모델 목록을 다시 확인한다
- 사람 확인 목록: [docs/UNVERIFIED.md](../docs/UNVERIFIED.md)(22항목), 강사 체크리스트 instructor/checklist.md
- 재개 방법: 이 세션이나 새 세션에서 "루프 재개"라고 하면 loop_setup/LOOP.md의 재개 절차를 따른다. 03-04는 .env.local이 생기면 시작하고, 07-03은 12/15 무렵 시작한다
- 사용량: 정확한 토큰·비용은 측정할 수 없다. 5시간 한도에 2번 걸렸고(12/01 18:40, 12/02 00:40에 해제), 둘 다 기다렸다가 재개했다
