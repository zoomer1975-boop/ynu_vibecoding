# 데이터 계약 (Supabase)

> [overview](overview.md) §4의 흐름을 위한 테이블·정책 계약. 실제 SQL 원본은 구현 단계에서 `supabase/schema.sql`·`supabase/capstone.sql`에 둔다.
> 수강생 가이드에는 이 SQL을 복사해서 붙여 넣는 형태로 싣는다(SQL 편집기 사용).

## 원칙: 모든 테이블에 자물쇠 (NFR-008)
- `create table` 바로 다음 줄에 `alter table … enable row level security;`를 둔다. 수강생이 복사할 때 함께 따라가게 하기 위해서다.
- RLS를 켜고 정책이 없으면 아무도 접근하지 못한다(기본 거부). 필요한 동작만 정책으로 연다.
- 점검 SQL(모든 실습 마지막 단계):
  ```sql
  select tablename, rowsecurity from pg_tables where schemaname = 'public';
  -- 모든 행이 true 여야 한다
  ```
- 위험 시연용 `supabase/demo-unlocked.sql`은 강사 시연 전용이다. 정리 단계에서 테이블을 지운다. lint 검사는 경로가 `supabase/demo-unlocked.sql`이고 첫 줄이 `-- DEMO-ONLY: RLS-UNLOCKED`일 때만 이 파일을 예외로 둔다. 다른 파일에 이 표시를 붙이면 lint가 실패한다.

## 3일차 실습 (`schema.sql`)

```sql
-- 할 일: 본인 것만 보고, 쓰고, 고치고, 지울 수 있다 (FR-017)
create table public.todos (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content     text not null check (length(trim(content)) between 1 and 200),
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.todos enable row level security;
create policy "todos: 본인 조회" on public.todos for select to authenticated using (auth.uid() = user_id);
create policy "todos: 본인 추가" on public.todos for insert to authenticated with check (auth.uid() = user_id);
create policy "todos: 본인 수정" on public.todos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todos: 본인 삭제" on public.todos for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.todos to authenticated;

-- 점수: 누구나 조회, 로그인한 본인만 추가, 수정·삭제 정책 없음 = 아무도 못 함 (FR-016)
create table public.scores (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  player_name  text not null check (length(player_name) between 1 and 40),
  score        integer not null check (score between 0 and 1000),
  created_at   timestamptz not null default now()
);
alter table public.scores enable row level security;
create policy "scores: 누구나 조회" on public.scores for select to anon, authenticated using (true);
create policy "scores: 본인 추가" on public.scores for insert to authenticated with check (auth.uid() = user_id);
grant select on public.scores to anon, authenticated;
grant insert on public.scores to authenticated;

-- 랭킹: 사용자별 최고 점수 상위 10명. 조회한 사람의 권한으로 실행(security_invoker)
create view public.leaderboard with (security_invoker = true) as
  select player_name, max(score) as best_score
  from public.scores
  group by user_id, player_name
  order by best_score desc
  limit 10;
grant select on public.leaderboard to anon, authenticated;
```

| 확인 항목 (`rls-check.mjs`, 테스트 사용자 A·B) | 기대 |
|---|---|
| A가 todo 추가 → B가 조회 | B에게 0행 |
| B가 A의 todo id로 update/delete | 영향 0행 |
| 비로그인으로 todos select / scores insert | 0행 / 거부 |
| 빈 content(`"   "`) insert | check 제약으로 거부 |
| A가 scores insert 후 update/delete 시도 | 영향 0행 |
| 비로그인으로 leaderboard select | 조회됨(최대 10행) |
| public 스키마 전체 테이블 | `rowsecurity = true` (강사 프로젝트에서 SQL로 확인) |

- `player_name`은 Google 프로필 이름(`user_metadata.full_name`)을 넣는다. 이름이 없으면 이메일 `@` 앞부분을 쓴다.
- 같은 이름의 다른 사용자는 `user_id`로 구분해서 묶는다.

## 종합 제작 완성본 (`capstone.sql`, 강사 프로젝트 ② `vibe-capstone`)

롤링페이퍼와 퀴즈 랭킹의 테이블은 각 예시의 TRD·Plan(플러그인 흐름으로 작성)에서 확정한다. 크기 제한은 테이블 2개 이하다(FR-019).

아래는 잠정 방향이다.
- **롤링페이퍼 `messages`** (확정 — 정본 `supabase/capstone.sql`, 04-03)
  - 열: `id`, `user_id`(기본 `auth.uid()`), `author_name`(1~20자), `content`(1~300자), `color`(yellow·pink·sky·mint, 기본 yellow), `created_at`
  - 정책: 로그인 사용자는 전체 조회 가능, 추가는 본인 `user_id`로만, 삭제는 본인 것만. update 정책 없음, anon grant 없음
- **퀴즈 `quiz_scores`**
  - 위 `scores`와 같은 형태 + `quiz_id`
  - 문제는 코드 안의 JSON으로 둔다(테이블 1개)
