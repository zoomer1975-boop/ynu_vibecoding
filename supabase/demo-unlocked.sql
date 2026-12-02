-- DEMO-ONLY: RLS-UNLOCKED
-- ⚠️ 강사 위험 시연 전용 (FR-014 "RLS 자물쇠 강조"). 수강생 실습에 쓰지 않는다.
-- 이 파일은 자물쇠(RLS)가 열린 테이블을 일부러 만든다. 저장소 lint 검사는 첫 줄 표시 때문에 이 파일만 예외로 둔다.
-- 강사 프로젝트 ①에서만 실행하고, 시연이 끝나면 반드시 (3) 정리까지 실행한다.
-- 각 단계를 하나씩 선택해서 SQL Editor로 실행한다(파일 전체를 한 번에 실행하지 않는다).


-- ═════════════════════════════════════════════
-- (1) 만들기 — 자물쇠 없는 테이블 (위험!)
-- ═════════════════════════════════════════════
create table public.demo_unlocked (
  id          bigint generated always as identity primary key,
  user_id     uuid default auth.uid(),
  owner_name  text not null,
  memo        text not null,
  created_at  timestamptz not null default now()
);
-- (자물쇠 잠그는 줄이 일부러 없다)
-- 공개 키(anon)로도 쓸 수 있게 권한을 준다. 자물쇠가 없으니 이것만으로 누구나 모든 행에 접근한다.
grant select, insert, update, delete on public.demo_unlocked to anon, authenticated;

-- 다른 사람 데이터처럼 보이는 예시 행(모두 가짜)
insert into public.demo_unlocked (owner_name, memo) values
  ('김민지', '010-0000-1111 / 내일 3시 병원 예약'),
  ('이준호', '동아리 회비 계좌: 가짜은행 000-00-000000'),
  ('박서연', '기말 과제 초안 — 아직 아무에게도 안 보여 줌');

-- ▶ 브라우저 콘솔 시연 1 (자물쇠 열림)
--   supabase-js CDN이 들어 있는 예제 페이지를 열고 개발자 도구 콘솔에 붙여 넣는다.
--   URL과 Publishable key(공개 키)만 쓴다. 비밀 키는 절대 쓰지 않는다.
--
--   const sb = supabase.createClient('<SUPABASE_URL>', '<SUPABASE_PUBLISHABLE_KEY>');
--   await sb.from('demo_unlocked').select('*');
--     // → 3행이 모두 보인다. 로그인도 안 했는데 남의 메모가 다 보인다!
--   await sb.from('demo_unlocked').delete().eq('id', 1).select();
--     // → 김민지의 행이 지워진다. 공개 키만으로 남의 데이터를 지웠다!


-- ═════════════════════════════════════════════
-- (2) 잠그기 — 자물쇠 잠그기, 그다음 본인 행만 열기
-- ═════════════════════════════════════════════
-- 2-1) 자물쇠 잠그기. 정책이 하나도 없으므로 기본은 "아무도 접근 못 함"이다.
alter table public.demo_unlocked enable row level security;

-- ▶ 브라우저 콘솔 시연 2 (자물쇠 잠김, 정책 없음) — 시연 1과 같은 요청
--   await sb.from('demo_unlocked').select('*');
--     // → [] (0행). 행은 그대로 있지만 아무도 못 본다.
--   await sb.from('demo_unlocked').delete().eq('id', 2).select();
--     // → [] (0행 삭제). 같은 요청이 막혔다.

-- 2-2) 본인 행만 여는 정책 추가
create policy "demo: 본인 조회" on public.demo_unlocked for select to authenticated using (auth.uid() = user_id);
create policy "demo: 본인 삭제" on public.demo_unlocked for delete to authenticated using (auth.uid() = user_id);

-- 강사 테스트 사용자 A의 행을 하나 넣는다. 이메일을 테스트 사용자 A의 것으로 바꿔서 실행한다.
insert into public.demo_unlocked (user_id, owner_name, memo)
  select id, '강사(테스트 사용자 A)', '이 행은 내 것이라 나만 보인다'
  from auth.users where email = 'test-a@example.com';

-- ▶ 브라우저 콘솔 시연 3 (정책으로 본인 행만 열림)
--   비밀번호는 화면 공유를 잠시 끄고 입력한다.
--   await sb.auth.signInWithPassword({ email: '<테스트 사용자 A 이메일>', password: '<비밀번호>' });
--   await sb.from('demo_unlocked').select('*');
--     // → 내 행 1개만 보인다. 남의 행(이준호·박서연)은 여전히 안 보인다.
--   await sb.from('demo_unlocked').delete().eq('id', 3).select();
--     // → [] 남의 행은 지울 수 없다.
--   await sb.auth.signOut();


-- ═════════════════════════════════════════════
-- (3) 정리 — 시연이 끝나면 반드시 실행
-- ═════════════════════════════════════════════
drop table if exists public.demo_unlocked;
-- 마지막으로 supabase/check.sql 을 실행해 남은 테이블이 모두 rowsecurity = true 인지 확인한다.
