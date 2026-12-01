# STATE

- 현재 단계: **Loop 실행 중**(2026-12-01 시작, 사용자 확인)
- 작업 폴더: `C:\dev\vibe\vibeCodingLecture` (git 저장소, 하네스 준비 때 init)
- 합의 참조: [PRD §6 자율운영 합의](../docs/PRD.md) — 폴더 안 자유 변경, 로컬 npm·브라우저 테스트 도구 설치, 로컬 커밋 허용, push·배포는 강사 확인 후, 모델 Opus 5.5, 한도 도달 시 대기 후 재개, 3회 시도 후 미완료 보고, 1차 완성 12/15
- 차단: phase-03-task-04 (강사 Supabase 프로젝트 ①, `.env.local`, Google OAuth, push 승인)
- 미결: OQ-004(Pro 한도, 리허설), OQ-104(Claude Design → 01-03), OQ-105(opencode → 07-03)
- 마지막 검증: 계획 파일 28개의 YAML 필수 키, id와 파일명 일치, 의존 대상 존재, 순환·역방향 phase 의존 0건 (2026-12-01)
- 하네스: [HARNESS](../harness_setup/HARNESS.md). e2e는 ego lite(사용자 지정). 게이트 자체 검사 통과, 제품 검사는 미활성
- Loop: [LOOP](../loop_setup/LOOP.md) 준비 완료. 실행 환경은 Paseo 탭(조정자 = 이 세션, 워커 Opus 5.5, 검증 Sonnet 5.5). 동시 작업 3개, 무거운 작업 1개
- 진행 중
  - phase-05-task-02·03: 구현 끝(809e4cb). 빌드·lint·unit 통과. 조정자 e2e(docs-site)와 묶음 검증은 ego가 비면 진행
  - phase-03-task-03: 워커 263cf1cd(ego e2e 직접 실행 허용)
  - phase-06-task-03: 워커 1d3dc6cb(PowerPoint 렌더는 다른 렌더와 겹치지 않게 대기·재시도)
  - phase-04-task-01: 구현 끝. lint PASS, e2e 10/10. 05-02·03과 묶어 검증할 예정(ego가 비면)
- 완료: phase-01 전체, phase-02 전체, phase-03-task-01, phase-03-task-02, phase-03-task-05, phase-03-task-06, phase-04-task-02, phase-05-task-01, phase-04-task-05, phase-06-task-01
- 대기열: phase-03-task-03(03-02가 정적 서버 가짜 Supabase를 확장한 뒤), phase-04-task-06, phase-04-task-03·04, phase-06-task-01 검증(PowerPoint)
- 원격: origin = https://github.com/zoomer1975-boop/ynu_vibecoding (main push 완료)
- 다음 행동: 워커 결과를 회수해 게이트를 다시 돌리고 검증 탭을 띄운다. 자리가 나면 02-02, 02-03, 03-01 순서로 배정한다
- 누적 시도·예산: 아직 사용 없음
