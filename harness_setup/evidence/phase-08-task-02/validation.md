# phase-08-task-02 독립 검증 (2026-12-02)

제품 코드·수용 기준·테스트는 수정하지 않았고 커밋도 하지 않았다.

실행 결과
- lint: PASS
- unit(`beginner.test.mjs` + `docs-site.test.mjs`): 87건 중 87건 통과, 실패 0
- e2e(로컬 vitepress 빌드 후 `local docs-site`): pass 27 · fail 0 · skip 0

기준 1 | PASS | `day3/supabase-security`는 엑셀 비유 표, 공개 키·비밀 키 표, RLS 자물쇠 한 줄 설명, 위험 시연 표(보게 될 것·뜻), 7절 보안 3가지(비밀 키 → AI에게 RLS 요청 → 대시보드 경고)로 구성된다. SQL 문장, 정책 표, create policy 설명은 grep 0건이다. 강사용 접힘에는 `instructor/danger-demo.md` 링크만 있다.
기준 2 | PASS | `day3/google-oauth`의 Supabase 준비 1은 가입, New project, Connect/Settings → API Keys에서 주소·공개 키 복사 3단계뿐이다. `schema.sql`, SQL 실행, `<<<`는 0건이다. Google·Supabase 체크리스트(화면 1~6)와 대표 오류 ①~④가 남아 있다. STEP 1·2 프롬프트는 화면·동작 묘사다. 시간 표는 15+25+20+30=90분으로 배정 시간과 같다. 막혔나요 상자는 5개다.
기준 3 | PASS | `todo-db`와 `mole-ranking`의 STEP 0이 "AI에게 테이블 요청 → SQL Editor에 붙여 넣고 Run" 필수 단계다. `schema.sql`은 막혔나요 상자 안 "예비안"으로 한 곳씩만 나온다. 기대 결과는 Table Editor·Security Advisor 관찰이다. 시간 표는 todo-db 15+25+25+10+15=90분, mole-ranking 10+15+15+10+15+10=75분으로 배정 시간과 같다. 막혔나요 상자는 각각 6개와 5개다.
기준 4 | PASS | `_partials/lock-check`, `capstone/build`, `capstone/presentation`의 점검이 Security Advisor 경고 확인으로 바뀌었다. Table Editor의 Unrestricted 표시는 보조 확인이다. `pg_tables`·`rowsecurity`·create policy는 대상 전체에서 grep 0건이다. `capstone/build`는 `capstone.sql`을 예비안으로만 언급한다.
기준 5 | PASS | handoff에 "공식 문서 근거" 절이 있다. Security Advisor 경로와 "Table publicly accessible"(규칙 `0013_rls_disabled_in_public`), Connect와 Settings → API Keys, Publishable·Secret key 이름이 공식 문서 URL과 함께 적혀 있다. 문서로 확인되지 않은 것(Table Editor의 "Unrestricted" 표시, Security Advisor 화면의 실제 경고 제목)은 UNVERIFIED로 분리했고 사람 확인 항목 U-1~U-6이 있다. 가이드는 Unrestricted를 "예:" 보조로만 쓴다. 다만 표준 문구 3번(`supabase-security`, `lock-check`, `build`, `presentation`)에는 "Table Editor의 Unrestricted 표시"가 그대로 들어 있다. 표준 문구라서 허용하되 사람 확인(U-1)이 필요하다.
기준 6 | PASS | lint PASS, unit 87/87, e2e 27/0/0이다. beginner 검사(코드 비노출, 보안 3가지 순서)도 통과했다.

사람 눈 판정
- `day3/mole-ranking`의 `js` 블록은 0개다. 강사용 접힘은 `instructor/danger-demo.md`의 "게임 랭킹 점수 조작 시연" 절을 가리키는 한 줄뿐이다.
- 막혔나요 상자 수는 모두 2개 이상이다(google-oauth 5, todo-db 6, mole-ranking 5, build 4, presentation 2).

비고(판정 영향 없음)
- U-1~U-6은 실제 대시보드에서 사람이 확인해야 한다. 특히 U-4(AI가 만든 SQL과 체크포인트 코드의 테이블·열 이름 일치)는 실제 Claude Code 실행이 필요하다.

종합: PASS
