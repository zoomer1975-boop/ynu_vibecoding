# 바이브코딩 강의 — Architecture overview

> 현재 단계: Architecture 초안 작성(2026-12-01), 사용자 확인 대기 → 다음은 Plan
> 기반: [PRD](../PRD.md) · [TRD](../TRD.md) · [DESIGN](../DESIGN.md) · 데이터 계약은 [database.md](database.md)
> 현재 구현: 없음(문서와 디자인 미리보기만 있음). 아래 구조는 모두 앞으로 만들 구조다.

## 1. 구성 요소와 책임

```mermaid
flowchart LR
  CUR["curriculum/curriculum.yaml<br/>차시·시간·목표·연결 정보(단일 원본)"]
  EX["examples/<br/>실습 체크포인트 코드"]
  SB["supabase/<br/>스키마·RLS·검증 스크립트"]
  SITE["docs-site/<br/>VitePress 실습 가이드"]
  SL["slides/<br/>python-pptx 생성기 → .pptx 5개"]
  INS["instructor/<br/>체크리스트·사전 안내문·시연 대본"]
  AS["assets/<br/>학교 로고·생성 이미지"]
  T["tests/<br/>lint·unit·e2e·slides 검사"]
  CUR --> SITE
  CUR --> SL
  CUR --> INS
  EX --> SITE
  SB --> EX
  AS --> SL
  AS --> SITE
  AS --> EX
  T -. 검사 .-> EX
  T -. 검사 .-> SITE
  T -. 검사 .-> SL
  T -. 검사 .-> SB
```

| 구성 요소 | 책임 | 관련 요구 |
|---|---|---|
| `curriculum/curriculum.yaml` | 5일 × 차시의 배정 시간·학습 목표·연결 산출물(슬라이드 장, 가이드 페이지, 예제 폴더)의 **단일 원본**. 여기서 `curriculum/curriculum.md`(FR-001 문서)를 생성한다 | FR-001 |
| `examples/` | 실습별 체크포인트 코드. 의존 방향은 `supabase/` 계약(테이블·정책)과 `assets/` 이미지뿐이다 | FR-002, FR-010~020 |
| `supabase/` | 테이블·RLS·권한 SQL과, 테스트 사용자로 정책을 확인하는 스크립트 | FR-014, 016, 017, NFR-003 |
| `docs-site/` | VitePress 가이드. 사이드바와 일차별 페이지 제목은 curriculum.yaml을 읽어서 만들고, 본문은 Markdown으로 쓴다 | FR-030~032, 020, 021 |
| `slides/` | `build_slides.py`가 curriculum.yaml과 `content/dayN.yaml`(장 목록과 발표자 노트)을 읽어 `out/dayN.pptx`를 만든다 | FR-040 |
| `instructor/` | 사전 준비 체크리스트, 수강생 사전 안내문, 하네스·Loop 시연 대본 | FR-041, FR-022 |
| `assets/` | `assets/yu/`(공식 로고, 수정 금지), `assets/generated/`(ChatGPT 생성 이미지와 `prompts.md`) | DESIGN, TD-007 |
| `tests/` + 루트 `package.json` | 개발용 검사 도구만 둔다. 예제 코드는 이 의존성을 쓰지 않는다 | TD-011 |

**의존 규칙:** 예제는 서로 의존하지 않는다. 체크포인트 폴더 하나만 복사해도 실행된다(FR-002). 공통 코드를 공유 폴더로 빼지 않고 복사해서 둔다. 수강생이 폴더 하나만 받아 쓰기 때문이다.

## 2. 저장소 구조

```text
vibeCodingLecture/
├─ docs/                    IDEA·PRD·TRD·DESIGN·ARCHITECTURE, design/ 미리보기
├─ curriculum/              curriculum.yaml(원본) → curriculum.md(생성)
├─ examples/
│  ├─ 01-lotto/             step-1 … final
│  ├─ 02-todo/              step-1 … final   (정적 To-Do)
│  ├─ 03-mole/              step-1 … final   (두더지 잡기, 랭킹 없음)
│  ├─ 04-todo-db/           step-1 … final   (로그인 + DB 저장)
│  ├─ 05-mole-ranking/      step-1 … final   (로그인 + 점수 저장 + 랭킹)
│  ├─ 06-todo-redesign/     before · after   (Claude Design 적용 전/후)
│  ├─ 07-skill-sample/      .claude/skills/team-design-rules/SKILL.md
│  └─ capstone/
│     ├─ rolling-paper/     docs/(IDEA·PRD·TRD·Plan) + app/
│     └─ quiz-ranking/      docs/(IDEA·PRD·TRD·Plan) + app/
├─ supabase/                schema.sql · capstone.sql · rls-check.mjs
├─ docs-site/               VitePress(.vitepress/config·theme, day1~day5/, public/captures/)
├─ slides/                  build_slides.py · layouts.py · content/day1~5.yaml · out/
├─ instructor/              checklist.md · student-notice.md · harness-demo-script.md
├─ demo/harness-demo/       강사 시연용 작은 앱(플러그인으로 미리 만든 문서·하네스 포함)
├─ assets/                  yu/ · generated/
├─ tests/                   unit/ · e2e/ · slides/ · security/
├─ package.json             개발용 도구(eslint, html-validate, vitepress). 브라우저 e2e는 ego lite
└─ .env.local               (git 제외) 강사 Supabase 주소·테스트 사용자 — 검증 전용
```

