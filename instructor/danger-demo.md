# 3일차 위험 시연 대본 (강사 전용, FR-014)

자물쇠(RLS)가 열린 테이블에서 공개 키만으로 남의 데이터를 읽고 지우는 장면을 보여 준다. 3일차 슬라이드와 수강생 가이드에는 시연 코드가 없다. 수강생은 가이드 [위험 시연 — 이렇게 진행됩니다](../docs-site/day3/supabase-security.md) 표(①~⑤)의 "보게 될 것"만 따라간다. 이 문서가 시연 SQL·Console 코드와 진행 순서의 정본이다.

- **강사 프로젝트 ①(`vibe-course`)에서만** 한다. 수강생 프로젝트에서 하지 않는다.
- SQL 원본: `supabase/demo-unlocked.sql`. 단계마다 해당 부분만 선택해 SQL Editor에서 실행한다(파일 전체 한 번에 실행 금지).
- 준비물·리허설 체크는 [checklist.md](checklist.md) 6절.

## 시연이 끝나고 강조할 보안 3가지 (가이드·슬라이드와 같은 순서)

1. 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다.
2. AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다.
3. 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다.

1차 확인 수단은 **Security Advisor**다(공식 문서 규칙 `0013_rls_disabled_in_public`, 요약 "Table publicly accessible"). Table Editor 표시 이름(예: Unrestricted)은 문서로 확인하지 못했으므로 리허설 캡처 문구를 그대로 쓴다.

## 준비

- supabase-js CDN이 들어 있는 예제 페이지(예: `examples/04-todo-db/final`)를 Live Server로 열고 개발자 도구 콘솔을 띄운다. 로그인하지 않은 상태로 둔다.
- 콘솔에 붙여 넣을 연결 줄의 URL·**공개 키(Publishable key)** 를 미리 채운 메모. 비밀 키(`sb_secret_`)는 쓰지 않는다.
- `demo-unlocked.sql` 2-2의 `test-a@example.com`을 테스트 사용자 A의 실제 이메일로 바꾼 사본(강사 PC에만).
- Table Editor·Security Advisor·SQL Editor 탭을 미리 열어 둔다.

## ① 자물쇠 없는 테이블 만들기

SQL Editor에서 `demo-unlocked.sql` (1) 만들기를 실행한다.

```sql
create table public.demo_unlocked (
  id          bigint generated always as identity primary key,
  user_id     uuid default auth.uid(),
  owner_name  text not null,
  memo        text not null,
  created_at  timestamptz not null default now()
);
grant select, insert, update, delete on public.demo_unlocked to anon, authenticated;

insert into public.demo_unlocked (owner_name, memo) values
  ('김민지', '010-0000-1111 / 내일 3시 병원 예약'),
  ('이준호', '동아리 회비 계좌: 가짜은행 000-00-000000'),
  ('박서연', '기말 과제 초안 — 아직 아무에게도 안 보여 줌');
```

- 보여 줄 것: Table Editor에 3줄, 테이블에 붙은 경고 표시, Security Advisor의 RLS 경고.
- 말할 것: "자물쇠를 일부러 뺐습니다. 대시보드가 벌써 경고하고 있습니다."

## ② 공개 키만으로 읽고 지우기 (콘솔 시연 1)

```js
const sb = supabase.createClient('<SUPABASE_URL>', '<SUPABASE_PUBLISHABLE_KEY>');
await sb.from('demo_unlocked').select('*');
// → 3행이 모두 보인다. 로그인도 안 했는데 남의 메모가 다 보인다
await sb.from('demo_unlocked').delete().eq('id', 1).select();
// → 김민지의 행이 지워진다
```

- 보여 줄 것: 콘솔 결과 3행, Table Editor 새로고침 뒤 김민지 행이 사라짐.
- 말할 것: "앱 화면은 멀쩡했습니다. 자물쇠가 열려 있어도 눈으로는 모릅니다."

## ③ 자물쇠만 잠그고 같은 요청 (콘솔 시연 2)

SQL Editor에서 (2) 2-1만 실행한다.

```sql
alter table public.demo_unlocked enable row level security;
```

콘솔에서 ②와 같은 요청을 다시 보낸다.

```js
await sb.from('demo_unlocked').select('*');
// → [] (0행)
await sb.from('demo_unlocked').delete().eq('id', 2).select();
// → [] (0행 삭제)
```

- 보여 줄 것: 콘솔은 빈 결과, Table Editor에는 2행이 그대로 있음.
- 말할 것: "자물쇠가 막았습니다. 단, 열쇠(정책)가 없어서 주인도 못 봅니다. 기본이 '아무도 못 들어감'입니다."

## ④ "본인 것만" 열쇠 더하기 (콘솔 시연 3)

SQL Editor에서 (2) 2-2를 실행한다(이메일 바꾼 사본).

