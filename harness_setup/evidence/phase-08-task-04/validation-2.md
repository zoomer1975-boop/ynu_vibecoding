# phase-08-task-04 재검증 (validation-2)

실행: `npm run lint` PASS(skills 2건 포함), `npm run unit` 227건 모두 통과(beginner.test.mjs 포함).

기준 1 | PASS | schema.sql 언급은 checklist 25·135행, danger-demo 124행뿐이며 모두 "강사가 예비 프로젝트에 실행, 수강생은 실행하지 않음". harness-demo-script·student-notice에는 없음. danger-demo.md에 시연 ①~⑤와 "게임 랭킹 점수 조작 시연" 절이 있고 순서·제목이 day3/supabase-security.md 표(①~⑤)와 같음. 보안 3가지(비밀 키→모든 테이블 RLS+본인 것만→대시보드 경고)가 checklist 81-83, student-notice 63-65, danger-demo 11-13에 같은 순서로 있음.
기준 2 | PASS | supabase-rls-guard SKILL.md 1~3번이 비밀 키 금지, 모든 테이블 RLS+본인 것만, Security Advisor 확인 안내 순서. skills lint 통과.
기준 3 | PASS | examples/capstone 하위 md 전체에서 금지 식별자 11종(auth.uid(, create policy, pg_tables, rowsecurity, signInWithOAuth, security_invoker, using(, with check(, onAuthStateChange, enable row level security, service_role) 0건(대소문자 무시). 이전 FAIL이던 topics.md 해소. PRD·TRD·plan·ops의 보안 문구가 표준 3가지 표현과 일치. docs-site/capstone idea·prd·trd는 beginner unit 통과.
기준 4 | PASS | README 04·05·06 모두 "이 폴더를 열면 보이는 것" 표와 "합류 방법" 절이 있고 코드 설명 없음(04·05는 코드 블록 0개, 06의 블록은 AI 요청 프롬프트 예문).

종합: PASS
