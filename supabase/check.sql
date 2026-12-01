-- 🔒 자물쇠 점검: 테이블을 만든 실습의 마지막 단계에서 SQL Editor로 실행한다.
-- public 스키마(우리가 만든 테이블이 있는 곳)의 모든 테이블과 자물쇠(RLS) 상태를 보여 준다.
select tablename, rowsecurity from pg_tables where schemaname = 'public';

-- 결과 읽는 법
--   rowsecurity = true  → 자물쇠 잠김. 정책으로 연 동작만 된다. 정상.
--   rowsecurity = false → 자물쇠 열림! 공개 키만 있으면 누구나 읽고, 고치고, 지울 수 있다.
--                         바로 아래 한 줄을 실행해 잠그고(테이블 이름을 바꿔서), 필요한 정책을 추가한다.
--                         alter table public.테이블이름 enable row level security;
--   모든 행이 true 여야 통과다.
--   leaderboard는 테이블이 아니라 뷰라서 이 목록에 나오지 않는다(정상).
--   잠갔는데 앱에서 데이터가 안 보이면 정책이 없는 것이다. 자물쇠는 기본이 "아무도 접근 못 함"이다.
