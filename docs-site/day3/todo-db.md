---
title: "To-Do DB"
---

# To-Do DB

**3일차 · 데이터베이스, 로그인, 보안** · 배정 시간 1시간 30분

## 학습 목표

- 할 일을 DB에 저장해 새로고침하거나 다시 로그인해도 남게 한다
- 내 할 일이 다른 사람에게 보이지 않는지 자물쇠 점검으로 확인한다

## 목표와 시간

[Google OAuth](/day3/google-oauth) 차시에서 STEP 1·2(Supabase 연결, Google 로그인)를 마친 `my-todo-db` 폴더에서 이어 갑니다. 이 차시의 목표는 두 가지입니다. **새로고침해도 남는 것**, 그리고 **남에게 안 보이는 것**.

| 단계 | 시간(대략) | 이 단계에서 되는 것 |
|---|---|---|
| STEP 0 | 15분(선택) | 할 일 테이블 SQL을 자물쇠와 함께 요청해 보기 |
| STEP 3 | 25분 | 내 할 일을 DB에서 불러오고, 추가하면 DB에 저장 |
| STEP 4 | 25분 | 완료 체크·삭제도 DB에 저장, 실패하면 오류 문구 |
| 확인 | 10분 | 다른 계정으로 로그인해 내 할 일이 안 보이는지 |
| STEP 5 | 15분 | 🔒 자물쇠 점검 |

::: info 남의 할 일이 안 보이는 건 자물쇠 덕분
화면 코드는 누구나 `F12`로 바꿀 수 있습니다. 그래서 남의 할 일을 막는 것은 화면 코드가 아니라 **DB의 자물쇠(RLS)** 입니다. 마지막에 자물쇠를 꼭 점검합니다.
:::

## STEP 0. 테이블 SQL을 직접 만들어 보기 (선택, 자물쇠 연습)

[Google OAuth](/day3/google-oauth) 준비 1에서 `schema.sql`을 실행했다면 `todos` 테이블은 이미 있습니다. 같은 테이블을 다시 만들지 말고, **AI가 자물쇠를 넣는지 확인하는 연습**으로만 해 봅니다(만든 SQL은 실행하지 않아도 됩니다).

**Claude Code에 이렇게 입력**

```text
할 일 테이블 SQL을 만들어 줘. 열은 id, user_id, content, done, created_at이야.
user_id는 비워 두면 로그인한 사람 id(auth.uid())가 들어가게 해 줘.
RLS를 켜고 본인 행만 조회·추가·수정·삭제하는 정책도 함께 만들어 줘.
create table 바로 다음 줄에 enable row level security를 넣어 줘.
```

**나쁜 예:** "할 일 테이블 SQL 만들어 줘" → 자물쇠가 빠진 테이블이 나올 수 있습니다. 자물쇠가 열린 테이블은 공개 키만 있으면 누구나 지울 수 있는 테이블입니다.

**기대 결과:** `create table public.todos (...)` 바로 아래에 `alter table public.todos enable row level security;`가 있고, `create policy`가 4개(조회·추가·수정·삭제) 있습니다. 강의 저장소의 `supabase/schema.sql` `1) 할 일` 부분과 비교해 봅니다.

## STEP 3. 할 일 불러오기·추가를 DB로

**Claude Code에 이렇게 입력**

```text
할 일을 Supabase의 todos 테이블에 저장해 줘. 열은 id, content, done, created_at이고 user_id는 DB가 채워.
로그인하면 내 할 일을 created_at 순서로 불러오고, [추가]하면 insert한 뒤 저장된 행을 목록에 붙여 줘.
insert할 때 user_id는 보내지 마. 빈 입력·공백 입력은 isValidTodo로 막아서 요청하지 않게 해 줘.
```

**기대 결과**

- 할 일을 추가하고 **새로고침**해도 그대로 남습니다.
- Supabase 대시보드 **Table Editor → todos**에 방금 적은 행이 보이고, `user_id`가 채워져 있습니다. `user_id`를 보내지 않아도 DB가 로그인한 사람 id(`auth.uid()`)를 채웁니다.

![STEP 3 기대 결과: 새로고침 뒤에도 할 일 두 줄이 남아 있음](/captures/todo-db-step-3.png)

## STEP 4. 완료·삭제 저장, 오류 문구, 디자인 (final)

**Claude Code에 이렇게 입력**

```text
완료 체크는 update로 done을, [삭제]는 delete로 DB에 저장해 줘. 성공한 뒤에만 화면을 바꿔 줘.
불러오기나 저장이 실패하면 목록 아래에 빨간 오류 문구를 보여 줘(예: "저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 시도해 주세요.").
실패하면 입력한 글자는 지우지 마. 남은 할 일 개수를 보여 주고, YU 클래식 디자인을 유지해 줘.
휴대폰 폭(390px)에서 로그인 화면·목록 화면 모두 가로 스크롤이 생기지 않게 해 줘.
```

