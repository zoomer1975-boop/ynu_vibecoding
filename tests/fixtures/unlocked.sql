-- 하네스 자체 검사용: notes 테이블은 자물쇠가 열려 있어 lint가 잡아야 한다
create table public.todos (id bigint primary key);
alter table public.todos enable row level security;
create table public.notes (id bigint primary key);
