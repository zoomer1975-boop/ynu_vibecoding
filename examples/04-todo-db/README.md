# 04-todo-db: To-Do DB 저장 + Google 로그인

3일차 실습입니다. 1일차에 만든 To-Do 앱에 Google 로그인을 붙이고, 할 일을 Supabase DB에 저장합니다.

- 로그인한 사람마다 **자기 할 일만** 보입니다. 새로고침하거나 다시 로그인해도 남아 있어요.
- 남의 할 일이 안 보이는 건 화면 코드 덕분이 아닙니다. DB의 **자물쇠(RLS)** 덕분이에요. 그래서 마지막에 자물쇠를 꼭 점검합니다.
- 빌드 과정이 없습니다. 다만 Google 로그인은 `file://`로 열면 동작하지 않으니 **VS Code Live Server**(`http://127.0.0.1:5500`)로 여세요.

## 체크포인트

| 폴더 | 이 단계에서 되는 것 |
|---|---|
| `step-1/` | `config.js`에 Supabase 주소·공개 키 넣기. 값이 자리표시 그대로면 위쪽에 안내 띠. 할 일은 아직 메모리 |
| `step-2/` | Google 로그인·로그아웃, 로그인한 사람 이름 표시. 로그아웃 상태에서는 목록 대신 로그인 버튼 |
| `step-3/` | 내 할 일을 DB에서 불러오고, 추가하면 DB에 저장(새로고침해도 남음) |
| `final/` | 완료 체크·삭제도 DB에 저장, 실패하면 오류 문구, 남은 개수, 휴대폰 폭(390px)에서도 가로 스크롤 없음 |

폴더마다 `index.html` · `style.css` · `script.js` · `config.js`가 있고, 각 폴더는 따로 열어도 실행됩니다.
`index.html`은 `config.js` → Supabase 라이브러리(CDN) → `script.js` 순서로 불러옵니다.

## 시작 전 준비 (약 20분)

### 1. Supabase 프로젝트와 테이블

1. [supabase.com](https://supabase.com)에 로그인 → **New project**. 이름은 `vibe-todo`처럼 짓고, DB 비밀번호는 따로 적어 둡니다.
2. 왼쪽 메뉴 **SQL Editor** → **New query**.
3. 저장소의 [`supabase/schema.sql`](../../supabase/schema.sql) 내용을 **전부** 복사해 붙여 넣고 **Run**.
   - 할 일 테이블 `todos`가 만들어지고, 만든 바로 다음 줄에서 자물쇠(RLS)가 잠깁니다.
   - 정책은 "로그인한 본인 행만 조회·추가·수정·삭제"입니다.
   - 같은 SQL을 다시 실행하면 `already exists` 오류가 납니다. 이미 만들어졌다는 뜻이니 넘어가세요.
4. **Settings → API Keys**에서(Project URL은 **Connect** 버튼이나 Settings → Data API에서도 볼 수 있어요) 두 값을 복사합니다.
   - **Project URL**: `https://<프로젝트>.supabase.co`
   - **Publishable key**(공개 키, `sb_publishable_…`로 시작) — 예전 이름은 `anon` key. 공개돼도 되는 키예요. 데이터는 RLS가 지킵니다.
   - ⚠️ **Secret key**(`sb_secret_…`, 예전 이름 `service_role`)는 **절대** 복사하지 마세요. 이 키는 자물쇠를 무시합니다.

### 2. Google 로그인 설정 체크리스트 (화면 단위)

**Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com))
- [ ] 위쪽 프로젝트 선택 → **새 프로젝트** 만들기(결제 계정은 필요 없습니다).
- [ ] **API 및 서비스 → OAuth 동의 화면**(Google 인증 플랫폼): 앱 이름·지원 이메일을 넣고, 대상은 **외부**. 범위는 기본(이메일·프로필·openid)만 둡니다.
- [ ] **API 및 서비스 → 사용자 인증 정보 → 사용자 인증 정보 만들기 → OAuth 클라이언트 ID**, 유형 **웹 애플리케이션**.
- [ ] **승인된 리디렉션 URI**에 `https://<프로젝트>.supabase.co/auth/v1/callback` 추가 → 만들기.
- [ ] 화면에 나온 **클라이언트 ID**와 **클라이언트 보안 비밀번호**를 복사합니다(이 두 값은 Supabase 대시보드에만 넣고, 코드에는 넣지 않습니다).

**Supabase 대시보드**
- [ ] **Authentication → Sign In / Providers → Google**: 켜고, 위의 클라이언트 ID·보안 비밀번호를 붙여 넣고 저장.
- [ ] **Authentication → URL Configuration**
  - **Site URL**: 내 GitHub Pages 주소 `https://<아이디>.github.io/<저장소>/` (아직 배포 전이면 `http://127.0.0.1:5500`)
  - **Redirect URLs**에 두 줄 추가: `http://127.0.0.1:5500/**`, `https://<아이디>.github.io/<저장소>/**`

