# phase-08-task-04 독립 검증

- 실행: `npm run lint` → PASS (skills 2건 포함) / `npm run unit` → 227건 중 227 통과, 실패 0
- 제품 코드·테스트는 수정하지 않았고 커밋도 하지 않았다.

1 | PASS | `schema.sql`이 나오는 곳은 checklist 25·135행, danger-demo 124행뿐이고, 모두 "강사가 예비 프로젝트에 실행, 수강생은 실행하지 않음"이라고 쓴다. harness-demo-script·student-notice에는 `schema.sql` 언급이 없다. danger-demo.md에 ①~⑤(자물쇠 없는 테이블, 공개 키로 읽고 지우기, 자물쇠 잠금, 본인 것만 정책, 정리·대시보드 확인)와 "게임 랭킹 점수 조작 시연" 절이 있다. 순서가 docs-site/day3/supabase-security.md 시연 표 ①~⑤와 같다. 보안 3가지는 checklist 81~83행, student-notice 63~65행, danger-demo 9행 이하에 표준 순서(비밀 키 → RLS 요청 문구 → 대시보드 경고)로 있다.
2 | PASS | supabase-rls-guard SKILL.md가 보안 3가지를 같은 순서로 지시한다(비밀 키 요구·출력 금지, 테이블마다 RLS와 본인 것만 정책, 마지막에 Security Advisor 확인 안내). lint의 skills 검사 2건이 통과했다.
3 | FAIL | `examples/capstone/**/*.md`(app 제외)에서 `auth.uid()`가 `ops/topics.md` 8행과 34행(`user_id = auth.uid()`)에 2건 있다. 조정자가 정한 0건 기준에 어긋난다. `pg_tables`·`rowsecurity`·`create policy`·`signInWithOAuth`는 0건이다. 이 파일은 작업 트리에서 수정되지 않았다. 나머지 PRD·TRD·plan·README·ops(rules·presentation·schedule·team-roles)는 보안 3가지 표현과 맞고, 표준 문구가 같은 순서로 있다. 수정 제안: topics.md의 두 줄을 "본인 아이디로만 추가, 삭제는 본인 것만" 같은 말로 바꾼다.
4 | PASS | 04·05·06 README 모두 "이 폴더를 열면 보이는 것" 표와 "합류 방법"(강사 예비 프로젝트, 체크포인트 복사)이 중심이고, "코드는 읽지 않아도 됩니다"라고 쓴다. 04·05는 AI에게 요청하는 SQL을 붙여 넣기만 하고 보안 3가지 점검 절이 있다. 06은 합류 방법 절(154행)이 있다.

종합: FAIL
