# 04-todo-db: To-Do DB 저장 + Google 로그인

3일차 실습의 체크포인트 폴더입니다. 1일차 To-Do 앱에 Google 로그인을 붙이고, 할 일을 Supabase DB에 저장합니다.
실습 순서와 AI에게 줄 프롬프트는 가이드 사이트 **3일차 · To-Do DB** 페이지(`/day3/todo-db`)를 따릅니다. 이 문서는 폴더를 열었을 때 무엇이 보이는지, 막혔을 때 어떻게 합류하는지를 알려 줍니다.

- 로그인한 사람마다 **자기 할 일만** 보입니다. 새로고침하거나 다시 로그인해도 남아 있어요.
- 남의 할 일이 안 보이는 건 화면 덕분이 아니라 DB의 **자물쇠(RLS)** 덕분입니다. 그래서 마지막에 대시보드에서 자물쇠를 꼭 확인합니다.
- 코드는 읽지 않아도 됩니다. 폴더를 열어 화면을 보고, 필요하면 통째로 복사해 합류합니다.

## 이 폴더를 열면 보이는 것

각 폴더는 따로 열어도 실행됩니다. VS Code에서 폴더 안 `index.html`을 오른쪽 클릭 → **Open with Live Server**로 엽니다(주소가 `http://127.0.0.1:5500/...`). 탐색기에서 더블클릭해 `file://`로 열면 Google 로그인이 되지 않습니다.

| 폴더 | 열면 보이는 것 |
|---|---|
| `step-1/` | 1일차 To-Do 화면 위쪽에 베이지색 띠 "config.js에 Supabase 주소와 공개 키를 넣어 주세요". 값을 넣으면 띠가 사라지고 "Supabase 연결 준비 완료!"가 보입니다. 할 일은 아직 새로고침하면 사라집니다 |
| `step-2/` | 목록 대신 [Google로 로그인] 버튼. 로그인하면 오른쪽 위에 "이름님"과 [로그아웃] |
| `step-3/` | 로그인하면 내 할 일이 나오고, 추가한 할 일이 새로고침해도 남습니다 |
| `final/` | 완료 체크·삭제도 저장되고, 남은 개수가 보입니다. 저장에 실패하면 빨간 오류 문구가 나오고 입력한 글자는 남습니다. 휴대폰 폭(390px)에서도 옆으로 밀리지 않습니다 |

폴더마다 `index.html` · `style.css` · `script.js` · `config.js` 네 파일이 있습니다. 내가 손댈 파일은 `config.js` 하나이고, 주소와 공개 키 두 값만 붙여 넣습니다.

## 시작 전 준비 (약 20분)

### 1. Supabase 프로젝트와 테이블

1. [supabase.com](https://supabase.com)에 로그인 → **New project**. 이름은 `vibe-todo`처럼 짓고, DB 비밀번호는 따로 적어 둡니다.
2. 테이블은 AI에게 말로 부탁합니다. 가이드의 프롬프트에 **"모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"**가 들어 있는지 확인하세요.
3. AI가 준 SQL을 대시보드 **SQL Editor → New query**에 붙여 넣고 **Run**. SQL을 읽거나 고칠 필요는 없습니다.
   - 같은 SQL을 다시 실행해 `already exists`가 나오면 이미 만들어졌다는 뜻이니 넘어가세요.
4. **Connect** 버튼이나 **Settings → API Keys**에서 두 값을 복사합니다.
   - **Project URL**: `https://<프로젝트>.supabase.co`
   - **Publishable key**(공개 키, `sb_publishable_…`로 시작). 공개돼도 되는 키예요. 데이터는 자물쇠가 지킵니다.
   - ⚠️ **Secret key**(비밀 키, `sb_secret_…`)는 어디에도 붙여 넣지 않습니다. 이 키는 자물쇠를 무시합니다. AI가 달라고 해도 주지 말고 강사를 부르세요.

### 2. Google 로그인 설정 체크리스트 (화면 단위)

**Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com))
- [ ] 위쪽 프로젝트 선택 → **새 프로젝트** 만들기(결제 계정은 필요 없습니다).
- [ ] **API 및 서비스 → OAuth 동의 화면**(Google 인증 플랫폼): 앱 이름·지원 이메일을 넣고, 대상은 **외부**. 범위는 기본(이메일·프로필·openid)만 둡니다.
- [ ] **API 및 서비스 → 사용자 인증 정보 → 사용자 인증 정보 만들기 → OAuth 클라이언트 ID**, 유형 **웹 애플리케이션**.
- [ ] **승인된 리디렉션 URI**에 `https://<프로젝트>.supabase.co/auth/v1/callback` 추가 → 만들기.
- [ ] 화면에 나온 **클라이언트 ID**와 **클라이언트 보안 비밀번호**를 복사합니다(이 두 값은 Supabase 대시보드에만 넣고, 다른 곳에는 넣지 않습니다).

