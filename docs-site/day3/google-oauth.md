---
title: "Google OAuth"
---

# Google OAuth

**3일차 · 데이터베이스, 로그인, 보안** · 배정 시간 1시간 30분

## 학습 목표

- Google 계정으로 로그인하고 로그아웃하는 기능을 붙인다
- 로그인한 사람의 이름을 화면에 보여 준다

## 목표와 시간

1일차 To-Do 앱에 Supabase를 연결하고 **Google 로그인**을 붙입니다. 로그인이 있어야 DB가 "이 데이터는 누구 것인지" 알 수 있고, 자물쇠의 정책도 로그인한 사람의 id로 판단합니다. 설정할 곳이 많아 가장 많이 막히는 차시입니다. 체크리스트를 한 칸씩 채우세요.

| 순서 | 시간(대략) | 할 일 |
|---|---|---|
| 준비 1 | 15분 | Supabase 프로젝트 만들기, `schema.sql` 실행, 주소·공개 키 복사 |
| 준비 2 | 25분 | Google Cloud·Supabase 로그인 설정(체크리스트) |
| STEP 1 | 20분 | To-Do 앱에 Supabase 연결(`config.js`) |
| STEP 2 | 30분 | Google 로그인·로그아웃, 이름 표시 |

이 차시는 강의 예제 `examples/04-todo-db/`의 STEP 1~2입니다. STEP 3부터는 [To-Do DB](/day3/todo-db) 차시에서 이어 갑니다.

## Google 로그인은 이렇게 흘러가요

```text
① 내 페이지에서 [Google로 로그인] 클릭
        ↓
② Google 계정 선택 화면 (accounts.google.com)
        ↓  Google이 Supabase에 "이 사람 맞아요"
③ Supabase (https://<프로젝트>.supabase.co/auth/v1/callback)
        ↓  Supabase가 내 페이지로 돌려보냄
④ 다시 내 페이지 → "김영남님"과 [로그아웃]
```

주소가 두 번 바뀝니다. 그래서 **Google에는 Supabase 주소**를, **Supabase에는 내 페이지 주소**를 등록합니다.

| 어디에 | 칸 이름 | 넣을 값 |
|---|---|---|
| Google Cloud | 승인된 리디렉션 URI | `https://<프로젝트>.supabase.co/auth/v1/callback` |
| Supabase | Site URL | `https://<아이디>.github.io/<저장소>/` (배포 전이면 `http://127.0.0.1:5500`) |
| Supabase | Redirect URLs | `http://127.0.0.1:5500/**` 와 `https://<아이디>.github.io/<저장소>/**` (배포한 저장소마다 한 줄) |

## 준비 1. Supabase 프로젝트와 테이블

1. [supabase.com](https://supabase.com)에 로그인 → **New project**. 이름은 `vibe-todo`처럼 짓고, DB 비밀번호는 따로 적어 둡니다.
2. 왼쪽 메뉴 **SQL Editor** → **New query**.
3. 강의 저장소의 `supabase/schema.sql` 내용을 **전부** 복사해 붙여 넣고 **Run**.
   - 할 일 `todos`, 점수 `scores` 테이블과 랭킹 `leaderboard`가 만들어집니다. 테이블마다 만든 바로 다음 줄에서 자물쇠(RLS)가 잠깁니다.
   - 같은 SQL을 다시 실행하면 `already exists` 오류가 납니다. 이미 만들어졌다는 뜻이니 넘어가세요.
4. **Settings → API Keys**에서(Project URL은 **Connect** 버튼이나 Settings → Data API에서도 볼 수 있어요) 두 값을 복사해 메모장에 둡니다.
   - **Project URL**: `https://<프로젝트>.supabase.co`
   - **Publishable key**(공개 키, `sb_publishable_…`로 시작) — 예전 이름은 `anon` key
   - ⚠️ **Secret key**(`sb_secret_…`, 예전 이름 `service_role`)는 **절대** 복사하지 않습니다. 이 키는 자물쇠를 무시합니다.

::: details supabase/schema.sql 전체 보기
<<< @/../supabase/schema.sql
:::

## 준비 2. 로그인 설정 체크리스트 (화면 단위)

Google 화면의 메뉴 이름은 가끔 바뀝니다. 이름이 조금 다르면 비슷한 메뉴를 찾고, 못 찾으면 강사를 부르세요.

**Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com))

- [ ] **화면 1 — 프로젝트:** 위쪽 프로젝트 선택 → **새 프로젝트** 만들기. 결제 계정은 필요 없습니다.
- [ ] **화면 2 — OAuth 동의 화면:** **API 및 서비스 → OAuth 동의 화면**(Google 인증 플랫폼). 앱 이름·지원 이메일을 넣고, 대상은 **외부**. 범위는 기본(이메일·프로필·openid)만 둡니다.
- [ ] **화면 3 — 클라이언트 만들기:** **API 및 서비스 → 사용자 인증 정보 → 사용자 인증 정보 만들기 → OAuth 클라이언트 ID**, 유형 **웹 애플리케이션**.
- [ ] **화면 3 — 리디렉션 URI:** **승인된 리디렉션 URI**에 `https://<프로젝트>.supabase.co/auth/v1/callback` 추가 → **만들기**.
- [ ] **화면 4 — 값 복사:** 화면에 나온 **클라이언트 ID**와 **클라이언트 보안 비밀번호**를 복사합니다. 이 두 값은 Supabase 대시보드에만 넣고, 코드·채팅에는 넣지 않습니다.

