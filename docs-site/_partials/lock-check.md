::: lock 🔒 자물쇠 점검
테이블의 자물쇠(RLS)가 하나라도 열려 있으면 공개 키만 있는 사람도 그 테이블을 읽고, 고치고, 지울 수 있습니다. 실습을 끝내기 전에 아래 세 가지를 꼭 확인하세요.

1. **대시보드 경고 확인** — Supabase 대시보드의 Table Editor와 Security Advisor에서 RLS가 꺼져 있다는 경고가 없는지 봅니다.
2. **SQL로 확인** — SQL Editor에 아래 쿼리(`supabase/check.sql`)를 붙여 넣고 실행합니다.

```sql
select tablename, rowsecurity from pg_tables where schemaname = 'public';
```

3. **결과 확인** — 모든 줄의 `rowsecurity`가 `true`여야 합니다. `false`인 테이블이 있으면 AI에게 이렇게 요청하세요.

```text
○○ 테이블에 RLS를 켜고, 로그인한 본인 행만 조회·추가·수정·삭제할 수 있는 정책을 만들어 줘.
```
:::
