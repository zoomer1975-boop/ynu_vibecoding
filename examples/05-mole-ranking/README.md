# 05-mole-ranking: 두더지 잡기 랭킹 (점수 저장 + 상위 10명)

3일차 실습입니다. 2일차에 만든 두더지 잡기에 Google 로그인을 붙이고, 게임이 끝나면 점수를 Supabase DB에 저장한 뒤 **상위 10명 랭킹**을 보여 줍니다.

- 로그인하지 않아도 게임은 됩니다. 다만 기록은 저장하지 않고 "로그인하면 기록이 저장됩니다"를 보여 줍니다.
- 랭킹은 로그인하지 않아도 보입니다(누구나 조회).
- 점수는 게임이 **끝나는 순간 딱 한 번만** 저장합니다.
- 남의 기록을 고치거나 지울 수 없는 건 화면 코드 덕분이 아닙니다. DB의 **자물쇠(RLS)** 덕분이에요. 그래서 마지막에 자물쇠를 꼭 점검합니다.
- 빌드 과정이 없습니다. 다만 Google 로그인은 `file://`로 열면 동작하지 않으니 **VS Code Live Server**(`http://127.0.0.1:5500`)로 여세요.

## 체크포인트

| 폴더 | 이 단계에서 되는 것 |
|---|---|
| `step-1/` | 2일차 두더지 잡기(final) + `config.js` 연결 + Google 로그인·로그아웃, 이름 표시. 값이 자리표시 그대로면 위쪽에 안내 띠(게임은 그대로 됨). 점수는 아직 저장 안 함 |
| `step-2/` | 게임이 끝나면 로그인한 사람의 점수를 `scores` 테이블에 **한 번** 저장. 저장 성공·실패 문구 |
| `step-3/` | `leaderboard`에서 사용자별 최고 점수 상위 10명을 불러와 표시(로그인 없이도). 저장에 성공하면 랭킹 다시 불러오기 |
| `final/` | 비로그인 안내 "로그인하면 기록이 저장됩니다", 저장 실패 문구 "기록 저장에 실패했어요…", 랭킹 카드 디자인(시안 A), 휴대폰 폭(390px)에서도 가로 스크롤 없음 |

폴더마다 `index.html` · `style.css` · `script.js` · `config.js`와 그림 폴더 `images/`가 있고, 각 폴더는 따로 열어도 실행됩니다.
`index.html`은 `config.js` → Supabase 라이브러리(CDN) → `script.js` 순서로 불러옵니다.

> **테스트 팁:** 주소 끝에 `?seconds=3`을 붙이면 게임이 3초 만에 끝납니다(예: `http://127.0.0.1:5500/final/index.html?seconds=3`). 저장·랭킹을 여러 번 확인할 때 30초를 기다리지 않아도 됩니다.

## 시작 전 준비 (약 10분)

[04-todo-db](../04-todo-db/README.md)의 "시작 전 준비"를 이미 끝냈다면 **같은 Supabase 프로젝트와 Google 로그인 설정을 그대로** 씁니다.

1. [`supabase/schema.sql`](../../supabase/schema.sql)을 이미 실행했다면 `scores` 테이블과 `leaderboard` 뷰가 벌써 있습니다. Supabase 대시보드 **Table Editor**에서 `scores`가 보이는지 확인하세요.
   - 아직 실행하지 않았다면 **SQL Editor → New query**에 `schema.sql` 전체를 붙여 넣고 **Run**.
2. `config.js`에는 04-todo-db에서 쓴 **Project URL과 Publishable key(공개 키)** 를 그대로 넣습니다.
   - ⚠️ **Secret key**(`sb_secret_…`, 예전 이름 `service_role`)는 **절대** 넣지 마세요. 이 키는 자물쇠를 무시합니다.
3. 2일차 `03-mole/final` 폴더를 복사해서 시작합니다(그림 `images/` 포함).

## 단계별 진행

### STEP 0. 점수 테이블 SQL과 자물쇠 정책 (선택, 자물쇠 연습)

