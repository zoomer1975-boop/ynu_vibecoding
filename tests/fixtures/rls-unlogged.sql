-- 하네스 자체 검사용: unlogged 테이블과 partition 테이블에 자물쇠가 없어 lint가 둘 다 잡아야 한다
create unlogged table if not exists public.cache_rows (id bigint primary key);
create table public.events (id bigint, at date not null) partition by range (at);
alter table public.events enable row level security;
create table public.events_2026 partition of public.events for values from ('2026-01-01') to ('2027-01-01');
-- 임시 테이블은 public이 아닌 pg_temp에 생기므로 검사 대상이 아니다
create temp table scratch (id int);
