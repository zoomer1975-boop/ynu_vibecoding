너는 독립 검증자다. 아래 2개 태스크의 수용 기준을 직접 실행·관찰해 태스크별·기준별로 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture
대상 커밋: a4b3525. ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. e2e(ego)는 지금 너만 실행한다. (다른 워커가 slides/ 등을 작업 중이다. 검증 대상이 아니다.)

## 태스크 A: phase-03-task-02 To-Do DB 저장 + Google 로그인 예제
대상: examples/04-todo-db/**, tests/unit/todo-db.test.mjs, tests/e2e/todo-db.ego.mjs, tests/support/static-server.mjs(가짜 Supabase 확장)
1. config.js가 자리표시 값이면 안내 띠가 보이고 Supabase 요청이 없다 (e2e)
2. 로그아웃 상태에서는 목록 대신 로그인 버튼이 보인다 (e2e)
3. Supabase 요청 실패를 흉내 내면 오류 문구가 보인다 (e2e, 요청 가로채기)
4. service_role 문자열이나 비밀 키가 없다 (lint)
관련 요구(원문 발췌):
- FR-002 체크포인트 규칙(각 체크포인트 독립 실행, 콘솔 오류 0, 프롬프트·기대 결과·막혔을 때 2개 이상)
- FR-015 Google 로그인/로그아웃과 이름 표시, 강사용 설정 체크리스트(Google Cloud Console, 리디렉트 URL, Supabase 설정)가 화면 단위로 있고 대표 오류 3개 이상 해결법
- FR-017 로그인한 사용자별 할 일 저장, 새로고침·재로그인 후 유지, A의 할 일이 B에게 안 보임(실제 DB 확인은 phase-03-task-04 범위 — 여기서는 판정하지 않음)
- FR-014 RLS 자물쇠: 실습 마지막 "자물쇠 점검" 단계
- 설계 docs/ARCHITECTURE/overview.md §3(config.js 계약)·§4.1·§4.3
확인: `npm run lint -- examples/04-todo-db tests/support`, `node --test tests/unit/todo-db.test.mjs`, `node tests/e2e/run-e2e.mjs local todo-db harness-smoke`. 가짜 Supabase가 실제 supabase-js 동작을 지나치게 단순화해 테스트가 의미 없이 통과하는지(예: 실제와 다른 경로·응답 형태)도 코드로 판단하라. 필요하면 정적 서버(4181)를 띄워 ego로 직접 열고 /__mode·/__requests로 확인(끝나면 네 서버만 종료). README가 FR-015·FR-002·자물쇠 점검을 갖췄는지 참고로.

## 태스크 B: phase-03-task-06 RLS 검사 사각지대 보완
대상: tests/lint/checks/rls-sql.mjs, tests/unit/harness-selftest.test.mjs (커밋 9e7811c에서 변경)
1. lint의 RLS 검사가 한글 등 유니코드 이름(create table 할일 …)과 따옴표 이름("내 표")을 검사해, 잠그지 않으면 실패하고 잠그면 통과한다
2. E 문자열(백슬래시 이스케이프) 뒤에 있는 RLS 없는 create table을 놓치지 않는다
3. select … into 로 만든 테이블도 바로 다음 문장에서 잠그지 않으면 실패한다
확인: supabase/ 아래 임시 SQL로 `npm run lint -- supabase` 종료 코드 확인(끝나면 반드시 삭제), `node --test tests/unit/harness-selftest.test.mjs`. 저장소 전체 `npm run lint`가 PASS인지도.

## 돌려줄 형식
`A-1 | PASS / FAIL / 판정 불가 | 근거` 식으로 기준마다 한 줄, 태스크마다 `A 종합: PASS/FAIL`, 참고 별도 줄.
