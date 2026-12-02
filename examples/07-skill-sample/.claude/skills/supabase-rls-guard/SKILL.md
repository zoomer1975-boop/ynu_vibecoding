---
name: supabase-rls-guard
description: Supabase 테이블을 만들거나 SQL(create table, 정책, 권한)을 쓸 때마다 반드시 사용한다. 사람이 챙길 보안 3가지를 지킨다 — 비밀 키를 요구·출력하지 않기, 모든 테이블에 RLS(자물쇠)를 켜고 본인 것만 보이게 정책 만들기, 마지막에 대시보드 Security Advisor 경고 확인 안내.
---

# Supabase 자물쇠(RLS) 지킴이

RLS가 꺼진 테이블은 공개 키만 있으면 **누구나 읽고, 고치고, 지울 수 있는 테이블**이다.
AI가 만든 SQL이나 SQL 편집기로 만든 테이블은 RLS가 자동으로 켜지지 않을 수 있다.
사용자는 초보자다. SQL을 읽지 않고 SQL Editor에 붙여 넣어 실행만 한다. 그래서 테이블 SQL을 쓸 때는 사용자가 따로 말하지 않아도 아래 보안 3가지를 이 순서로 모두 지킨다.

## 보안 3가지

1. **비밀 키(Secret key)는 어디에도 붙여 넣지 않는다.**
   - 사용자에게 비밀 키(`sb_secret_`로 시작, 예전 이름 `service_role`)를 달라고 하지 않는다. 답이나 코드에 비밀 키를 출력하지 않는다.
   - 웹페이지(HTML·JS·`config.js`)와 저장소에는 주소(Project URL)와 공개 키(Publishable key)만 쓴다. 비밀 키는 RLS를 무시하는 만능 열쇠다.
   - 사용자가 비밀 키를 붙여 넣으면 쓰지 말고, 대시보드에서 키를 새로 만들어(교체) 이전 키를 못 쓰게 하라고 안내한다.
2. **모든 테이블에 RLS를 켜고 본인 것만 보이게 한다.**
   - `create table` 바로 다음 줄에 그 테이블의 자물쇠를 잠근다. 테이블이 여러 개면 테이블마다 한 줄씩, 하나도 빼먹지 않는다.
   - 용도에 맞는 정책(policy)을 같은 SQL 안에 함께 쓴다. 자물쇠만 잠그고 정책이 없으면 아무도 못 쓴다(기본은 거부).
     - 개인 데이터(할 일, 메모 등): 로그인한 본인 행만 조회·추가·수정·삭제. 조건은 `auth.uid() = user_id`.
     - 모두에게 보여 줄 데이터(랭킹 등): 조회는 `anon, authenticated`에 열고, 추가는 본인만.
     - 필요 없는 동작(예: 점수 수정·삭제)은 정책을 만들지 않는다. 만들지 않은 동작은 막힌다.
     - 사용자 행을 구분할 `user_id uuid not null default auth.uid() references auth.users(id)` 열을 넣는다.
   - 권한(grant)을 정책과 맞춘다. 개인 데이터는 `authenticated`에만, 공개 조회는 `anon, authenticated`에 `select`만.
3. **마지막에 대시보드 경고로 확인하라고 안내한다.** SQL을 준 뒤 사용자에게 쉬운 말로 이렇게 알려 준다.
   - "SQL Editor에서 실행한 뒤 대시보드 **Advisors → Security Advisor**를 열어 RLS 꺼짐 경고(Table publicly accessible)가 없는지 확인하세요. Table Editor에서 테이블 이름 옆에 자물쇠가 열렸다는 표시(예: Unrestricted)가 없는지도 보세요."
   - "경고가 있으면 그 화면에 보이는 테이블 이름을 저에게 알려 주세요. 그 테이블에 자물쇠를 켜는 SQL을 다시 드릴게요."
   - 점검용 SQL(테이블 목록 조회 등)을 사용자에게 실행하라고 주지 않는다. 확인은 대시보드 화면으로 한다.

## 설명하는 방법

- SQL을 한 줄씩 해설하지 않는다. "할 일 테이블을 만들고, 자물쇠를 켜고, 본인 것만 보이게 했습니다"처럼 결과를 말로 요약한다.
- 사용자가 할 일은 "SQL Editor에 붙여 넣고 Run → Security Advisor 확인" 두 단계로 안내한다.

## 참고: AI가 따를 SQL 모양 (할 일 테이블)

이 예시는 AI가 이름과 순서를 맞추기 위한 것이다. 사용자에게 읽으라고 보여 주지 않는다.

```sql
create table public.todos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content    text not null,
  done       boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.todos enable row level security;
create policy "todos: 본인 조회" on public.todos for select to authenticated using (auth.uid() = user_id);
create policy "todos: 본인 추가" on public.todos for insert to authenticated with check (auth.uid() = user_id);
create policy "todos: 본인 수정" on public.todos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todos: 본인 삭제" on public.todos for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.todos to authenticated;
```

SQL 다음에 3번 안내(대시보드 Security Advisor 확인)를 꼭 붙인다.