**Supabase 대시보드**

- [ ] **화면 5 — Google 켜기:** **Authentication → Sign In / Providers → Google**을 켜고, 위의 클라이언트 ID·보안 비밀번호를 붙여 넣고 **Save**.
- [ ] **화면 6 — 주소 등록:** **Authentication → URL Configuration**
  - **Site URL**: 내 배포 주소 `https://<아이디>.github.io/<저장소>/` (아직 배포 전이면 `http://127.0.0.1:5500`)
  - **Redirect URLs**에 `http://127.0.0.1:5500/**`, `https://<아이디>.github.io/<저장소>/**` 추가 → 저장

::: tip 시간 안에 설정이 안 끝나면
강사가 화면에 띄워 주는 **예비 프로젝트의 Project URL과 공개 키**로 아래 STEP 1의 `config.js` 두 값만 바꾸면 로그인이 바로 됩니다. 내 프로젝트 설정은 쉬는 시간에 마저 하고, 그때 내 값으로 다시 바꿉니다.
:::

## STEP 1. Supabase 연결과 config.js

1일차 `my-todo` 폴더(또는 강의 예제 `examples/02-todo/final/`)를 복사한 새 폴더(예: `C:\vibe\my-todo-db`)에서 시작합니다.

**Claude Code에 이렇게 입력**

```text
이 To-Do 앱에 Supabase를 연결하려고 해. config.js 파일을 새로 만들고
const SUPABASE_URL = "여기에_프로젝트_URL"; const SUPABASE_PUBLISHABLE_KEY = "여기에_공개_키"; 두 줄을 넣어 줘.
index.html은 config.js → supabase-js CDN(https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2) → script.js 순서로 불러와 줘.
config.js 값이 아직 "여기에_…" 그대로면 화면 위쪽에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" 띠를 보여 주고,
Supabase에는 아무 요청도 보내지 마. 자리표시인지 검사하는 건 isPlaceholderConfig(url, key) 함수로 따로 만들어 줘.
```

만들어진 `config.js`는 체크포인트와 같은 모양이어야 합니다.

<<< @/../examples/04-todo-db/final/config.js

**기대 결과**

값을 넣기 전: 위쪽에 베이지색 안내 띠가 보입니다. 할 일 목록은 1일차처럼 메모리에서 동작합니다.

![STEP 1 기대 결과(값 넣기 전): config.js에 Supabase 주소와 공개 키를 넣어 주세요 안내 띠](/captures/todo-db-step-1-banner.png)

`config.js`의 따옴표 안에 내 Project URL과 공개 키를 붙여 넣고 새로고침: 안내 띠가 사라지고 "Supabase 연결 준비 완료!"가 보입니다. `F12` Console에 빨간 오류가 없어야 합니다.

![STEP 1 기대 결과(값 넣은 뒤): 안내 띠 없이 Supabase 연결 준비 완료](/captures/todo-db-step-1-ready.png)

::: warning 옆 사람과 서로 확인
`config.js`에 넣은 키가 **Publishable key(공개 키)** 인지 확인합니다. `service_role`·`secret`이 보이면 바로 지우세요.
:::

## STEP 2. Google 로그인·로그아웃과 이름 표시

**반드시 Live Server로 엽니다.** VS Code에서 `index.html` 오른쪽 클릭 → **Open with Live Server**. 주소가 `http://127.0.0.1:5500/…`이어야 합니다.

**Claude Code에 이렇게 입력**

```text
Supabase Auth로 Google 로그인을 붙여 줘. signInWithOAuth의 redirectTo는 location.origin + location.pathname으로 해 줘.
로그인하면 오른쪽 위에 "이름님"과 [로그아웃] 버튼을 보여 줘. 이름은 user_metadata.full_name, 없으면 이메일 @ 앞부분.
로그아웃 상태에서는 할 일 목록을 숨기고 [Google로 로그인] 버튼만 보여 줘. 로그인 상태 변화는 onAuthStateChange로 받아 줘.
```

**기대 결과**

처음에는 목록 대신 [Google로 로그인] 버튼이 보입니다.

![STEP 2 기대 결과(로그아웃 상태): 목록 대신 Google로 로그인 버튼](/captures/todo-db-step-2-login.png)

버튼을 누르면 Google 계정 선택 화면 → 다시 이 페이지로 돌아와 "이름님"과 [로그아웃]이 보입니다. [로그아웃]을 누르면 다시 로그인 버튼 화면이 됩니다. 할 일은 아직 새로고침하면 사라집니다(다음 [To-Do DB](/day3/todo-db) 차시에 DB로 옮깁니다).

