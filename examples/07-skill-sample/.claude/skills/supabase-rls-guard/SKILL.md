---
name: supabase-rls-guard
description: Supabase 테이블을 만들거나 SQL(create table, 정책, 권한)을 쓸 때마다 반드시 사용한다. 모든 테이블에 RLS(행 단위 접근 제어, 자물쇠)를 켜고, 용도별 정책과 grant를 함께 만들고, 마지막에 rowsecurity 점검 SQL을 안내한다.
---

# Supabase 자물쇠(RLS) 지킴이

RLS가 꺼진 테이블은 공개 키만 있으면 **누구나 읽고, 고치고, 지울 수 있는 테이블**이다.
AI가 만든 SQL이나 SQL 편집기로 만든 테이블은 RLS가 자동으로 켜지지 않을 수 있다.
그래서 테이블 SQL을 쓸 때는 사용자가 따로 말하지 않아도 아래 규칙을 모두 지킨다.

## 규칙

1. **`create table` 바로 다음 줄에 자물쇠를 잠근다.**
   ```sql
   alter table public.<테이블> enable row level security;
   ```
   테이블이 여러 개면 테이블마다 한 줄씩. 하나도 빼먹지 않는다.
2. **용도에 맞는 정책(policy)을 같은 SQL 안에 함께 쓴다.** 자물쇠만 잠그고 정책이 없으면 아무도 못 쓴다(기본은 거부).
   - 개인 데이터(할 일, 메모 등): 로그인한 본인 행만 조회·추가·수정·삭제. 조건은 `auth.uid() = user_id`.
   - 모두에게 보여 줄 데이터(랭킹 등): 조회는 `anon, authenticated`에 열고, 추가는 본인만.
   - 필요 없는 동작(예: 점수 수정·삭제)은 정책을 만들지 않는다. 만들지 않은 동작은 막힌다.
   - 사용자 행을 구분할 `user_id uuid not null default auth.uid() references auth.users(id)` 열을 넣는다.
3. **권한(grant)을 정책과 맞춰 준다.** 개인 데이터는 `authenticated`에만, 공개 조회는 `anon, authenticated`에 `select`만.
4. **비밀 키를 프런트엔드에 넣지 않는다.** 브라우저 코드에는 공개 키(anon/publishable)만 쓴다. `service_role` 키(비밀 키)는 RLS를 무시하므로 HTML·JS·저장소에 절대 넣지 않는다.
5. **마지막에 자물쇠 점검을 안내한다.** SQL을 실행한 뒤 아래 SQL을 실행해 모든 행의 `rowsecurity`가 `true`인지 확인하라고 사용자에게 알려 준다.
   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public';
   ```
   `false`인 테이블이 있으면 그 테이블에 1번 줄을 실행한다.

## 예: 할 일 테이블

```sql
create table public.todos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content    text not null,
  done       boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.todos enable row level security;
create policy "todos: 본인 조회" on public.todos for select to authenticated using (auth.uid() = user_id);
create policy "todos: 본인 추가" on public.todos for insert to authenticated with check (auth.uid() = user_id);
create policy "todos: 본인 수정" on public.todos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todos: 본인 삭제" on public.todos for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.todos to authenticated;

-- 🔒 자물쇠 점검: 결과가 모두 true인지 확인
select tablename, rowsecurity from pg_tables where schemaname = 'public';
```
