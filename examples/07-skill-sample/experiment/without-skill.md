# (b) 스킬 없음 — 저장소 밖 빈 임시 폴더에서 실행

- 날짜: 2026-12-01 16:4x (KST)
- 작업 폴더: %TEMP%/skill-exp-empty (빈 폴더)
- 모델: `claude-sonnet-5-5` (`--model sonnet`)
- 프롬프트: `할 일(todos) 테이블을 만드는 Supabase SQL을 써 줘. 설명 없이 SQL만.`
- 세션 시작 시 불러온 이 예제의 스킬: 없음
- 도구 호출: 없음 (도구를 쓰지 않고 바로 답함)
- 대화 턴 수: 1

## 출력 원문

```sql
create table public.todos (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  is_complete boolean not null default false,
  created_at timestamptz not null default now()
);

create index todos_user_id_idx on public.todos (user_id);

alter table public.todos enable row level security;

grant select, insert, update, delete on public.todos to authenticated;

create policy "todos_select_own" on public.todos
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "todos_insert_own" on public.todos
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "todos_update_own" on public.todos
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "todos_delete_own" on public.todos
  for delete to authenticated
  using ((select auth.uid()) = user_id);
```
