---
title: "게임 랭킹 저장"
---

# 게임 랭킹 저장

**3일차 · 데이터베이스, 로그인, 보안** · 배정 시간 1시간 15분

## 학습 목표

- 로그인한 사용자의 두더지 잡기 점수를 저장하고 상위 10명 랭킹을 보여 준다
- 다른 사람의 기록은 고치거나 지울 수 없는지 자물쇠 점검으로 확인한다

## 목표와 시간

2일차에 만든 두더지 잡기에 Google 로그인을 붙이고, 게임이 끝나면 점수를 DB에 저장한 뒤 **상위 10명 랭킹**을 보여 줍니다. 로그인 코드는 앞 차시 [Google OAuth](/day3/google-oauth)에서 To-Do에 붙인 방식을 그대로 응용합니다.

| 단계 | 시간(대략) | 이 단계에서 되는 것 |
|---|---|---|
| STEP 0 | (선택) | 점수 테이블 SQL을 직접 요청해 보기 |
| STEP 1 | 15분 | `config.js` 연결 + Google 로그인·로그아웃, 이름 표시(게임은 로그인 없이도 됨) |
| STEP 2 | 15분 | 게임이 끝나면 로그인한 사람의 점수를 **한 번** 저장 |
| STEP 3 | 15분 | 사용자별 최고 점수 상위 10명 랭킹(로그인 없이도 보임) |
| STEP 4 | 15분 | 비로그인 안내, 저장 실패 문구, 랭킹 카드 디자인 |
| STEP 5 | 15분 | 🔒 자물쇠 점검 |

랭킹은 이렇게 동작합니다.

| 상황 | 결과 |
|---|---|
| 로그인 안 하고 게임 끝 | 저장하지 않고 "로그인하면 기록이 저장됩니다" |
| 로그인하고 게임 끝 | `scores`에 점수·이름을 **한 번** 저장 → 랭킹 다시 불러오기 |
| 페이지를 열 때 | 로그인과 상관없이 랭킹(`leaderboard`) 표시 |

점수 테이블의 자물쇠는 To-Do와 다릅니다. **조회는 누구나, 추가는 본인만, 수정·삭제는 아무도** 못 합니다.

## 시작 전에

1. [Google OAuth](/day3/google-oauth)의 준비 1·2를 끝냈다면 **같은 Supabase 프로젝트와 로그인 설정을 그대로** 씁니다. `schema.sql`을 실행했다면 `scores` 테이블과 `leaderboard`도 이미 있습니다. **Table Editor**에서 `scores`가 보이는지 확인하세요.
2. 2일차 `my-mole` 폴더(또는 강의 예제 `examples/03-mole/final/`, `images/` 포함)를 복사한 새 폴더(예: `C:\vibe\my-mole-ranking`)에서 시작합니다.
3. `config.js`에는 To-Do에서 쓴 **Project URL과 공개 키**를 그대로 넣습니다. ⚠️ `service_role`(`secret`) 키는 절대 넣지 않습니다.
4. 반드시 **Live Server**(`http://127.0.0.1:5500`)로 엽니다.

::: info 테스트 팁: 3초 게임
주소 끝에 `?seconds=3`을 붙이면 게임이 3초 만에 끝납니다(예: `http://127.0.0.1:5500/index.html?seconds=3`). 저장·랭킹을 여러 번 확인할 때 30초를 기다리지 않아도 됩니다.
:::

## STEP 0. 점수 테이블 SQL과 자물쇠 정책 (선택, 자물쇠 연습)

`schema.sql`을 그대로 써도 됩니다. 직접 만들어 보고 싶다면 이렇게 요청합니다.

**Claude Code에 이렇게 입력**

```text
게임 점수 테이블 scores SQL을 만들어 줘. 열은 id, user_id, player_name(1~40자), score(0~1000), created_at이야.
user_id는 비워 두면 로그인한 사람 id(auth.uid())가 들어가게 해 줘.
create table 바로 다음 줄에 enable row level security를 넣고, 정책은 "누구나 조회, 본인만 추가, 수정·삭제 불가"로 만들어 줘.
수정·삭제 정책은 일부러 만들지 마.
그리고 사용자별 최고 점수 상위 10명을 보여 주는 leaderboard 뷰를 security_invoker = true로 만들어 줘.
```

**나쁜 예:** "점수 저장 테이블 만들어 줘" → 자물쇠가 빠지거나, "모두 허용" 정책이 붙어 남의 점수를 지울 수 있는 테이블이 나올 수 있습니다.