```sql
create policy "demo: 본인 조회" on public.demo_unlocked for select to authenticated using (auth.uid() = user_id);
create policy "demo: 본인 삭제" on public.demo_unlocked for delete to authenticated using (auth.uid() = user_id);

insert into public.demo_unlocked (user_id, owner_name, memo)
  select id, '강사(테스트 사용자 A)', '이 행은 내 것이라 나만 보인다'
  from auth.users where email = '<테스트 사용자 A 이메일>';
```

**화면 공유를 잠시 끄고** 로그인 줄을 입력한 뒤 공유를 다시 켠다.

```js
await sb.auth.signInWithPassword({ email: '<테스트 사용자 A 이메일>', password: '<비밀번호>' });
await sb.from('demo_unlocked').select('*');
// → 내 행 1개만 보인다
await sb.from('demo_unlocked').delete().eq('id', 3).select();
// → [] 남의 행은 지울 수 없다
await sb.auth.signOut();
```

- 시연이 끝나면 콘솔 지우기 버튼으로 비밀번호 줄을 지운다.
- 말할 것: "이 열쇠를 여러분이 직접 쓰지는 않습니다. AI에게 '모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘'라고 말하면 같이 만들어 줍니다."

## ⑤ 정리와 대시보드 확인

SQL Editor에서 (3) 정리를 실행하고, 이어서 `supabase/check.sql`로 남은 테이블을 강사가 확인한다.

```sql
drop table if exists public.demo_unlocked;
```

- 보여 줄 것: Security Advisor를 새로고침해 RLS 경고가 사라진 화면.
- 확인(강사만): `check.sql` 결과에 `demo_unlocked`가 없고 남은 행이 모두 `true`. 수강생에게는 SQL 결과가 아니라 Security Advisor 화면만 보여 준다.
- 마무리로 위 "보안 3가지"를 한 번 더 말한다.

## 게임 랭킹 점수 조작 시연 (3일차 게임 랭킹 저장 차시)

가이드 `docs-site/day3/mole-ranking.md`의 강사용 접힘 영역과 같은 내용이다. 자물쇠가 **막는 것**과 **막지 못하는 것**을 구분해 보여 준다. 수강생에게는 결과(가짜 점수는 들어가고, 남의 기록은 안 바뀜)만 보여 준다.

준비
- 강사 프로젝트 ①에 점수 테이블과 랭킹이 있는 상태(`schema.sql` 적용)에서, `examples/05-mole-ranking/final`(① 값을 넣은 강사 PC 사본)을 Live Server로 열고 강사 테스트 사용자로 **로그인**한다.
- Table Editor → `scores`에서 **남의 기록** 한 줄의 `id`를 골라 둔다(수강생이 저장한 줄 또는 테스트 사용자 B의 줄).

`F12` Console에서 보낸다.

```js
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
// 1) 자기 계정으로 가짜 점수 넣기 → 들어간다(자물쇠가 막지 못하는 것)
await sb.from("scores").insert({ score: 999, player_name: "조작" });
// 2) 남의 기록 한 줄 지우기·고치기 → data가 [](0행)이거나 permission denied면 정상
const otherId = 12; // Table Editor → scores에서 고른 남의 기록 id
await sb.from("scores").delete().eq("id", otherId).select();
await sb.from("scores").update({ score: 999 }).eq("id", otherId).select();
```

| 순서 | 기대 결과 | 뜻 |
|---|---|---|
| 1) 가짜 점수 넣기 | 오류 없이 저장되고, 랭킹을 새로고침하면 "조작" 999점이 1등으로 보인다 | 로그인한 사람이 **자기 계정으로** 보내는 점수는 자물쇠가 막지 못한다. 점수를 브라우저가 계산하기 때문이다(범위 제한 0~1000만 DB가 지킨다) |
| 2) 남의 기록 지우기 | 빈 결과 `[]`(0행) 또는 권한 오류. Table Editor에서 그 줄이 그대로 있다 | 지우기 규칙이 없으니 누구도(본인도) 지울 수 없다. 자물쇠가 막았다 |
| 2) 남의 기록 고치기 | 빈 결과 `[]`(0행) 또는 권한 오류. 점수가 그대로다 | 고치기 규칙도 없어서 막혔다 |

- 말할 것: "자물쇠는 **누가 어느 줄을 바꾸는지**를 막습니다. **내 줄에 어떤 숫자를 넣는지**는 판단하지 않습니다. 진짜 서비스라면 서버가 게임 기록을 직접 검증해야 합니다. 화면에서 막는 것은 보안이 아닙니다."
- 정리: 시연이 끝나면 SQL Editor에서 강사가 넣은 "조작" 행을 지운다(반 전체 랭킹 시연 전에).

```sql
delete from public.scores where player_name = '조작';
```

## 실패했을 때

- (1)이 "already exists"로 실패: 리허설 뒤 정리를 안 한 것. (3) 정리를 먼저 실행하고 다시 시작한다.
- 콘솔에 `supabase is not defined`: supabase-js CDN이 없는 페이지다. `examples/04-todo-db/final`을 연다.
- 실시간 진행이 막히면 리허설 때 찍은 대시보드 경고 캡처(`docs-site/public/captures/rls-warning-*.png`)로 설명을 이어 간다.
