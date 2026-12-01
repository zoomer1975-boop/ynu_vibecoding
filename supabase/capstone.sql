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
--   2) 퀴즈 게임 + 랭킹                ← 다른 태스크가 이 아래에 추가한다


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
-- 2) 퀴즈 게임 + 랭킹 (다른 태스크가 추가 예정)
-- ═════════════════════════════════════════════


-- ─────────────────────────────────────────────
-- 마지막 단계: 🔒 자물쇠 점검 → supabase/check.sql 을 실행해 모든 행이 true 인지 확인한다.
--   select tablename, rowsecurity from pg_tables where schemaname = 'public';
-- ─────────────────────────────────────────────