**기대 결과**

- `create table public.scores (...)` 바로 아래에 `alter table public.scores enable row level security;`가 있습니다.
- `create policy`는 2개뿐입니다: 조회(`for select to anon, authenticated using (true)`)와 추가(`for insert to authenticated with check (auth.uid() = user_id)`).
- `update`·`delete` 정책이 **없습니다**. 정책이 없으면 본인도 고치거나 지울 수 없습니다.
- `schema.sql`의 `2) 점수`, `3) 랭킹` 부분과 비교해 봅니다([Google OAuth](/day3/google-oauth) 준비 1의 "schema.sql 전체 보기").

## STEP 1. 두더지 잡기에 Supabase 연결과 Google 로그인

**Claude Code에 이렇게 입력**

```text
이 두더지 잡기 게임에 Supabase를 연결하고 Google 로그인을 붙이려고 해.
config.js 파일을 만들고 const SUPABASE_URL = "여기에_프로젝트_URL"; const SUPABASE_PUBLISHABLE_KEY = "여기에_공개_키"; 두 줄을 넣어 줘.
index.html은 config.js → supabase-js CDN(https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2) → script.js 순서로 불러와 줘.
config.js 값이 "여기에_…" 그대로면 위쪽에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" 띠를 보여 주고 Supabase에는 요청하지 마. 게임은 그대로 되게 해 줘.
오른쪽 위에 [Google로 로그인] 버튼을 두고, 로그인하면 "이름님"과 [로그아웃]을 보여 줘.
이름은 user_metadata.full_name, 없으면 이메일 @ 앞부분으로 해 줘(playerName 함수로 따로).
signInWithOAuth의 redirectTo는 location.origin + location.pathname, 로그인 상태 변화는 onAuthStateChange로 받아 줘.
```

**기대 결과:** 값을 넣기 전에는 위쪽에 안내 띠가 보이고 로그인 버튼은 꺼져 있습니다(게임은 평소처럼 됨). 내 값을 넣고 새로고침 → [Google로 로그인] → Google 계정 선택 → 돌아와서 "이름님"과 [로그아웃]이 보입니다.

![STEP 1 기대 결과: 오른쪽 위 김영남님과 로그아웃 버튼, 두더지 잡기 랭킹 화면](/captures/mole-ranking-step-1.png)

## STEP 2. 게임이 끝나면 점수 저장 (한 번만!)

**Claude Code에 이렇게 입력**

```text
게임이 끝나는 순간(상태가 ended로 바뀔 때) 로그인한 사람의 점수를 Supabase scores 테이블에 insert해 줘.
보낼 값은 score와 player_name(playerName 함수 결과)만이야. user_id는 보내지 마, DB가 채워.
한 게임에 딱 한 번만 저장되도록, 이전 상태가 ended가 아니고 지금 상태가 ended일 때만 참인 justEnded(prev, next) 함수를 만들어 써 줘.
로그아웃 상태면 저장하지 마. 저장되면 "기록을 저장했어요!", 실패하면 "기록 저장에 실패했어요."를 종료 화면 아래에 보여 줘.
```

**기대 결과:** 로그인하고 게임을 끝내면 "기록을 저장했어요!"가 보입니다. Supabase **Table Editor → scores**에 **한 줄**이 생기고 `user_id`가 채워져 있습니다(두 줄이면 저장이 두 번 불린 것). [다시 시작]으로 한 판 더 하면 줄이 하나 더 생깁니다.

![STEP 2 기대 결과: 게임 끝 최종 점수와 기록을 저장했어요 문구](/captures/mole-ranking-step-2-saved.png)

## STEP 3. 랭킹 TOP 10 보여 주기

**Claude Code에 이렇게 입력**

```text
게임판 아래에 "랭킹 TOP 10"을 만들어 줘. Supabase의 leaderboard 뷰에서 player_name, best_score를
best_score 큰 순서로 10개 불러와서 "순위 · 이름 · 점수" 목록으로 보여 줘.
랭킹은 로그인하지 않아도 페이지를 열 때 불러와 줘. 점수 저장에 성공하면 랭킹을 다시 불러와 줘.
기록이 없으면 "아직 기록이 없어요"를 보여 줘. 이름은 textContent로 넣어 줘(HTML로 해석하지 않게).
```