`supabase/schema.sql`을 그대로 써도 됩니다. 직접 만들어 보고 싶다면 이렇게 요청하세요.

```text
게임 점수 테이블 scores SQL을 만들어 줘. 열은 id, user_id, player_name(1~40자), score(0~1000), created_at이야.
user_id는 비워 두면 로그인한 사람 id(auth.uid())가 들어가게 해 줘.
create table 바로 다음 줄에 enable row level security를 넣고, 정책은 "누구나 조회, 본인만 추가, 수정·삭제 불가"로 만들어 줘.
수정·삭제 정책은 일부러 만들지 마.
그리고 사용자별 최고 점수 상위 10명을 보여 주는 leaderboard 뷰를 security_invoker = true로 만들어 줘.
```

**나쁜 예:** "점수 저장 테이블 만들어 줘" → 자물쇠가 빠지거나, "모두 허용" 정책이 붙어 남의 점수를 지울 수 있는 테이블이 나올 수 있어요.

**기대 결과**
- `create table public.scores (...)` 바로 아래에 `alter table public.scores enable row level security;`가 있습니다.
- `create policy`는 2개뿐입니다: 조회(`for select to anon, authenticated using (true)`)와 추가(`for insert to authenticated with check (auth.uid() = user_id)`).
- `update`·`delete` 정책이 **없습니다**. 자물쇠의 기본은 "아무도 못 함"이라, 정책이 없으면 본인도 고치거나 지울 수 없어요.

### STEP 1. 두더지 잡기에 Supabase 연결과 Google 로그인

```text
이 두더지 잡기 게임에 Supabase를 연결하고 Google 로그인을 붙이려고 해.
config.js 파일을 만들고 const SUPABASE_URL = "여기에_프로젝트_URL"; const SUPABASE_PUBLISHABLE_KEY = "여기에_공개_키"; 두 줄을 넣어 줘.
index.html은 config.js → supabase-js CDN(https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2) → script.js 순서로 불러와 줘.
config.js 값이 "여기에_…" 그대로면 위쪽에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" 띠를 보여 주고 Supabase에는 요청하지 마. 게임은 그대로 되게 해 줘.
오른쪽 위에 [Google로 로그인] 버튼을 두고, 로그인하면 "이름님"과 [로그아웃]을 보여 줘.
이름은 user_metadata.full_name, 없으면 이메일 @ 앞부분으로 해 줘(playerName 함수로 따로).
signInWithOAuth의 redirectTo는 location.origin + location.pathname, 로그인 상태 변화는 onAuthStateChange로 받아 줘.
```

**기대 결과**
- 값을 넣기 전: 위쪽에 베이지색 안내 띠가 보이고 로그인 버튼은 꺼져 있습니다. 게임은 평소처럼 됩니다.
- `config.js`에 내 값을 넣고 새로고침 → [Google로 로그인] → Google 계정 선택 → 돌아와서 "홍길동님"과 [로그아웃]이 보입니다.
- F12 Console에 빨간 오류가 없습니다.

### STEP 2. 게임이 끝나면 점수 저장 (한 번만!)

```text
게임이 끝나는 순간(상태가 ended로 바뀔 때) 로그인한 사람의 점수를 Supabase scores 테이블에 insert해 줘.
보낼 값은 score와 player_name(playerName 함수 결과)만이야. user_id는 보내지 마, DB가 채워.
한 게임에 딱 한 번만 저장되도록, 이전 상태가 ended가 아니고 지금 상태가 ended일 때만 참인 justEnded(prev, next) 함수를 만들어 써 줘.
로그아웃 상태면 저장하지 마. 저장되면 "기록을 저장했어요!", 실패하면 "기록 저장에 실패했어요."를 종료 화면 아래에 보여 줘.
```

