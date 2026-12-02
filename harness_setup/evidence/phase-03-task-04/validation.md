# phase-03-task-04 독립 검증 (2026-12-02)

기준 1 | PASS(자동 1~6, 7번 자동 부분) / 7번 rowsecurity SQL은 사람 확인(사용자 보고) | `node supabase/rls-check.mjs` 직접 실행: 1~6 PASS(A/B 격리, B의 update/delete 0행, 비로그인 todos select·scores insert 거부 42501, 빈 content 23514, scores 수정·삭제 거부, leaderboard 2행≤10), 7번 비로그인 쓰기 거부 2건 ok. 7번 SQL(public 전 테이블 rowsecurity=true)은 수동 항목이며 강사가 2026-12-02 "나머지는 모두 확인 완료"라고 알림(LOG "03-04 조건 해소"). 내가 확인한 것이 아님. 부작용: scores에 'rls-check' 행이 남음(삭제 정책 없음, 기존 안내대로).
기준 2 | PASS | `npm run e2e:db` 4/4 통과. 스펙 코드 확인: todo-db는 실제 Auth 토큰을 localStorage에 심고 04 final을 열어 추가→새로고침→완료 체크→새로고침→로그아웃(세션 삭제·목록 숨김 확인)→새 세션 재로그인 뒤 완료 상태 유지를 화면과 PostgREST(DB) 양쪽으로 확인. B 사용자로 A의 행이 화면·DB 조회 0건, B의 삭제 시도 0건, A 행 유지를 확인(RLS). mole-ranking은 로그인 시 scores POST 1번(201)·DB 행 +1·점수 일치·새로고침 뒤 화면 랭킹=DB leaderboard, 비로그인은 POST 0건·DB 행 수 불변. 약점(경미): 로그인은 Google이 아니라 이메일·비밀번호 세션을 심는 방식이라 OAuth 흐름 자체는 이 검사 밖(기준 3 영역). mole 스펙은 실행마다 e2e-db 행이 1개씩 남음(스펙 주석·LOG에 명시).
기준 3 | 판정 불가, 사람 확인(사용자 보고) | 저장소에 "Google 로그인 → 이름 표시 → 로그아웃" 캡처가 로컬·GitHub Pages 어느 쪽에도 없음(evidence의 todo-db-db-A-relogin.png 등은 테스트 사용자 세션 캡처이며 Google 로그인·Pages 캡처 아님). 강사가 LOG(2026-12-02)에서 Google 실로그인 확인을 마쳤다고 보고했을 뿐이다. PASS로 인정하지 않음.
기준 4 | 판정 불가, 사람 확인(사용자 보고) | 휴대폰 열림은 자동 확인 불가. 강사 보고(LOG 2026-12-02)만 있음.
추가 | PASS | (a) run-e2e.mjs·static-server.mjs: real 모드는 /__mode로 config.js 응답만 바꾸고 저장소 파일은 안 건드림. 로컬 e2e 99/99 실행 뒤 git status에 새 변경 없음. (b) 접속값은 argv 아닌 자식 환경변수로 전달, 출력·로그는 6자 이상 .env.local 값을 <redacted>로 치환, JWT는 <jwt> 치환, 값이 든 run-<spec> 실행 파일은 finally에서 삭제. 스펙도 값을 출력하지 않고 화면 이름을 e2e-A/B로 바꿔 심음. 실측: .env.local 값 12개(6자 이상)를 harness_setup/evidence(tmp 포함)·tests 전체에서 검색해 0건. (c) `npm run e2e` 99 pass · 0 fail · 0 skip, 회귀 없음.

종합: 자동 기준 PASS, 사람 확인 항목 있음