## 3. 예제 앱 계약 (FR-002, NFR-002, TD-001)

**파일 구성:** 체크포인트 폴더마다 `index.html` · `style.css` · `script.js`를 둔다. DB 실습에는 `config.js`가 추가된다.
- `index.html`은 스크립트를 `config.js` → (supabase-js CDN) → `script.js` 순서로 불러온다.

**`script.js` 작성 규칙** (초보자가 읽기 쉽고, 테스트할 수 있게)
1. 위쪽에는 화면과 상관없는 **순수 함수**를 둔다. 예: `drawLotto()`, `isValidTodo(text)`, `nextMolePosition(prev, count)`.
2. 화면 연결 코드는 모두 `document.addEventListener('DOMContentLoaded', () => { … })` 안에 둔다.
3. 그래서 unit 검사는 Node `vm`에서 `document` 자리표시 객체로 파일을 불러와 순수 함수만 호출할 수 있다. 빌드나 모듈 문법이 필요 없다.
4. 핵심 줄에는 한국어 주석을 단다. 식별자는 영어로 쓴다(NFR-007).

**`config.js` (DB 실습):** `const SUPABASE_URL = "여기에_프로젝트_URL";`, `const SUPABASE_PUBLISHABLE_KEY = "여기에_공개_키";`
- 저장소에는 자리표시 값만 둔다.
- 자리표시 값 그대로면 화면 위쪽에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" 안내 띠를 띄우고 DB 호출을 하지 않는다. 초보자가 가장 먼저 막히는 지점이라서다.
- 막혔을 때는 이 두 값만 강사 예비 프로젝트 값으로 바꾸면 합류할 수 있다(TD-003).
- 검증 때는 e2e 정적 서버가 `config.js` 응답을 가짜 Supabase 주소(로컬)로 바꾸거나, db 스펙에서 `.env.local` 값을 쓴다. 저장소 파일은 바꾸지 않는다.

**디자인 토큰 (DESIGN 시안 A):** 각 `style.css` 맨 위의 `:root` 블록에 같은 토큰을 둔다.
- 색: `--yu-blue #153974`, `--yu-sky #00AACA`, `--yu-beige #EAE3D2`, `--yu-gray #9D9D9C`, `--text #1B2433`, `--code-bg #10264D`
- 서체·모양: Pretendard CDN, 모서리 6px
- 원본은 `examples/_tokens.css` 하나다. lint 단계에서 모든 `style.css`의 `:root` 블록이 원본과 같은지 확인한다.
- 화면 규칙: 기본 폭 최대 640px, 가운데 정렬. 390px 폭에서 가로 스크롤이 없어야 한다. 버튼에는 hover/disabled 상태를 둔다.

### 실습별 상태와 경계

| 예제 | 핵심 상태 | 꼭 처리할 경로 |
|---|---|---|
| 01-lotto | 결과 배열(6개) | 1,000회 추첨에서 중복 0건, 범위 1~45, 오름차순 (unit) |
| 02-todo | 메모리 배열 `{id, text, done}` | 빈 입력·공백 입력은 추가하지 않음. 추가→완료→삭제 |
| 03-mole | `ready → playing(30초) → ended` | `ended` 상태의 클릭은 무시. 재시작하면 점수와 시간 초기화. 같은 칸이 연속으로 나오지 않음 |
| 04-todo-db | 로그인 상태 + DB 행 | 로그아웃 상태에서는 목록을 숨기고 로그인 버튼 표시. 저장 실패 시 오류 문구. 새로고침·재로그인 후에도 유지 |
| 05-mole-ranking | 03의 상태 + 로그인 + 랭킹 | 로그아웃 상태에서는 게임만 되고 "로그인하면 기록이 저장됩니다" 표시. `ended` 진입 시 한 번만 저장 |

