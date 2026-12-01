-- 하네스 자체 검사용: create table과 enable 사이에 다른 문장(grant)이 있어 lint가 잡아야 한다
create table public.todos (id bigint primary key);
grant select on public.todos to authenticated;
alter table public.todos enable row level security;