**기대 결과**
- 로그인하고 게임을 끝내면 "기록을 저장했어요!"가 보입니다.
- Supabase **Table Editor → scores**에 한 줄이 생기고, `user_id`가 채워져 있습니다. 한 게임에 **한 줄**이어야 합니다(두 줄이면 저장이 두 번 불린 것).
- **[다시 시작]** 으로 한 판 더 하면 줄이 하나 더 생깁니다.

### STEP 3. 랭킹 TOP 10 보여 주기

```text
게임판 아래에 "랭킹 TOP 10"을 만들어 줘. Supabase의 leaderboard 뷰에서 player_name, best_score를
best_score 큰 순서로 10개 불러와서 "순위 · 이름 · 점수" 목록으로 보여 줘.
랭킹은 로그인하지 않아도 페이지를 열 때 불러와 줘. 점수 저장에 성공하면 랭킹을 다시 불러와 줘.
기록이 없으면 "아직 기록이 없어요"를 보여 줘. 이름은 textContent로 넣어 줘(HTML로 해석하지 않게).
```

**기대 결과**
- 로그아웃 상태에서도 랭킹이 보입니다(옆 사람 기록도 보여요).
- 게임을 끝내면 잠시 뒤 랭킹에 내 이름과 점수가 나타납니다. 같은 사람은 **최고 점수 한 줄**만 나옵니다.

### STEP 4. 비로그인 안내, 실패 문구, 디자인 (final)

```text
로그인하지 않은 상태로 게임이 끝나면 저장 요청은 보내지 말고 "로그인하면 기록이 저장됩니다"를 보여 줘.
저장이 실패하면 "기록 저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 해 보세요."를 빨간 상자로 보여 주고,
게임 화면(종료 화면·최종 점수·다시 시작 버튼)은 그대로 둬. 랭킹을 못 불러오면 "랭킹을 불러오지 못했어요"를 보여 줘.
랭킹은 YU 클래식 디자인 카드로 다듬고 1등은 남색 배지로 강조해 줘.
휴대폰 폭(390px)에서 게임·랭킹 화면 모두 가로 스크롤이 생기지 않게 해 줘.
```

**기대 결과**
- 로그아웃하고 한 판 끝내면 "로그인하면 기록이 저장됩니다"가 보이고, `scores`에 새 줄이 생기지 않습니다.
- 인터넷을 끊고(개발자 도구 Network → Offline) 로그인 상태로 게임을 끝내면 빨간 실패 문구가 보이고, 최종 점수와 [다시 시작]은 그대로입니다.
- 개발자 도구의 휴대폰 화면(390px)에서 옆으로 밀리지 않습니다.

### 보안 기초: 점수는 브라우저가 계산해서 조작을 막을 수 없다

이 게임의 점수는 **수강생 브라우저 안의 `script.js`가 계산**해서 DB로 보냅니다. 그래서 F12 Console에서 이렇게 한 줄만 쳐도 아무 점수나 보낼 수 있어요.

```js
// 로그인한 상태라면 이 요청도 "본인 추가" 정책을 통과한다
await supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY).from("scores").insert({ score: 999, player_name: "조작" });
```

- 자물쇠(RLS)가 막아 주는 것: **비로그인 저장**, **남의 계정(user_id)으로 저장**, **남의 기록 수정·삭제**(정책이 없으니 본인 것도 못 고침), 0~1000 밖의 점수(check 제약).
- 참고: `player_name`(화면에 보이는 이름)은 글자로 보내는 값이라 남의 이름을 흉내 낼 수는 있어요. 막히는 것은 "남의 계정으로 저장"이에요. 그리고 Console로 이름을 바꿔 넣으면 같은 사람이 랭킹에 두 줄로 보일 수 있어요(랭킹은 계정·이름 짝마다 최고 점수를 보여 주기 때문).
- 자물쇠가 막지 못하는 것: **로그인한 사람이 자기 이름으로 가짜 점수를 넣는 것**. 서버는 그 점수가 진짜 게임에서 나왔는지 알 수 없습니다.
- 진짜 서비스에서는 서버가 게임 기록을 직접 검증해야 합니다. 이 실습은 수업용이라 "자물쇠로 지킬 수 있는 것과 없는 것"을 구분하는 데까지만 합니다. **화면에서 막는 것은 보안이 아니다**를 기억하세요.