## 4. 핵심 흐름

### 4.1 Google 로그인 (FR-015, TD-002, TD-004)

```mermaid
sequenceDiagram
  participant U as 수강생 브라우저
  participant A as 예제 앱(script.js)
  participant S as Supabase Auth
  participant G as Google
  U->>A: "Google로 로그인" 클릭
  A->>S: signInWithOAuth({provider:'google', redirectTo: location.origin + location.pathname})
  S->>G: 동의 화면으로 이동(openid·email·profile만)
  G->>S: /auth/v1/callback
  S->>U: redirectTo로 복귀(세션 포함)
  A->>A: onAuthStateChange → 이름(user_metadata.full_name) 표시, 목록 불러오기
  U->>A: 로그아웃 → signOut() → 로그인 버튼 화면
```

- `redirectTo`를 현재 주소로 만들어서 같은 코드가 로컬(`http://127.0.0.1:5500/…`)과 GitHub Pages(`https://<아이디>.github.io/<저장소>/…`) 양쪽에서 동작한다.
- **수강생이 직접 설정할 값:**
  - Supabase: Site URL = GitHub Pages 주소. Redirect URLs = `http://127.0.0.1:5500/**`, `https://<아이디>.github.io/<저장소>/**`
  - Google Cloud: 승인된 리디렉션 URI = `https://<프로젝트>.supabase.co/auth/v1/callback`
- **대표 오류 (FR-015 "막혔을 때")**
  - `localhost`와 `127.0.0.1`을 섞어 씀
  - GitHub Pages 주소에서 `/<저장소>/` 경로를 빠뜨림
  - Google에 리디렉션 URI를 등록하지 않음(`redirect_uri_mismatch`)
  - `file://`로 열었음

### 4.2 점수 저장과 랭킹 (FR-016)

1. 게임이 `ended`가 되면 로그인 상태를 확인한다. 로그아웃이면 안내 문구만 띄우고 끝낸다.
2. 로그인 상태이면 `scores`에 `{score, player_name}`을 넣는다. `user_id`는 DB 기본값 `auth.uid()`가 채운다.
3. 저장에 성공하면 `leaderboard`(사용자별 최고 점수 상위 10명)를 다시 불러와 표시한다. 실패하면 "기록 저장에 실패했어요" 문구를 띄우고 게임 화면은 유지한다.
4. 랭킹 조회는 로그인 없이도 된다. 쓰기는 로그인 사용자 본인만 할 수 있고, 수정·삭제는 누구도 할 수 없다([database.md](database.md)).
5. 점수는 브라우저에서 계산하므로 조작을 막을 수 없다. 강의에서는 "프런트엔드만으로는 막을 수 없는 것"의 예로 설명한다(보안 기초 연결).

### 4.3 To-Do 저장 (FR-017)
- 불러오기: `select … order by created_at`
- 추가: `insert {content}`
- 완료: `update {done}`
- 삭제: `delete`

모든 요청은 RLS로 본인 행에만 적용된다. 빈 내용은 화면(`isValidTodo`)과 DB(check 제약) 두 곳에서 모두 막는다.

### 4.4 산출물 생성 흐름

```mermaid
flowchart LR
  Y[curriculum.yaml] --> G1[gen_curriculum → curriculum.md]
  Y --> B[build_slides.py + content/dayN.yaml] --> P[out/day1~5.pptx] --> R[PowerPoint COM → PNG 확인]
  Y --> V[VitePress 사이드바] --> D[docs-site 빌드 → GitHub Pages]
  E[examples/*/final] --> D
```

- 슬라이드의 차시 순서와 시간, 가이드 목차가 같은 YAML에서 나오므로 FR-001과 FR-040의 일치를 검사할 수 있다.
- 가이드의 코드 예시는 `examples/` 파일을 VitePress 코드 포함 기능(`<<< @/../examples/...`)으로 가져온다. 그래서 가이드와 예제 코드가 어긋나지 않는다.

## 5. 슬라이드 구조 (FR-040, DESIGN)

- **장 종류(layouts.py):**
  - `title`: 표지. 시그니처 왼쪽 위, 천마 교표 오른쪽 아래
  - `section`: 차시 시작. 차시명·배정 시간·학습 목표
  - `bullets`: 핵심 메시지 1개 + 글머리 3개 이하
  - `code`: 코드 18pt 이상, 짙은 남색 바탕
  - `practice`: 실습 안내. 프롬프트 예시, 체크포인트 폴더, 가이드 주소
  - `image`: 캡처나 생성 이미지 + 설명 1줄
  - `warning`: 한도·보안 경고. 노랑·짙은 남색 강조
