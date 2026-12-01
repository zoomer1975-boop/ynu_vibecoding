-- 3일차 실습 SQL: 할 일(todos)·점수(scores)·랭킹(leaderboard)
-- 사용법: Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여 넣고 [Run]
-- 처음 한 번만 실행한다. 다시 실행하면 "already exists" 오류가 나는데, 이미 만들어졌다는 뜻이니 걱정하지 않아도 된다.
--
-- 🔒 가장 중요한 규칙: create table 바로 다음 줄 = 자물쇠 잠그기(enable row level security)
--    자물쇠(RLS)가 열린 테이블은 공개 키만 있으면 누구나 읽고, 고치고, 지울 수 있다.
--    자물쇠를 잠그면 기본은 "아무도 접근 못 함"이고, 아래 정책(policy)으로 필요한 문만 연다.


-- ─────────────────────────────────────────────
-- 1) 할 일: 본인 것만 보고, 쓰고, 고치고, 지울 수 있다 (FR-017)
-- ─────────────────────────────────────────────
-- user_id는 비워 두면 로그인한 사람의 id(auth.uid())가 자동으로 들어간다.
-- content는 공백만 있거나 200자를 넘으면 저장되지 않는다(check 제약).
create table public.todos (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content     text not null check (length(trim(content)) between 1 and 200),
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);
-- 🔒 자물쇠 잠그기: create table 바로 다음 줄. 이 줄을 빼먹으면 누구나 남의 할 일을 볼 수 있다.
alter table public.todos enable row level security;
-- 정책: 로그인한 사람(authenticated)이 "내 행(auth.uid() = user_id)"일 때만 조회·추가·수정·삭제
create policy "todos: 본인 조회" on public.todos for select to authenticated using (auth.uid() = user_id);
create policy "todos: 본인 추가" on public.todos for insert to authenticated with check (auth.uid() = user_id);
create policy "todos: 본인 수정" on public.todos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todos: 본인 삭제" on public.todos for delete to authenticated using (auth.uid() = user_id);
-- 권한: 로그인한 사람에게만 테이블 사용을 허락한다(비로그인 anon에게는 주지 않는다)
grant select, insert, update, delete on public.todos to authenticated;


-- ─────────────────────────────────────────────
-- 2) 점수: 누구나 조회, 로그인한 본인만 추가 (FR-016)
-- ─────────────────────────────────────────────
-- 수정·삭제 정책은 일부러 만들지 않았다 → 아무도(본인도) 점수를 고치거나 지울 수 없다.
create table public.scores (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  player_name  text not null check (length(player_name) between 1 and 40),
  score        integer not null check (score between 0 and 1000),
  created_at   timestamptz not null default now()
);
-- 🔒 자물쇠 잠그기: create table 바로 다음 줄.
alter table public.scores enable row level security;
create policy "scores: 누구나 조회" on public.scores for select to anon, authenticated using (true);
create policy "scores: 본인 추가" on public.scores for insert to authenticated with check (auth.uid() = user_id);
grant select on public.scores to anon, authenticated;
grant insert on public.scores to authenticated;


-- ─────────────────────────────────────────────
-- 3) 랭킹: 사용자별 최고 점수 상위 10명
-- ─────────────────────────────────────────────
-- 뷰(view)는 테이블이 아니라 "저장해 둔 조회문"이다.
-- security_invoker = true: 조회한 사람의 권한으로 실행되므로 scores의 자물쇠(RLS)가 그대로 적용된다.
create view public.leaderboard with (security_invoker = true) as
  select player_name, max(score) as best_score
  from public.scores
  group by user_id, player_name
  order by best_score desc
  limit 10;
grant select on public.leaderboard to anon, authenticated;


-- ─────────────────────────────────────────────
-- 마지막 단계: 🔒 자물쇠 점검 → supabase/check.sql 을 실행해 모든 행이 true 인지 확인한다.
-- ─────────────────────────────────────────────