> 코드는 로그인 뒤 돌아올 주소를 **지금 보고 있는 페이지 주소**(`location.origin + location.pathname`)로 보냅니다. 그래서 같은 코드가 로컬과 GitHub Pages 양쪽에서 동작해요. 그 주소가 Redirect URLs 목록에 있어야 합니다.

## 단계별 진행

### STEP 0. 테이블 SQL을 직접 만들어 보기 (선택, 자물쇠 연습)

`supabase/schema.sql`을 그대로 써도 됩니다. 직접 만들어 보고 싶다면 이렇게 요청하세요.

```text
할 일 테이블 SQL을 만들어 줘. 열은 id, user_id, content, done, created_at이야.
user_id는 비워 두면 로그인한 사람 id(auth.uid())가 들어가게 해 줘.
RLS를 켜고 본인 행만 조회·추가·수정·삭제하는 정책도 함께 만들어 줘.
create table 바로 다음 줄에 enable row level security를 넣어 줘.
```

**나쁜 예:** "할 일 테이블 SQL 만들어 줘" → 자물쇠가 빠진 테이블이 나올 수 있어요. 자물쇠가 열린 테이블은 공개 키만 있으면 누구나 지울 수 있는 테이블입니다.

**기대 결과:** `create table public.todos (...)` 바로 아래에 `alter table public.todos enable row level security;`가 있고, `create policy`가 4개(조회·추가·수정·삭제) 있습니다.

### STEP 1. Supabase 연결과 config.js

1일차 `02-todo/final` 폴더를 복사해서 시작합니다.

```text
이 To-Do 앱에 Supabase를 연결하려고 해. config.js 파일을 새로 만들고
const SUPABASE_URL = "여기에_프로젝트_URL"; const SUPABASE_PUBLISHABLE_KEY = "여기에_공개_키"; 두 줄을 넣어 줘.
index.html은 config.js → supabase-js CDN(https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2) → script.js 순서로 불러와 줘.
config.js 값이 아직 "여기에_…" 그대로면 화면 위쪽에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" 띠를 보여 주고,
Supabase에는 아무 요청도 보내지 마. 자리표시인지 검사하는 건 isPlaceholderConfig(url, key) 함수로 따로 만들어 줘.
```

**기대 결과**
- 값을 넣기 전: 위쪽에 베이지색 안내 띠가 보입니다. 할 일 목록은 1일차처럼 메모리에서 동작합니다.
- `config.js`에 내 Project URL과 공개 키를 넣고 새로고침: 안내 띠가 사라지고 "Supabase 연결 준비 완료!"가 보입니다.
- F12 Console에 빨간 오류가 없습니다.

### STEP 2. Google 로그인·로그아웃과 이름 표시

```text
Supabase Auth로 Google 로그인을 붙여 줘. signInWithOAuth의 redirectTo는 location.origin + location.pathname으로 해 줘.
로그인하면 오른쪽 위에 "이름님"과 [로그아웃] 버튼을 보여 줘. 이름은 user_metadata.full_name, 없으면 이메일 @ 앞부분.
로그아웃 상태에서는 할 일 목록을 숨기고 [Google로 로그인] 버튼만 보여 줘. 로그인 상태 변화는 onAuthStateChange로 받아 줘.
```

**기대 결과**
- 처음에는 목록 대신 "Google로 로그인" 버튼이 보입니다.
- 버튼을 누르면 Google 계정 선택 화면 → 다시 이 페이지로 돌아와 "홍길동님"과 [로그아웃]이 보입니다.
- [로그아웃]을 누르면 다시 로그인 버튼 화면이 됩니다. (할 일은 아직 새로고침하면 사라져요.)

### STEP 3. 할 일 불러오기·추가를 DB로

```text
할 일을 Supabase의 todos 테이블에 저장해 줘. 열은 id, content, done, created_at이고 user_id는 DB가 채워.
로그인하면 내 할 일을 created_at 순서로 불러오고, [추가]하면 insert한 뒤 저장된 행을 목록에 붙여 줘.
insert할 때 user_id는 보내지 마. 빈 입력·공백 입력은 isValidTodo로 막아서 요청하지 않게 해 줘.
```

**기대 결과**
- 할 일을 추가하고 **새로고침**해도 그대로 남습니다.
- Supabase 대시보드 **Table Editor → todos**에 방금 적은 행이 보이고, `user_id`가 채워져 있습니다.

### STEP 4. 완료·삭제 저장, 오류 문구, 디자인 (final)

```text
완료 체크는 update로 done을, [삭제]는 delete로 DB에 저장해 줘. 성공한 뒤에만 화면을 바꿔 줘.
불러오기나 저장이 실패하면 목록 아래에 빨간 오류 문구를 보여 줘(예: "저장에 실패했어요. 인터넷 연결과 로그인 상태를 확인하고 다시 시도해 주세요.").
실패하면 입력한 글자는 지우지 마. 남은 할 일 개수를 보여 주고, YU 클래식 디자인을 유지해 줘.
휴대폰 폭(390px)에서 로그인 화면·목록 화면 모두 가로 스크롤이 생기지 않게 해 줘.
```