### STEP 5. 🔒 자물쇠 점검 (마지막 단계, 꼭!)

1. Supabase 대시보드 **Table Editor**에서 `scores` 옆에 **RLS disabled / Unrestricted** 같은 경고가 없는지 봅니다.
2. **SQL Editor**에서 [`supabase/check.sql`](../../supabase/check.sql)을 실행합니다.

   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public';
   ```

3. 나온 **모든 행의 `rowsecurity`가 `true`**여야 통과입니다(`todos`, `scores` 둘 다). `leaderboard`는 테이블이 아니라 뷰라서 목록에 나오지 않는 게 정상입니다.
   - `false`가 있으면 그 테이블은 자물쇠가 열린 상태입니다. `alter table public.테이블이름 enable row level security;`로 잠그고 필요한 정책을 추가하세요.
4. (확인) 로그아웃 상태로 게임을 끝냈을 때 `scores`에 줄이 안 생겼는지, Table Editor에서 남의 점수 줄을 앱으로 고칠 방법이 없는지 다시 봅니다.

## 막혔을 때

**1. 게임을 끝냈는데 "기록 저장에 실패했어요"가 떠요**
- F12 Console·Network에서 `scores` 요청의 응답을 봅니다.
  - `401`·`42501`·`row-level security`: 로그인이 풀렸거나, insert에 `user_id`를 직접 넣어 남의 id가 들어간 경우입니다. 다시 로그인하고, insert에는 `score`·`player_name`만 보내세요.
  - `404`(`relation "public.scores" does not exist`): `schema.sql`을 아직 실행하지 않았습니다.
  - `400`·`23514`(check 제약): 이름이 비었거나 40자를 넘었거나, 점수가 0~1000 밖입니다. `playerName` 함수가 1~40자로 잘라 주는지 보세요.

**2. 한 판에 점수가 두 줄씩 저장돼요**
- 저장을 "매초 도는 타이머 안에서 `status === "ended"`면 저장"으로 만들면, 타이머를 멈추기 전에 한 번 더 불릴 수 있어요.
- `justEnded(이전 상태, 지금 상태)`처럼 **ended로 바뀌는 순간**에만 저장하고, 그때 `clearInterval`로 타이머를 멈추게 해 달라고 요청하세요.

**3. 랭킹이 비어 있거나 "랭킹을 불러오지 못했어요"가 떠요**
- `leaderboard` 뷰가 없으면 404입니다. `schema.sql`의 3) 랭킹 부분까지 실행했는지 확인하세요.
- 로그아웃 상태에서만 안 보이면 `grant select on public.leaderboard to anon, authenticated;`와 scores의 "누구나 조회" 정책이 있는지 봅니다.

**4. 로그인하고 돌아오면 `localhost` 연결 오류, `redirect_uri_mismatch`가 떠요**
- 04-todo-db README의 [막혔을 때](../04-todo-db/README.md#막혔을-때) 1~4번과 같은 원인입니다. Live Server 주소(`http://127.0.0.1:5500`)와 Supabase **Redirect URLs**를 맞추세요.

**강사 예비 프로젝트로 합류하기:** Supabase·Google 설정이 시간 안에 끝나지 않으면, 강사가 화면에 띄워 주는 **예비 프로젝트의 Project URL과 공개 키**로 `config.js` 두 값만 바꾸세요. 내 프로젝트 설정은 쉬는 시간에 마저 합니다.

**체크포인트로 합류하기:** 코드가 너무 꼬였다면 지금 단계의 폴더(예: `step-2/`)를 통째로 복사해 내 작업 폴더에 덮어쓰세요. 이때 **내 `config.js`는 따로 백업해 두었다가 다시 덮어쓰세요**(체크포인트의 `config.js`는 자리표시 값입니다).
