-- 4~5일차 종합 제작 완성본 SQL (강사 프로젝트 ② vibe-capstone)
-- 사용법: Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여 넣고 [Run]
-- 처음 한 번만 실행한다. 다시 실행하면 "already exists" 오류가 나는데, 이미 만들어졌다는 뜻이다.
--
-- 🔒 가장 중요한 규칙: create table 바로 다음 줄 = 자물쇠 잠그기(enable row level security)
--    자물쇠가 열린 테이블은 공개 키만 있으면 누구나 읽고, 고치고, 지울 수 있다.
--    자물쇠를 잠그면 기본은 "아무도 접근 못 함"이고, 아래 정책(policy)으로 필요한 문만 연다.
--
-- 이 파일의 구획
--   1) 롤링페이퍼 messages            ← examples/capstone/rolling-paper
--   2) 퀴즈 quiz_scores + 랭킹 뷰      ← examples/capstone/quiz-ranking


-- ═════════════════════════════════════════════
-- 1) 롤링페이퍼: messages (FR-019)
-- ═════════════════════════════════════════════
-- 로그인한 사람은 모든 쪽지를 읽는다. 쓰기는 본인 user_id로만, 지우기는 본인 쪽지만.
-- 수정 정책은 일부러 만들지 않았다 → 아무도(본인도) 쪽지를 고칠 수 없다.
--   (수정 정책을 남에게 열면 RLS는 열 단위로 막지 않아서 내용까지 고칠 수 있게 된다.)
-- user_id는 비워 두면 로그인한 사람의 id(auth.uid())가 자동으로 들어간다.
create table public.messages (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name  text not null check (length(trim(author_name)) between 1 and 20),
  content      text not null check (length(trim(content)) between 1 and 300),
  color        text not null default 'yellow' check (color in ('yellow', 'pink', 'sky', 'mint')),
  created_at   timestamptz not null default now()
);
-- 🔒 자물쇠 잠그기: create table 바로 다음 줄. 이 줄을 빼먹으면 로그인하지 않은 사람도 쪽지를 지울 수 있다.
alter table public.messages enable row level security;
create policy "messages: 로그인 사용자 조회" on public.messages for select to authenticated using (true);
create policy "messages: 본인 추가" on public.messages for insert to authenticated with check (auth.uid() = user_id);
create policy "messages: 본인 삭제" on public.messages for delete to authenticated using (auth.uid() = user_id);
-- 권한: 로그인한 사람에게만(비로그인 anon에게는 주지 않는다)
grant select, insert, delete on public.messages to authenticated;


-- ═════════════════════════════════════════════
-- 2) 퀴즈 게임 + 랭킹: quiz_scores (FR-019)
-- ═════════════════════════════════════════════
-- 문제는 테이블이 아니라 app/script.js 안에 적어 둔다 → 테이블은 점수 1개뿐.
-- 누구나 점수를 조회한다(랭킹). 추가는 로그인한 본인 user_id로만. 수정·삭제 정책은 없다 → 아무도(본인도) 못 한다.
-- 한계: 점수는 브라우저가 계산해 보내므로 본인이 점수를 부풀려 보내는 것은 RLS로 막지 못한다.
--       check 제약(0~10점 = 문제 수)이 범위만 지킨다. 발표 때 한계로 설명한다.
create table public.quiz_scores (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  quiz_id      text not null check (length(trim(quiz_id)) between 1 and 40),
  player_name  text not null check (length(trim(player_name)) between 1 and 40),
  score        integer not null check (score between 0 and 10),
  created_at   timestamptz not null default now()
);
-- 🔒 자물쇠 잠그기: create table 바로 다음 줄. 이 줄을 빼먹으면 누구나 남의 점수를 고치거나 지울 수 있다.
alter table public.quiz_scores enable row level security;
create policy "quiz_scores: 누구나 조회" on public.quiz_scores for select to anon, authenticated using (true);
create policy "quiz_scores: 본인 추가" on public.quiz_scores for insert to authenticated with check (auth.uid() = user_id);
-- 권한: 조회는 비로그인(anon)까지, 추가는 로그인한 사람만
grant select on public.quiz_scores to anon, authenticated;
grant insert on public.quiz_scores to authenticated;

-- 랭킹 뷰: 퀴즈별·사용자별 최고 점수. 화면이 quiz_id로 거르고 상위 10개만 가져간다.
-- 뷰(view)는 테이블이 아니라 "저장해 둔 조회문"이라 자물쇠 점검 목록(pg_tables)에 나오지 않는다.
-- security_invoker = true: 조회한 사람의 권한으로 실행되므로 quiz_scores의 자물쇠(RLS)가 그대로 적용된다.
create view public.quiz_leaderboard with (security_invoker = true) as
  select quiz_id, player_name, max(score) as best_score
  from public.quiz_scores
  group by quiz_id, user_id, player_name;
grant select on public.quiz_leaderboard to anon, authenticated;


-- ─────────────────────────────────────────────
-- 마지막 단계: 🔒 자물쇠 점검 → supabase/check.sql 을 실행해 모든 행이 true 인지 확인한다.
--   select tablename, rowsecurity from pg_tables where schemaname = 'public';
-- ─────────────────────────────────────────────
