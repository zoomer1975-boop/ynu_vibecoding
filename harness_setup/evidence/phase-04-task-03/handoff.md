너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: f900140.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. 다른 검증 탭이 e2e를 돌릴 수 있으니 run-e2e가 "포트 사용 중"이면 `E2E_PORT`를 4187 등으로 바꿔라.

## 태스크
- id: phase-04-task-03 (종합 제작 완성본: 롤링페이퍼, FR-019, NFR-008)
- 대상: examples/capstone/rolling-paper/**(docs/IDEA·PRD·TRD·plan, app/, README), supabase/capstone.sql(롤링페이퍼 구획), tests/unit/rolling-paper.test.mjs, tests/e2e/rolling-paper.ego.mjs, tests/support/static-server.mjs(messages·/__seed 확장)

## 수용 기준 (원문)
1. docs/ 아래 IDEA·PRD·TRD·Plan 4개 문서가 있고 PRD 수용 기준에 '모든 테이블 자물쇠 잠금'이 있다
2. 화면 3개 이하, 테이블 2개 이하 규칙을 지킨다
3. 로컬 e2e(가로채기)로 메시지 작성·표시·본인 것 삭제가 통과한다

## 관련 요구 (원문 발췌)
- FR-019: 완성본 예시와 그 예시의 IDEA·PRD·TRD·Plan 문서. 완성본 예시가 배포 URL에서 동작(실제 배포는 강사 프로젝트 ② 준비 후 — 여기서는 판정 안 함).
- NFR-008: 모든 테이블 RLS + 정책. examples/capstone/ops/topics.md 롤링페이퍼 항목(본인 user_id로만 추가, 본인 것만 삭제, update 없음)과 docs/ARCHITECTURE/database.md 종합 제작 절.
- 문서는 harness-loop-fullstack-kor 플러그인 흐름으로 수강생이 만들 수 있는 예시여야 한다(짧고, 팀 결정 표시).

## 확인 방법
- `npm run lint`(전체), `node --test tests/unit/rolling-paper.test.mjs`, `node tests/e2e/run-e2e.mjs local rolling-paper`
- 가짜 서버가 앱의 실제 supabase-js 요청을 받는지(브라우저 주입 가짜 테이블이 없는지) 코드로 확인.
- capstone.sql을 읽어 create table 바로 다음 RLS, 정책 의미가 topics·PRD와 맞는지.
- 앱을 정적 서버로 직접 열어(ego, 390·1366px) 화면 수를 세고 콘솔 오류를 확인(끝나면 네 서버만 종료).

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