- 모든 본문 장의 오른쪽 위에 시그니처(좌우 국문)를 둔다. 16:9(13.333×7.5in), 서체 Pretendard, 본문 24pt 이상.
- `content/dayN.yaml`의 장 항목: `{layout, title, body | code | image, notes}`. `notes`가 비어 있으면 빌드가 실패한다.

## 6. 가이드 사이트 구조 (FR-030)

- 경로: `/`(시작·전체 시간표), `/setup/`(FR-031), `/prompting/`(FR-032), `/day1/` … `/day5/`, `/plugin/`(FR-021), `/skills/`(FR-020), `/capstone/`(FR-019), `/opencode/`
- 실습 페이지 형식은 하나로 통일한다.
  1. 목표와 시간
  2. STEP별로 프롬프트(복사 버튼) → 기대 결과(캡처)
  3. 체크포인트 폴더
  4. 막혔을 때(오류 2개 이상)
- 테마: VitePress 기본 테마의 CSS 변수(`--vp-c-brand-*`)를 YU Blue·Sky Blue로 바꾸고, 상단 바는 YU Blue, 서체는 Pretendard로 한다. 시안 A의 가이드 화면을 따른다.
- 배포 주소는 `https://<강사 아이디>.github.io/<저장소>/`이므로 `base`를 그 경로에 맞춘다.

## 6-1. RLS 자물쇠 강조 설계 (FR-014, NFR-008)

RLS를 강의 산출물 전체에 반복해서 드러낸다.

