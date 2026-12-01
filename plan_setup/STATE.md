# STATE

- 현재 단계: Loop 준비 완료(2026-12-01), 시작 확인 대기. 제품 구현은 아직 시작하지 않았다.
- 작업 폴더: `C:\dev\vibe\vibeCodingLecture` (git 저장소, 하네스 준비 때 init)
- 합의 참조: [PRD §6 자율운영 합의](../docs/PRD.md) — 폴더 안 자유 변경, 로컬 npm·브라우저 테스트 도구 설치, 로컬 커밋 허용, push·배포는 강사 확인 후, 모델 Opus 5.5, 한도 도달 시 대기 후 재개, 3회 시도 후 미완료 보고, 1차 완성 12/15
- 차단: phase-03-task-04 (강사 Supabase 프로젝트 ①, `.env.local`, Google OAuth, push 승인)
- 미결: OQ-004(Pro 한도, 리허설), OQ-104(Claude Design → 01-03), OQ-105(opencode → 07-03)
- 마지막 검증: 계획 파일 28개의 YAML 필수 키, id와 파일명 일치, 의존 대상 존재, 순환·역방향 phase 의존 0건 (2026-12-01)
- 하네스: [HARNESS](../harness_setup/HARNESS.md). e2e는 ego lite(사용자 지정). 게이트 자체 검사 통과, 제품 검사는 미활성
- Loop: [LOOP](../loop_setup/LOOP.md) 준비 완료. 실행 환경은 Paseo 탭(조정자 = 이 세션, 워커 Opus 5.5, 검증 Sonnet 5.5). 동시 작업 3개, 무거운 작업 1개
- 다음 행동: 사용자가 Loop 시작을 확인하면 phase-01-task-01·01-03을 시작한다
- 누적 시도·예산: 아직 사용 없음