**기대 결과**
- 체크·삭제 뒤 새로고침해도 상태가 유지됩니다.
- 다른 Google 계정으로 로그인하면 내 할 일이 보이지 않습니다(옆 사람과 서로 확인해 보세요).
- 인터넷을 끊고(개발자 도구 Network → Offline) 추가하면 빨간 오류 문구가 보이고, 입력한 글자는 남아 있습니다.

### STEP 5. 🔒 자물쇠 점검 (마지막 단계, 꼭!)

1. Supabase 대시보드 **Table Editor**에서 `todos` 옆에 **RLS disabled / Unrestricted** 같은 경고가 없는지 봅니다.
2. **SQL Editor**에서 [`supabase/check.sql`](../../supabase/check.sql)을 실행합니다.

   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public';
   ```

3. 나온 **모든 행의 `rowsecurity`가 `true`**여야 통과입니다.
   - `false`가 있으면 그 테이블은 자물쇠가 열린 상태입니다. `alter table public.테이블이름 enable row level security;`로 잠그고 필요한 정책을 추가하세요.
   - 잠갔는데 앱에서 할 일이 안 보이면 정책이 없는 겁니다. 자물쇠의 기본은 "아무도 접근 못 함"이에요.

## 막혔을 때

**1. 로그인 후 `localhost`로 돌아가서 "사이트에 연결할 수 없음"이 떠요 (localhost ↔ 127.0.0.1 혼용)**
- 브라우저는 `localhost`와 `127.0.0.1`을 서로 다른 주소로 봅니다. 하나로 통일하세요.
- Live Server 주소(`http://127.0.0.1:5500`)로 열고, Supabase **Redirect URLs**에 `http://127.0.0.1:5500/**`가 있는지 확인합니다. Site URL이 `localhost`로 되어 있으면 Redirect URLs에 없는 주소일 때 그쪽으로 돌아갑니다.

**2. GitHub Pages에서 로그인하면 엉뚱한 주소(404)로 돌아가요 (저장소 경로 누락)**
- GitHub Pages 주소에는 저장소 이름이 붙습니다: `https://<아이디>.github.io/<저장소>/`.
- Redirect URLs에 `https://<아이디>.github.io/**`만 넣었거나 `/<저장소>/`를 빠뜨리지 않았는지 보세요. `https://<아이디>.github.io/<저장소>/**`로 넣습니다.

**3. Google 화면에 `Error 400: redirect_uri_mismatch`가 떠요**
- Google Cloud의 **승인된 리디렉션 URI**에 `https://<프로젝트>.supabase.co/auth/v1/callback`이 정확히 있어야 합니다(끝에 `/` 없이, `https`).
- 내 앱 주소(127.0.0.1, github.io)를 넣는 곳이 아닙니다. 앱 주소는 Supabase Redirect URLs에 넣습니다.
- 고친 뒤 몇 분 걸릴 수 있으니 잠시 기다렸다 다시 시도하세요.

**4. 로그인 버튼을 눌러도 안 되거나 "file:// 로 연 페이지에서는 로그인할 수 없어요"가 보여요**
- 탐색기에서 `index.html`을 더블클릭하면 주소가 `file:///C:/...`가 됩니다. 이 주소로는 Google에서 돌아올 수 없어요.
- VS Code에서 `index.html` 오른쪽 클릭 → **Open with Live Server**로 여세요.

**5. 안내 띠가 안 사라져요 / 목록이 비어 있고 Console에 401·404가 보여요**
- `config.js` 두 값의 따옴표 안에 정확히 붙여 넣었는지, 앞뒤 공백이나 `<>`가 남지 않았는지 보세요. 주소는 `https://`로 시작해야 합니다.
- 404(`relation "public.todos" does not exist`)면 `schema.sql`을 아직 실행하지 않은 것입니다.
- 401·403(권한 오류)이면 `schema.sql`의 `grant ... to authenticated` 줄까지 실행했는지 확인하세요.

**강사 예비 프로젝트로 합류하기:** Supabase·Google 설정이 시간 안에 끝나지 않으면, 강사가 화면에 띄워 주는 **예비 프로젝트의 Project URL과 공개 키**로 `config.js` 두 값만 바꾸세요. 로그인·저장이 바로 동작해서 다음 단계를 이어 갈 수 있습니다. 내 프로젝트 설정은 쉬는 시간에 마저 하고, 그때 다시 내 값으로 바꾸면 됩니다.

**체크포인트로 합류하기:** 코드가 너무 꼬였다면 지금 단계의 폴더(예: `step-3/`)를 통째로 복사해 내 작업 폴더에 덮어쓰세요. 이때 **내 `config.js`는 따로 백업해 두었다가 다시 덮어쓰세요**(체크포인트의 `config.js`는 자리표시 값입니다).