**기대 결과:** 로그아웃 상태에서도 랭킹이 보입니다(옆 사람 기록도 보입니다). 게임을 끝내면 잠시 뒤 랭킹에 내 이름과 점수가 나타납니다. 같은 사람은 **최고 점수 한 줄**만 나옵니다(같은 계정·같은 이름 기준 — Console로 이름을 바꿔 넣으면 같은 계정이 여러 줄로 보일 수 있어요. 아래 보안 기초 참고).

## STEP 4. 비로그인 안내, 실패 문구, 디자인 (final)

**Claude Code에 이렇게 입력**

```text
로그인하지 않은 상태로 게임이 끝나면 저장 요청은 보내지 말고 "로그인하면 기록이 저장됩니다"를 보여 줘.
저장이 실패하면 "기록 저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 해 보세요."를 빨간 상자로 보여 주고,
게임 화면(종료 화면·최종 점수·다시 시작 버튼)은 그대로 둬. 랭킹을 못 불러오면 "랭킹을 불러오지 못했어요"를 보여 줘.
랭킹은 YU 클래식 디자인 카드로 다듬고 1등은 남색 배지로 강조해 줘.
휴대폰 폭(390px)에서 게임·랭킹 화면 모두 가로 스크롤이 생기지 않게 해 줘.
```

**기대 결과(로그인 상태):** 저장 뒤 랭킹 카드에 내 기록이 들어가고, 1등은 남색 배지로 보입니다.

![STEP 4 기대 결과: 기록을 저장했어요 문구와 랭킹 TOP 10 카드, 1등 남색 배지](/captures/mole-ranking-final-ranking.png)

**기대 결과(로그아웃 상태):** 게임은 되고 "로그인하면 기록이 저장됩니다"가 보입니다. `scores`에 새 줄이 생기지 않습니다.

![STEP 4 기대 결과(로그아웃): 로그인하면 기록이 저장됩니다 안내와 랭킹](/captures/mole-ranking-final-guest.png)

**기대 결과(저장 실패):** 인터넷을 끊고(`F12` → Network → Offline) 로그인 상태로 게임을 끝내면 빨간 실패 문구가 보이고, 최종 점수와 [다시 시작]은 그대로입니다.

![STEP 4 기대 결과(저장 실패): 빨간 상자의 기록 저장에 실패했어요 문구](/captures/mole-ranking-final-fail.png)

## 보안 기초: 점수는 브라우저가 계산해서 조작을 막을 수 없다

이 게임의 점수는 **수강생 브라우저 안의 `script.js`가 계산**해서 DB로 보냅니다. 그래서 `F12` Console에서 한 줄만 쳐도 아무 점수나 보낼 수 있습니다.

```js
// 로그인한 상태라면 이 요청도 "본인 추가" 정책을 통과한다
await supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY).from("scores").insert({ score: 999, player_name: "조작" });
```

| 자물쇠(RLS)가 막아 주는 것 | 자물쇠가 막지 못하는 것 |
|---|---|
| 비로그인 저장 | 로그인한 사람이 **자기 계정으로** 가짜 점수를 넣는 것 |
| 남의 계정(`user_id`)으로 저장 | 화면에 보이는 이름(`player_name`)을 남의 이름처럼 적는 것 |
| 남의 기록 수정·삭제(정책이 없으니 본인 것도 못 고침) | |
| 0~1000 밖의 점수(check 제약) | |

진짜 서비스라면 서버가 게임 기록을 직접 검증해야 합니다. 이 실습은 "자물쇠로 지킬 수 있는 것과 없는 것"을 구분하는 데까지만 합니다. **화면에서 막는 것은 보안이 아닙니다.**

## STEP 5. 🔒 자물쇠 점검 (마지막 단계, 꼭!)

1. 내 게임 페이지에 로그인한 상태에서 `F12` Console에 아래 요청을 한 줄씩 보내 봅니다. 혹시 정책이 잘못돼 있어도 피해가 한 줄로 끝나도록 **표 전체가 아니라 기록 한 줄만** 대상으로 합니다. 첫 줄은 `config.js`의 주소와 공개 키로 연결을 하나 새로 만듭니다(같은 브라우저라 로그인 상태도 그대로 씁니다).

```js
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const otherId = 12; // Table Editor → scores에서 고른 "남의 기록" id 하나로 바꾸기

// 남의 기록 한 줄 지우기 시도
await sb.from('scores').delete().eq('id', otherId).select();
// → data가 [](0행)이거나 permission denied 오류면 통과

// 그 기록 점수 고치기 시도
await sb.from('scores').update({ score: 999 }).eq('id', otherId).select();
// → data가 [](0행)이거나 permission denied 오류면 통과
```

