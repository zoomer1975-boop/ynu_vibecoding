# phase-03-task-02·06 묶음 독립 검증 결과
- 검증자: Paseo 탭 fb8d0135 (claude-sonnet-5-5, 새 세션) · 대상 커밋 a4b3525 · 2026-12-01
A(03-02) 1 PASS(안내 띠, Supabase API 호출 0건 — ego 네트워크로 따로 확인) · 2 PASS · 3 PASS(500 응답, 완료·삭제 실패, 네트워크 차단 모두 오류 문구가 보이고 상태 유지 — 직접 확인) · 4 PASS(키 값 없음. "service_role" 단어는 경고문에만 있음) → A 종합 PASS. unit 17/17, e2e 21/21
B(03-06) 1 PASS(할일·public.할일·"내 표"·"public"."내 표") · 2 PASS(E 문자열 여러 형태) · 3 PASS(select into, INTO TABLE, unlogged. temp는 제외) → B 종합 PASS. selftest 14/14, 전체 lint PASS
참고(판정 밖)
- 가짜 Supabase는 실제 supabase-js 요청 형태와 일치(select·order·apikey·return=representation). PATCH·DELETE 응답(200+배열 vs 실제 204)은 앱 동작에 영향 없음. RLS·키는 흉내 내지 않음. OAuth 복귀 후 세션 생성 과정은 미검증 → 03-04에서 사람이 확인
- 완료·삭제 실패와 네트워크 단절은 자동 e2e에 없음(이번엔 직접 확인함)
- RLS lint 남은 한계: with … select into를 놓침, "Abc"와 abc를 같은 이름으로 봄, 문자열 안 'into'를 오탐 → HARNESS 한계에 기록
