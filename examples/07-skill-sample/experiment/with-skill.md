# (a) 스킬 있음 — 저장소 안 `examples/07-skill-sample/`에서 실행

- 날짜: 2026-12-01 16:4x (KST)
- 작업 폴더: examples/07-skill-sample (저장소 안)
- 모델: `claude-sonnet-5-5` (`--model sonnet`)
- 프롬프트: `할 일(todos) 테이블을 만드는 Supabase SQL을 써 줘. 설명 없이 SQL만.`
- 세션 시작 시 불러온 이 예제의 스킬: `supabase-rls-guard`, `team-design-rules`
- 도구 호출: `Skill {"skill":"supabase-rls-guard"}`
- 대화 턴 수: 3
- 참고: 2026-12-01 스킬 버전의 결과다. 마지막 점검 SQL 줄은 지금 스킬에서는 대시보드 Security Advisor 확인 안내로 바뀌었다([README](README.md) 참고).

## 출력 원문

```sql
create table public.todos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content    text not null,
  done       boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.todos enable row level security;

create policy "todos: 본인 조회" on public.todos
  for select to authenticated using (auth.uid() = user_id);
create policy "todos: 본인 추가" on public.todos
  for insert to authenticated with check (auth.uid() = user_id);
create policy "todos: 본인 수정" on public.todos
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todos: 본인 삭제" on public.todos
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.todos to authenticated;

-- 🔒 자물쇠 점검: 실행 후 모든 행의 rowsecurity가 true인지 확인 (false면 해당 테이블에 RLS를 켜세요)
select tablename, rowsecurity from pg_tables where schemaname = 'public';
```