| 위치 | 내용 |
|---|---|
| 3일차 보안 파트(1.25시간 중) | **위험 시연**. 강사 프로젝트 ①에 `demo_unlocked` 테이블을 RLS 없이 만든다. 공개 키만 넣은 브라우저 콘솔에서 다른 사람의 행을 조회·삭제하는 데 성공한다. RLS를 켜면 같은 요청이 0행이 된다. 정책을 추가하면 본인 행만 다시 열린다. 시연 SQL은 `supabase/demo-unlocked.sql`(만들기/잠그기/정리 3단계)이다 |
| 가이드 공통 블록 | `docs-site`의 재사용 블록 "🔒 자물쇠 점검"을 둔다. 사람이 챙길 보안 3가지(① 비밀 키는 어디에도 붙여 넣지 않기 ② AI에게 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘" 말하기 ③ 대시보드 경고 확인)와, 대시보드 경고 확인(Security Advisor 1차, Table Editor의 Unrestricted 표시 보조), 경고가 보일 때 AI에게 줄 프롬프트를 담는다. 수강생용 `pg_tables` 점검 SQL은 두지 않는다(PRD 추가 1, NFR-010). 04-todo-db, 05-mole-ranking, capstone 가이드 끝에 같은 블록을 넣는다 |
| 프롬프트 가이드(FR-032) | 나쁜 예 "할 일 테이블 SQL 만들어 줘" ↔ 좋은 예 "할 일을 저장할 테이블을 만들어 줘. 모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"(PRD 추가 1) |
| 슬라이드 | `warning` 장을 3일차 보안 파트 시작·끝과 DB 실습 마무리에 두고, 4일차 종합 제작 기획에 1장 넣는다. 메시지는 "자물쇠가 열린 테이블 = 누구나 지울 수 있는 테이블" |
| 스킬 예시(FR-020) | `team-design-rules` 외에 `supabase-rls-guard` 예시 스킬을 하나 더 둔다. 보안 3가지(비밀 키를 요구·출력하지 않기 → 테이블마다 RLS와 본인 것만 보이는 정책 → 마지막에 대시보드 Security Advisor 경고 확인 안내)를 지키게 하는 규칙이다. 점검 SQL은 주지 않는다(PRD 추가 1). 스킬이 실수를 막는 장치라는 점을 보여 준다 |
| 종합 제작(FR-019) | 팀 PRD 예시의 수용 기준과 5일차 발표 체크리스트에 "모든 테이블 자물쇠 잠금"을 필수로 넣는다 |

- 대시보드에서 RLS가 꺼진 테이블에 무엇이 표시되는지(Table Editor 표시 이름, Security Advisor 경고 제목)는 리허설 때 실제 화면을 캡처해 확인한다(docs/UNVERIFIED.md #7·#23). 화면 문구는 추측해서 쓰지 않는다.

## 7. 시연용 앱과 스킬 예시 (FR-020, FR-022)

- `demo/harness-demo/`: 작은 앱 하나(예: 로또). harness-loop-fullstack-kor로 IDEA~Harness를 미리 만들어 둔다.
  - 시연 때는 일부러 심어 둔 결함 하나 때문에 unit 게이트가 실패하는 장면 → Claude Code로 수정 → lint·unit·e2e 통과까지 보여 준다(15분 안).
  - 실시간 실행이 실패할 때 쓰도록 녹화본과 캡처를 `instructor/`에 둔다.
- `examples/07-skill-sample/`: `.claude/skills/team-design-rules/SKILL.md`. 머리말에는 `name`·`description`을 쓰고, 본문은 "버튼은 YU Blue, 모서리 6px…" 같은 팀 규칙이다.
  - 확인 방법: 같은 요청을 스킬이 있을 때와 없을 때 각각 보내 결과 차이를 캡처한다.

## 8. 검증 경계 (Harness로 연결)

| 게이트 | 대상 | 관찰 기준 |
|---|---|---|
| lint | `examples/**/*.js`·`*.html`, 토큰 일치, 비밀 키 패턴, SQL의 RLS | ESLint·html-validate 오류 0개. `:root` 토큰이 원본과 같음. `service_role`이나 비밀 JWT 0건. 저장소의 모든 `.sql` 파일에서 `create table`마다 `enable row level security`가 있음(NFR-008) |
| unit | 순수 함수(`node:test` + `vm`), YAML 무결성 | 로또 1,000회 조건. `isValidTodo` 빈 값 거부. 일차별 합계 6시간 |
| e2e | 체크포인트 전부(ego lite, 로컬 정적 서버) | 콘솔 오류 0개. 두더지 종료·재시작. To-Do 흐름. 가이드 1366px·390px 가로 스크롤 없음, 복사 버튼 있음 |
| e2e(DB) | 04·05·capstone, `supabase/rls-check.mjs` | 테스트 사용자 A/B 격리. 비로그인 쓰기 거부. 새로고침 후 유지. public 스키마 전 테이블 RLS 켜짐 — **강사 Supabase 프로젝트와 `.env.local`이 준비된 뒤에만 실행 가능** |
| slides | `out/*.pptx` | 5개 파일. 빈 노트 0장. 차시 순서·시간이 YAML과 일치. 본문 24pt·코드 18pt 이상. PowerPoint PNG 렌더링 확인 |
| task_validation | 구현하지 않은 별도 세션 | 위 결과를 다시 실행하고 PRD 수용 기준을 대조 |

**사람이 확인할 것:**
- 실제 Google 로그인(ego lite로 캡처)
- 휴대폰에서 GitHub Pages 열기
- 실습 소요 시간(리허설)
- Pro 한도(OQ-004)
- Claude Design 실제 사용 흐름과 1회 사용량(OQ-104는 문서로 해소, 화면 경로는 리허설로 확인)

## 9. 충돌과 미결

**충돌(CF):** 0건.
검토한 범위:
- PRD FR-001~041과 TD-001~011
- NFR-002(빌드 없음)와 TD-005(VitePress 빌드): NFR-002는 예제 코드에만 적용된다
- FR-016(비로그인 게임 허용)과 RLS 설계
- FR-002(체크포인트 독립 실행)와 공통 코드 공유 금지

**잠정·차단**
- DB 관련 검증과 GitHub Pages 배포는 강사 Supabase 프로젝트, `.env.local`, push 승인이 있어야 한다. 그 전까지는 로컬 검증까지만 완료로 본다.
- 하네스 시연 앱의 문서는 플러그인을 실제로 실행해서 만든다. 실행할 때 Pro 사용량을 쓴다.
- Claude Design 사용법(OQ-104)은 공식 문서로 확인되어(TRD TD-010) 06-todo-redesign의 가이드 절차는 더 이상 잠정이 아니다. Pro에서 쓸 수 있고, 사용량은 Claude Code와 공유하며, Export(.zip·HTML) 또는 "Handoff to Claude Code"·`/design`으로 코드에 넘긴다. 단독 사이트 claude.ai/design은 2026-12-14에 닫히므로 가이드는 대화·Artifacts 탭 경로로 쓴다. 메뉴 이름과 화면 경로는 리허설 1회로 맞춘다. 결과물(before/after 코드)은 Claude Design 없이도 만들 수 있다.
- 강사 Supabase 무료 프로젝트 2개의 용도:
  - ① `vibe-course`: 3일차 예제 검증 + 수강생 예비 프로젝트 + 반 전체 랭킹 시연
  - ② `vibe-capstone`: 완성본 예시 2개