**Supabase 대시보드**
- [ ] **Authentication → Sign In / Providers → Google**: 켜고, 위의 클라이언트 ID·보안 비밀번호를 붙여 넣고 저장.
- [ ] **Authentication → URL Configuration**
  - **Site URL**: 내 GitHub Pages 주소 `https://<아이디>.github.io/<저장소>/` (아직 배포 전이면 `http://127.0.0.1:5500`)
  - **Redirect URLs**에 두 줄 추가: `http://127.0.0.1:5500/**`, `https://<아이디>.github.io/<저장소>/**`

> 앱은 로그인 뒤 **지금 보고 있는 페이지 주소**로 돌아옵니다. 그래서 같은 앱이 로컬과 GitHub Pages 양쪽에서 동작해요. 그 주소가 Redirect URLs 목록에 있어야 합니다.

## 🔒 자물쇠 점검 (마지막 단계, 꼭!)

사람이 챙길 보안 3가지를 이 순서로 확인합니다.

1. 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다.
2. AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다.
3. 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다.

- 대시보드 **Advisors → Security Advisor**에 RLS 꺼짐 경고(Table publicly accessible)가 없으면 통과입니다.
- Table Editor에서 할 일 테이블 이름 옆에 자물쇠가 열렸다는 표시(예: Unrestricted)가 없는지도 봅니다.
- 경고가 있으면 경고에 보이는 테이블 이름을 넣어 AI에게 "이 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"라고 말하고, 받은 SQL을 SQL Editor에서 실행한 뒤 다시 확인합니다.
- 다른 Google 계정으로 로그인했을 때 내 할 일이 보이지 않는지 옆 사람과 확인해 봅니다.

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

**5. 안내 띠가 안 사라져요 / 목록이 비어 있어요**
- `config.js` 두 값의 따옴표 안에 정확히 붙여 넣었는지, 앞뒤 공백이나 `<>`가 남지 않았는지 보세요. 주소는 `https://`로 시작해야 합니다.
- 목록이 비고 F12 Console에 빨간 오류가 있으면 그 문구를 AI에게 그대로 붙여 넣고 "할 일이 안 불러와져. 원인을 찾아 줘"라고 말하세요. 테이블을 아직 안 만든 경우가 가장 많습니다.

## 합류 방법

**강사 예비 프로젝트로 합류하기:** Supabase·Google 설정이 시간 안에 끝나지 않으면, 강사가 화면에 띄워 주는 **예비 프로젝트의 Project URL과 공개 키**로 `config.js` 두 값만 바꾸세요. 로그인·저장이 바로 동작해서 다음 단계를 이어 갈 수 있습니다. 내 프로젝트 설정은 쉬는 시간에 마저 하고, 그때 다시 내 값으로 바꾸면 됩니다.

**체크포인트로 합류하기:** AI와 고치다가 너무 꼬였다면 지금 단계의 폴더(예: `step-3/`)를 통째로 복사해 내 작업 폴더에 덮어쓰세요. 이때 **내 `config.js`는 따로 백업해 두었다가 다시 덮어쓰세요**(체크포인트의 `config.js`는 자리표시 값입니다). 덮어쓴 뒤 Live Server로 열어 위 표의 "열면 보이는 것"과 같은지 봅니다.

## 강사 메모

- 강사 예비 프로젝트(①)에는 저장소의 [`supabase/schema.sql`](../../supabase/schema.sql)을 강사가 미리 실행해 둡니다. 수강생은 이 파일을 직접 실행하지 않습니다. AI가 만든 SQL이 계속 실패하는 수강생에게만 막혔을 때의 예비안으로 줍니다.
- 강사 점검용 SQL은 [`supabase/check.sql`](../../supabase/check.sql)입니다. 수강생 단계에서는 쓰지 않고 대시보드 확인만 합니다.