![STEP 2 기대 결과(로그인 상태): 김영남님과 로그아웃 버튼, 할 일 목록](/captures/todo-db-step-2-loggedin.png)

::: info redirectTo를 "지금 보고 있는 주소"로 하는 이유
로그인 뒤 돌아올 주소를 `location.origin + location.pathname`(지금 페이지 주소)으로 정하면 같은 코드가 로컬(`127.0.0.1:5500`)과 GitHub Pages 양쪽에서 동작합니다. 대신 그 두 주소가 모두 Supabase **Redirect URLs**에 있어야 합니다.
:::

**한 바퀴 확인:** 로그인 → 이름 표시 → 로그아웃 → 다시 로그인 버튼. 여기까지 되면 이 차시 완료입니다. 배포 주소에서도 확인하려면 이 폴더를 GitHub에 올리고 Pages를 켠 뒤([배포](/day2/deploy)), 그 주소를 Redirect URLs에 추가합니다.

## 체크포인트 폴더

강의 예제 저장소의 `examples/04-todo-db/` 아래에 있습니다. 폴더마다 `index.html` · `style.css` · `script.js` · `config.js`가 있습니다.

| 폴더 | 이 폴더를 열면 |
|---|---|
| `step-1/` | `config.js` 연결, 값이 자리표시면 안내 띠. 할 일은 메모리 |
| `step-2/` | Google 로그인·로그아웃, 이름 표시. 로그아웃이면 로그인 버튼만 |

**합류하는 법:** 코드가 꼬였다면 지금 단계 폴더를 통째로 복사해 내 폴더에 덮어씁니다. 이때 **내 `config.js`는 따로 백업했다가 다시 덮어쓰세요**(체크포인트의 `config.js`는 자리표시 값입니다).

## 막혔을 때 — 대표 오류 4가지

::: tip 막혔나요? ① 로그인 후 localhost로 돌아가서 "사이트에 연결할 수 없음"이 떠요 (localhost ↔ 127.0.0.1)
- 브라우저는 `localhost`와 `127.0.0.1`을 **서로 다른 주소**로 봅니다. 하나로 통일하세요.
- Live Server 주소(`http://127.0.0.1:5500`)로 열고, Supabase **Redirect URLs**에 `http://127.0.0.1:5500/**`가 있는지 확인합니다.
- 돌아갈 주소가 Redirect URLs에 없으면 Supabase는 **Site URL**로 보냅니다. Site URL이 `localhost`로 되어 있으면 그쪽으로 가 버립니다.
:::

::: tip 막혔나요? ② GitHub Pages에서 로그인하면 엉뚱한 주소(404)로 돌아가요 (저장소 경로 누락)
- GitHub Pages 주소에는 저장소 이름이 붙습니다: `https://<아이디>.github.io/<저장소>/`
- Redirect URLs에 `https://<아이디>.github.io/**`만 넣었거나 `/<저장소>/`를 빠뜨리지 않았는지 봅니다. `https://<아이디>.github.io/<저장소>/**`로 넣습니다.
- Site URL에도 `/<저장소>/`까지 넣습니다.
:::

::: tip 막혔나요? ③ Google 화면에 "Error 400: redirect_uri_mismatch"가 떠요
- Google Cloud의 **승인된 리디렉션 URI**에 `https://<프로젝트>.supabase.co/auth/v1/callback`이 **정확히** 있어야 합니다(`https`, 끝에 `/` 없이).
- 여기는 내 앱 주소(127.0.0.1, github.io)를 넣는 곳이 **아닙니다**. 앱 주소는 Supabase Redirect URLs에 넣습니다.
- 고친 뒤 반영까지 몇 분 걸릴 수 있으니 잠시 기다렸다 다시 시도합니다.
:::

::: tip 막혔나요? ④ 로그인 버튼을 눌러도 돌아오지 못해요 (file://로 열었음)
- 탐색기에서 `index.html`을 더블클릭하면 주소가 `file:///C:/...`가 됩니다. 이 주소로는 Google에서 돌아올 수 없습니다. 완성본은 "file:// 로 연 페이지에서는 로그인할 수 없어요" 문구를 보여 줍니다.
- VS Code에서 `index.html` 오른쪽 클릭 → **Open with Live Server**로 다시 엽니다.
:::

::: tip 막혔나요? 안내 띠가 안 사라지거나 Console에 401·404가 보여요
- `config.js` 두 값을 따옴표 안에 정확히 붙여 넣었는지, 앞뒤 공백이나 `<>`가 남지 않았는지 봅니다. 주소는 `https://`로 시작해야 합니다.
- 그래도 안 되면 강사가 띄운 **예비 프로젝트 주소·공개 키**로 `config.js` 두 값만 바꿔 먼저 합류합니다. 내 프로젝트 설정은 쉬는 시간에 마저 합니다.
:::

## 다 했는지 확인

- [ ] Live Server 주소(`127.0.0.1:5500`)에서 로그인 → 이름 표시 → 로그아웃이 된다
- [ ] `config.js`에는 주소와 **공개 키**만 있다
- [ ] Google 리디렉션 URI와 Supabase Redirect URLs를 표대로 넣었다
