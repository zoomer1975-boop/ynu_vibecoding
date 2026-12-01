-- 하네스 자체 검사용: 모든 테이블이 잠겨 있다
create table public.todos (id bigint primary key);
alter table public.todos enable row level security;
create table if not exists scores (id bigint primary key);
alter table scores enable row level security;