**기대 결과**

- 체크·삭제 뒤 새로고침해도 상태가 유지됩니다. 남은 할 일 개수가 보입니다.

![STEP 4 기대 결과: 남은 할 일 2개, 첫 줄 완료 체크](/captures/todo-db-final.png)

- 인터넷을 끊고(`F12` → Network → **Offline**) 추가하면 빨간 오류 문구가 보이고, 입력한 글자("우유 사기")는 입력창에 남아 있습니다.

![STEP 4 기대 결과(저장 실패): 빨간 오류 문구, 입력창에 우유 사기가 남아 있음](/captures/todo-db-final-error.png)

## 옆 사람과 확인: 남의 할 일이 안 보이나요?

1. 내 할 일 2개를 추가하고 [로그아웃]합니다.
2. 옆 사람 계정(또는 내 다른 Google 계정)으로 로그인합니다. 같은 Supabase 프로젝트를 쓰는 사람끼리만 확인할 수 있습니다(예비 프로젝트 합류자끼리, 또는 내 다른 계정).
3. 내 할 일이 **안 보이면 성공**입니다. 보이면 자물쇠나 정책이 빠진 것이니 아래 자물쇠 점검부터 하고 손을 듭니다.

## STEP 5. 🔒 자물쇠 점검 (마지막 단계, 꼭!)

1. Supabase 대시보드 **Table Editor**에서 `todos` 옆에 자물쇠가 열려 있다는 경고(RLS disabled / Unrestricted 같은 표시)가 없는지 봅니다.
2. 아래 **자물쇠 점검**의 SQL을 실행해 `todos`, `scores` 모두 `rowsecurity = true`인지 확인합니다.
3. 잠갔는데 앱에서 할 일이 안 보이면 정책이 없는 것입니다. 자물쇠의 기본은 "아무도 접근 못 함"입니다.

## 체크포인트 폴더

강의 예제 저장소의 `examples/04-todo-db/` 아래에 있습니다. 폴더마다 `index.html` · `style.css` · `script.js` · `config.js`가 있습니다.

| 폴더 | 이 폴더를 열면 |
|---|---|
| `step-1/`, `step-2/` | [Google OAuth](/day3/google-oauth) 차시의 STEP 1·2 |
| `step-3/` | 내 할 일을 DB에서 불러오고 추가하면 저장(새로고침해도 남음) |
| `final/` | 완료 체크·삭제도 DB 저장, 실패 시 오류 문구, 남은 개수, 390px 폭 대응 |

**합류하는 법:** 지금 단계의 폴더(예: `step-3/`)를 통째로 복사해 내 폴더에 덮어씁니다. 이때 **내 `config.js`는 따로 백업했다가 다시 덮어쓰세요**(체크포인트의 `config.js`는 자리표시 값입니다).

## 막혔을 때

::: tip 막혔나요? 목록이 비어 있고 Console에 404가 보여요
`relation "public.todos" does not exist`라면 `schema.sql`을 아직 실행하지 않은 것입니다. [Google OAuth](/day3/google-oauth) 준비 1의 3번을 합니다.
:::

::: tip 막혔나요? Console에 401·403(권한 오류)이 보여요
- `schema.sql`의 `grant select, insert, update, delete on public.todos to authenticated;` 줄까지 실행했는지 확인합니다.
- 로그인이 풀렸을 수 있습니다. 로그아웃 후 다시 로그인해 봅니다.
:::

::: tip 막혔나요? 자물쇠를 잠갔더니 내 할 일도 안 보여요
고장이 아니라 **정책이 없는 것**입니다. 자물쇠의 기본은 "아무도 접근 못 함"입니다.

```text
todos 테이블에 RLS는 켜져 있는데 정책이 없어. 로그인한 본인 행만 조회·추가·수정·삭제할 수 있는 정책 4개를 만들어 줘.
```
:::

::: tip 막혔나요? 추가했는데 새로고침하면 사라져요
STEP 3 요청이 제대로 적용되지 않아 아직 메모리에만 저장하는 경우입니다. `F12` → **Network** 탭에서 [추가]를 누를 때 `todos`로 가는 요청이 있는지 봅니다. 없으면 STEP 3 프롬프트를 다시 입력하거나 `step-3/` 체크포인트로 합류합니다.
:::

::: tip 막혔나요? Supabase·Google 설정이 시간 안에 안 끝나요
강사가 화면에 띄워 주는 **예비 프로젝트의 Project URL과 공개 키**로 `config.js` 두 값만 바꾸면 로그인·저장이 바로 동작합니다. 내 프로젝트 설정은 쉬는 시간에 마저 하고, 그때 다시 내 값으로 바꿉니다.
:::

<!--@include: ../_partials/lock-check.md-->