2. 둘 다 `data: []`(0행)이거나 `permission denied`(42501) 오류면 통과입니다. 어느 쪽이든 행이 바뀌지 않았다는 뜻입니다. Table Editor에서 `scores` 행이 그대로인지도 봅니다. 행이 지워지거나 바뀌면 자물쇠나 정책이 잘못된 것이니 강사를 부릅니다.
3. 아래 **자물쇠 점검**을 합니다. `todos`, `scores` 둘 다 `rowsecurity = true`여야 합니다. `leaderboard`는 테이블이 아니라 뷰라서 목록에 나오지 않는 게 정상입니다.
4. 로그아웃 상태로 게임을 끝냈을 때 `scores`에 줄이 안 생겼는지 Table Editor에서 다시 봅니다.

## 체크포인트 폴더

강의 예제 저장소의 `examples/05-mole-ranking/` 아래에 있습니다. 폴더마다 `index.html` · `style.css` · `script.js` · `config.js`와 `images/`가 있습니다.

| 폴더 | 이 폴더를 열면 |
|---|---|
| `step-1/` | 두더지 잡기 + `config.js` 연결 + Google 로그인·로그아웃. 점수 저장은 아직 없음 |
| `step-2/` | 게임이 끝나면 점수를 한 번 저장, 저장 성공·실패 문구 |
| `step-3/` | 랭킹 TOP 10(로그인 없이도), 저장 성공 뒤 랭킹 다시 불러오기 |
| `final/` | 비로그인 안내, 저장 실패 문구, 랭킹 카드 디자인 |

**합류하는 법:** 지금 단계의 폴더(예: `step-2/`)를 통째로 복사해 내 폴더에 덮어씁니다. 이때 **내 `config.js`는 따로 백업했다가 다시 덮어쓰세요**(체크포인트의 `config.js`는 자리표시 값입니다).

## 막혔을 때

::: tip 막혔나요? 게임을 끝냈는데 "기록 저장에 실패했어요"가 떠요
`F12` Console·Network에서 `scores` 요청의 응답을 봅니다.
- `401`·`42501`·`row-level security`: 로그인이 풀렸거나, insert에 `user_id`를 직접 넣어 남의 id가 들어간 경우입니다. 다시 로그인하고, insert에는 `score`·`player_name`만 보내게 합니다.
- `404`(`relation "public.scores" does not exist`): `schema.sql`을 아직 실행하지 않았습니다.
- `400`·`23514`(check 제약): 이름이 비었거나 40자를 넘었거나, 점수가 0~1000 밖입니다. `playerName` 함수가 1~40자로 잘라 주는지 봅니다.
:::

::: tip 막혔나요? 한 판에 점수가 두 줄씩 저장돼요
저장을 "매초 도는 타이머 안에서 `status === "ended"`면 저장"으로 만들면 타이머를 멈추기 전에 한 번 더 불릴 수 있습니다.

```text
점수가 한 판에 두 번 저장돼. justEnded(이전 상태, 지금 상태)로 ended로 바뀌는 순간에만 저장하고, 그때 clearInterval로 타이머를 멈춰 줘.
```
:::

::: tip 막혔나요? 랭킹이 비어 있거나 "랭킹을 불러오지 못했어요"가 떠요
- `leaderboard` 뷰가 없으면 404입니다. `schema.sql`의 `3) 랭킹` 부분까지 실행했는지 확인합니다.
- 로그아웃 상태에서만 안 보이면 `grant select on public.leaderboard to anon, authenticated;`와 scores의 "누구나 조회" 정책이 있는지 봅니다.
:::

::: tip 막혔나요? 로그인하고 돌아오면 localhost 연결 오류나 redirect_uri_mismatch가 떠요
[Google OAuth](/day3/google-oauth)의 "막혔을 때 — 대표 오류 4가지"와 같은 원인입니다. Live Server 주소(`http://127.0.0.1:5500`)와 Supabase **Redirect URLs**를 맞추고, 두더지 게임을 배포했다면 `https://<아이디>.github.io/mole-game/**`도 Redirect URLs에 추가합니다.
:::

::: tip 막혔나요? Supabase·Google 설정이 시간 안에 안 끝나요
강사가 화면에 띄워 주는 **예비 프로젝트의 Project URL과 공개 키**로 `config.js` 두 값만 바꾸면 바로 합류할 수 있습니다. 내 프로젝트 설정은 쉬는 시간에 마저 합니다.
:::

<!--@include: ../_partials/lock-check.md-->
