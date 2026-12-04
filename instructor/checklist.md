# 강사 사전 준비 체크리스트 (FR-041)

강의 전에 강사가 직접 할 일이다. 항목마다 **확인:** 뒤에 "무엇을 보면 끝난 것인지"를 적었다.
날짜는 계획 기준이다(1차 완성 2026-12-15, 강의 2026-12-22 전후). 시작·종료 시각은 강사가 정한다.

- 표시: **[결정]** 강사가 정해야 함 · **[리허설에서 확인]** 문서로 확인하지 못해 실제로 해 봐야 함
- 관련 문서: [PLAN 사람이 해야 하는 일](../plan_setup/PLAN.md), [TRD](../docs/TRD.md) TD-002~010, [ARCHITECTURE](../docs/ARCHITECTURE/overview.md) §6-1·§8·§9
- 수강생에게 보낼 안내문: [student-notice.md](student-notice.md)

## 1. 계정·결제

- [ ] **[결정]** Claude Pro 계정 30개 배부 방식을 정한다(개인 계정에 구독을 지급할지, 강의용 계정을 나눠 줄지, 전달 방법, 강의 뒤 회수 여부). 정한 내용을 안내문 "지급될 Claude Pro 계정" 빈칸에 채운다 — 확인: student-notice.md의 계정 절에 `(강사 결정` 표시가 남아 있지 않다.
- [ ] 강사 Google 계정 1개를 강의 전용으로 정한다(Google Cloud OAuth·Supabase 로그인에 같이 씀) — 확인: 그 계정으로 console.cloud.google.com에 들어가진다.
- [ ] 강사 GitHub 계정으로 로그인되고, 가이드 사이트 저장소를 만들 수 있다 — 확인: github.com 오른쪽 위 프로필에 강사 아이디가 보인다.
- [ ] Supabase에 GitHub 또는 Google 계정으로 가입한다. 카드 등록 없이 가입·프로젝트 생성이 되는지 본다(TD-003, OQ-103) — 확인: supabase.com/dashboard에 들어가지고, 결제 수단 입력을 요구받지 않았다. 요구받으면 그 화면을 캡처하고 진행을 멈춘다.
- [ ] Google Cloud에서 OAuth 클라이언트를 만들 때 결제 계정 연결을 요구하지 않는지 본다(OQ-103) — 확인: 3절의 OAuth 클라이언트가 결제 계정 없이 만들어졌다.

## 2. Supabase 프로젝트 2개

무료 요금제는 **활성 프로젝트가 한 사람당 2개**다(TD-002). 강사 계정에는 아래 2개만 둔다.

### ① vibe-course (3일차 예제 검증 + 수강생 예비 프로젝트 + 반 전체 랭킹 시연)

- [ ] 프로젝트 `vibe-course`를 만든다(지역은 가까운 곳, 예: Seoul 또는 Tokyo) — 확인: 대시보드 프로젝트 목록에 `vibe-course`가 보이고 상태가 활성이다.
- [ ] (강사가 직접) 예비 프로젝트(수강생이 막혔을 때 config 값을 공유하는 ①)에 SQL Editor로 `supabase/schema.sql` 전체를 실행한다. 수강생은 이 파일을 실행하지 않는다(수강생은 AI가 만든 SQL을 자기 프로젝트에 붙여 넣는다, PRD 추가 1) — 확인: Table Editor에 `todos`·`scores` 테이블이 있고, 실행 결과에 오류가 없다.
- [ ] SQL Editor에서 `supabase/check.sql`을 실행한다 — 확인: 결과의 모든 행이 `rowsecurity = true`다(`leaderboard`는 뷰라서 목록에 없는 것이 정상).
- [ ] Authentication → Users에서 이메일·비밀번호 테스트 사용자 A·B를 만든다(실제 개인 메일 대신 강의 전용 주소) — 확인: Users 목록에 2명이 있고 둘 다 이메일 확인 완료 상태다.
- [ ] 저장소 루트에 `.env.local.example`을 복사해 `.env.local`을 만들고 URL·Publishable key(공개 키)·테스트 사용자 A·B 값을 채운다. 비밀 키(service_role, `sb_secret_`)는 넣지 않는다 — 확인: `git status`에 `.env.local`이 나오지 않는다(git 제외됨).
- [ ] 터미널에서 `node supabase/rls-check.mjs`를 실행한다 — 확인: 마지막 줄이 `[rls-check] PASS`이고 7개 항목이 보인다(1~6 자동 ok, 7번은 check.sql 수동 확인). 종료 코드 3이면 `.env.local` 값이 빠진 것이다.
- [ ] Authentication → Providers에서 Google을 켜고 3절에서 만든 클라이언트 ID·보안 비밀을 넣는다 — 확인: Providers 목록에서 Google이 Enabled다.
- [ ] 예비 프로젝트 값 배포 방법을 정한다. 수강생 프로젝트가 막혔을 때 `config.js`에 넣을 **URL과 공개 키만** 준다(TD-003) — 확인: 3일차 슬라이드 또는 가이드 페이지에 넣을 문구를 준비했고, 비밀 키가 그 문구에 없다. **[결정]** 전달 경로(화면 표시, 메신저 공지 등).
- [ ] 반 전체 랭킹 시연용으로 `examples/05-mole-ranking/final`의 `config.js`에 ① 값을 넣은 사본을 강사 PC에만 준비한다(저장소에는 커밋하지 않음) — 확인: Live Server로 열어 강사 테스트 사용자로 한 판 하면 랭킹에 점수가 보인다.

### ② vibe-capstone (종합 제작 완성본 2개)

- [ ] 프로젝트 `vibe-capstone`을 만들고 `supabase/capstone.sql`을 실행한다 — 확인: Table Editor에 완성본 테이블이 보이고 `check.sql` 결과가 모두 `true`다.
- [ ] `.env.local`의 `CAPSTONE_SUPABASE_URL`·`CAPSTONE_SUPABASE_PUBLISHABLE_KEY`를 채운다 — 확인: `.env.local`의 두 줄이 비어 있지 않고, `git status`에 `.env.local`이 나오지 않는다. 완성본 DB 검증 명령은 04-03·04-04 검증 절차를 따른다.
- [ ] ②에도 Google 제공자와 URL 설정(3절)을 같이 한다 — 확인: 완성본 배포 URL에서 Google 로그인 → 이름 표시가 된다.

### 일시정지 복구 (중요)

- [ ] 무료 프로젝트는 **1주 동안 쓰지 않으면 일시정지**된다(TD-002). 마지막 리허설과 강의 사이가 1주를 넘으면 **강의 전날** 대시보드에서 두 프로젝트를 열고, 일시정지 상태면 복구(Restore) 버튼을 누른다 — 확인: 두 프로젝트 모두 활성 상태이고, 복구 뒤 `node supabase/rls-check.mjs`가 다시 PASS다.
- [ ] 강의 기간(5일) 중에도 매일 아침 프로젝트 상태를 한 번 본다 — 확인: 대시보드에 일시정지 표시가 없다.
- [ ] 복구에 걸리는 시간을 리허설 때 한 번 재 둔다 **[리허설에서 확인]** — 확인: 이 문서 맨 아래 "리허설 기록"에 소요 시간을 적었다.

## 3. Google OAuth와 Supabase URL 설정

화면 단위 절차는 [examples/04-todo-db/README.md](../examples/04-todo-db/README.md)의 "2. Google 로그인 설정 체크리스트 (화면 단위)"를 따른다.

- [ ] Google Cloud Console에서 프로젝트를 만들고 OAuth 동의 화면을 "외부"로 설정한다. 범위는 기본(openid, email, profile)만 둔다 — 확인: 동의 화면에 민감한 범위가 없다(기본 범위만이면 테스트 사용자 등록·검증이 필요 없음, TD-002).
- [ ] OAuth 클라이언트 ID(웹 애플리케이션)를 만들고 **승인된 리디렉션 URI**에 `https://<프로젝트>.supabase.co/auth/v1/callback`을 넣는다(끝에 `/` 없이) — 확인: 클라이언트 상세 화면에 그 URI가 한 글자도 다르지 않게 보인다.
- [ ] Supabase Authentication → URL Configuration의 **Site URL**을 배포 주소로, **Redirect URLs**에 `http://127.0.0.1:5500/**`와 `https://<강사 아이디>.github.io/<저장소>/**`를 넣는다(`/<저장소>/` 경로 포함) — 확인: 로컬(Live Server)과 GitHub Pages 양쪽에서 Google 로그인 → 이름 표시 → 로그아웃이 된다.
- [ ] 실제 Google 로그인 화면을 ego lite로 캡처한다(자동화 안 됨, HARNESS 한계) — 확인: 로그인 전·후 캡처 파일이 있다.

## 4. GitHub 저장소와 가이드 사이트 배포

- [ ] 가이드 사이트 저장소를 만든다. 가이드 주소는 `https://zoomer1975-boop.github.io/ynu_vibecoding/`로 가정했다(`docs-site` base `/ynu_vibecoding/`). 저장소 이름이 다르면 base를 바꾼다 — 확인: 저장소 이름이 `ynu_vibecoding`이거나, `DOCS_BASE`를 새 이름에 맞췄다.
- [ ] push 전에 `npm run lint`를 실행해 비밀 키 검사를 통과시킨다 — 확인: lint 출력에 `[secret]`으로 시작하는 줄이 없고 마지막 줄이 `[lint] PASS`다.
- [ ] 저장소 **Settings → Pages → Source**를 **GitHub Actions**로 바꾸고 main에 push한다(`.github/workflows/docs.yml`) — 확인: Actions 탭의 `docs` 실행이 초록색 체크다.
- [ ] 가이드 사이트를 노트북과 **휴대폰**에서 연다 — 확인: 휴대폰에서 첫 화면과 `/setup/` 페이지가 열리고, 코드 블록 복사 버튼이 눌린다.
- [ ] 2일차 배포 실습용 예제 하나(예: 두더지 final)를 강사 계정 GitHub Pages에 올려 본다 — 확인: 휴대폰 브라우저에서 배포 URL이 열린다(FR-013).
- [ ] 수강생 안내문의 가이드 주소를 확정 주소로 바꾼다 — 확인: student-notice.md에 `(배포 후 확정)` 표시가 없다.

## 5. 강의 PC

- [ ] **Pretendard 서체를 강의 PC에 설치**한다(PPTX는 서체를 담지 않아 없으면 맑은 고딕으로 바뀜, TD-006) — 확인: Windows 설정 → 글꼴에서 "Pretendard"가 검색된다.
- [ ] PowerPoint에서 `slides/out/day1.pptx`~`day5.pptx` 5개를 연다 — 확인: 제목이 Pretendard로 보이고(글꼴 상자에 Pretendard 표시), 로고가 깨지지 않으며, 발표자 보기에서 노트가 보인다.
- [ ] 프로젝터·화면 공유 해상도에서 코드 장 글자가 읽히는지 본다 — 확인: 교실 맨 뒤 자리에서 코드 장 글자가 읽힌다 **[리허설에서 확인]**.
- [ ] VS Code + Live Server 확장, Git, Node.js LTS, Claude Code CLI가 설치되어 있다 — 확인: `git --version`, `node -v`, `claude --version`이 모두 버전을 보여 준다.
- [ ] Claude Code에 강사 Pro 계정으로 로그인한다 — 확인: `claude` 실행 뒤 `/usage`에 사용량이 보인다.
- [ ] Chrome과 ego lite 브라우저가 실행된다(캡처·시연용) — 확인: 두 브라우저 모두에서 가이드 사이트가 열린다.
- [ ] Live Server로 `examples/01-lotto/final`을 연다 — 확인: `http://127.0.0.1:5500/...` 주소로 화면이 나오고 콘솔 오류가 0개다.
- [ ] 화면 공유 중 알림(메신저, 메일 미리보기)을 끈다 — 확인: Windows "방해 금지"가 켜져 있다.

## 6. 위험 시연 준비·리허설·정리 (3일차 보안 파트, `supabase/demo-unlocked.sql`)

자물쇠(RLS)가 열린 테이블에서 남의 데이터를 조회·삭제하는 장면을 일부러 보여 준다(FR-014, ARCHITECTURE §6-1). **강사 프로젝트 ①에서만** 한다. 3일차 슬라이드·가이드에는 시연 코드가 없으므로, 시연 SQL·Console 코드와 진행 순서(①~⑤)는 [danger-demo.md](danger-demo.md)를 띄워 놓고 따른다.

시연 뒤 강조할 사람이 챙길 보안 3가지(가이드·슬라이드와 같은 순서):

1. 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다.
2. AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다.
3. 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다.

- [ ] `instructor/danger-demo.md`를 강사 PC 두 번째 화면(또는 인쇄본)으로 볼 수 있다 — 확인: 시연 중 수강생 화면에 대본이 보이지 않고, 강사는 ①~⑤ 코드를 바로 복사할 수 있다.

- [ ] `demo-unlocked.sql` 2-2단계의 `test-a@example.com`을 **테스트 사용자 A의 실제 이메일**로 바꾼 사본을 강사 PC에만 둔다(저장소 파일은 그대로) — 확인: 사본의 insert 문에 A의 이메일이 들어 있다.
- [ ] 콘솔에 붙여 넣을 `createClient('<SUPABASE_URL>', '<SUPABASE_PUBLISHABLE_KEY>')` 줄에 ① URL·**공개 키**를 채운 메모를 준비한다. 비밀 키는 쓰지 않는다 — 확인: 메모의 키가 `eyJ…`(anon) 또는 `sb_publishable_`로 시작하고 `sb_secret_`이 아니다.
- [ ] supabase-js CDN이 들어 있는 예제 페이지(예: `examples/04-todo-db/final`)를 Live Server로 열어 콘솔에서 `supabase` 객체가 보이는지 본다 — 확인: 콘솔에 `typeof supabase.createClient` 입력 시 `'function'`이 나온다.
- [ ] **리허설:** (1) 만들기 → 콘솔 시연 1 → **대시보드 경고 캡처(아래 항목)** → (2)의 2-1만 실행 → 콘솔 시연 2 → 2-2 실행 → 콘솔 시연 3 → (3) 정리를 한 번 끝까지 해 본다. SQL은 단계별로 선택해 실행한다(파일 전체 한 번에 실행 금지) — 확인: 시연 1에서 3행 조회·1행 삭제 성공, 시연 2에서 `[]`, 시연 3에서 A의 행 1개만 보인다.
- [ ] 시연 3의 `signInWithPassword` 비밀번호는 **화면 공유를 잠시 끄고** 입력한다. 입력 뒤 콘솔 기록에 비밀번호가 남으므로 시연이 끝나면 콘솔을 지운다(콘솔 지우기 버튼) — 확인: 화면 공유 재개 전 콘솔에 비밀번호 줄이 보이지 않는다.
- [ ] **정리:** 시연이 끝나면 (3) `drop table if exists public.demo_unlocked;`를 실행하고 바로 `check.sql`을 실행한다 — 확인: `check.sql` 결과에 `demo_unlocked`가 없고 남은 행이 모두 `true`다.
- [ ] 리허설 뒤에도 같은 정리를 했다(강의 당일 시연 전에 테이블이 남아 있으면 (1)이 "already exists"로 실패) — 확인: Table Editor에 `demo_unlocked`가 없다.
- [ ] (리허설 (1) 직후 — 정리 전에) 대시보드에서 RLS가 꺼진 테이블에 표시되는 경고(Table Editor의 테이블 이름 옆 표시, **Advisors → Security Advisor**의 경고)를 캡처해 `docs-site/public/captures/rls-warning-*.png`로 저장한다. 문구는 추측하지 않고 캡처 그대로 쓴다 — 확인: 캡처 파일이 있고 3일차 슬라이드 warning 장 문구와 맞다 **[리허설에서 확인]**.
- [ ] `node supabase/rls-check.mjs`가 남긴 0점짜리 `rls-check` 점수 행을 SQL Editor에서 지운다(스크립트가 출력한 삭제 SQL 사용, 반 전체 랭킹 시연 전에) — 확인: `select count(*) from public.scores where player_name = 'rls-check';` 결과가 0이다.

## 7. 하네스·Loop 시연 (4일차, `demo/harness-demo`)

- [ ] 진행 대본 `instructor/harness-demo-script.md`를 읽고 한 번 따라 한다 — 확인: 일부러 심어 둔 결함 때문에 unit 게이트가 실패 → 수정 → lint·unit·e2e 통과까지 **15분 안**에 끝난다(FR-022).
- [ ] 실시간 실행이 실패할 때 쓸 캡처·녹화본이 있다 — 확인: `instructor/harness-demo-captures/`에 실패·통과 장면 캡처가 있고 열린다.
- [ ] 시연 앱을 처음 상태(결함이 있는 상태)로 되돌리는 방법을 안다 — 확인: 대본의 되돌리기 절차대로 하면 unit 게이트가 다시 실패한다.

## 8. 리허설 항목

문서 단계에서 확인하지 못한 것들이다(NFR-006, ARCHITECTURE §8 "사람이 확인할 것"). 결과는 맨 아래 "리허설 기록"에 적는다.

- [ ] **실습별 소요 시간 측정(NFR-006):** 로또·To-Do·두더지·배포·OAuth·랭킹·To-Do DB·AI 디자인·스킬 실습을 가이드대로 해 보고 배정 시간과 비교한다 — 확인: 리허설 기록 표에 실습마다 "배정/실측"이 채워졌고, 넘친 실습은 줄일 단계를 표시했다.
- [ ] **Pro 한도 측정(OQ-004):** 하루치 실습을 Pro 계정 하나로 해 보고 `/usage`를 실습 전후로 기록한다 — 확인: 리허설 기록에 "하루 실습 뒤 사용량(%)"과 한도에 걸렸는지가 적혀 있다.
- [ ] **Claude Design 1회 사용 경로(TD-010):** Pro 계정으로 To-Do 리디자인 시안을 만들고 Claude Code로 넘긴다(Export 또는 Handoff, `/design`). 단독 사이트 claude.ai/design은 **2026-12-14에 닫히므로** 대화·Artifacts 탭 경로로 해 본다 — 확인: 실제 메뉴 이름과 화면 경로가 `docs-site/day4/ai-design.md`와 같다(다르면 가이드 수정 요청), 1회 사용량을 기록했다.
- [ ] **Windows `Alt + V` 이미지 붙여 넣기:** 캡처(`Win + Shift + S`) 뒤 Claude Code 입력창에서 `Alt + V` — 확인: 입력창에 `[Image #1]`이 생긴다.
- [ ] **플러그인 설치 범위 화면 캡처:** `/plugin marketplace add GangJaeYu/harness_loop_full_korean` → `/plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor`에서 열리는 설치 범위 선택 화면을 캡처한다(TD-008) — 확인: 캡처가 플러그인 가이드에 들어갔고, `idea-brainstorm` 스킬이 호출된다.
- [ ] **opencode 재확인(TD-009, 2026-12-15 무렵):** Windows 설치 방법과 무료 모델 목록·조건(카드 필요 여부, 학습 사용 여부)을 다시 본다 — 확인: `docs-site/opencode/` 가이드의 설치 절차와 무료 모델 이름이 그날 공식 문서와 같다.
- [ ] **대시보드 RLS 경고 화면 캡처:** 6절 시연 1 상태의 캡처를 3일차 슬라이드·가이드 "🔒 자물쇠 점검"과 대조한다 — 확인: 캡처의 실제 문구로 슬라이드·가이드가 맞춰졌다.
- [ ] **대시보드 표시 이름 실기 확인(PRD 추가 1):** 위 캡처에서 세 가지를 본다. ① Table Editor에서 RLS가 꺼진 테이블 이름 옆 표시가 "Unrestricted"인지 ② Security Advisor의 경고 제목이 "Table publicly accessible"인지 ③ 왼쪽 메뉴 경로가 "Advisors → Security Advisor"인지 — 확인: 세 가지가 가이드(`/day3/supabase-security`, `_partials/lock-check.md`, `/day3/todo-db`·`/day3/mole-ranking` STEP 5, `/capstone/build`·`/capstone/presentation`)·3일차·5일차 슬라이드·`supabase-rls-guard` 스킬 문구와 같다. 다르면 리허설 기록에 실제 문구를 적고 문구 수정을 요청했다.
- [ ] **Connect 대화상자 확인:** 새 프로젝트에서 **Connect** 버튼을 눌러 Project URL과 Publishable key(공개 키)가 한 화면에 보이는지 본다 — 확인: 두 값을 그 화면에서 복사했다. 한 화면에 없으면 Settings → API Keys 경로로 가이드 `/day3/google-oauth` 준비 1을 고치도록 요청했다.
- [ ] **AI가 만든 테이블 SQL 확인(STEP 0):** 새 Supabase 프로젝트와 깨끗한 폴더에서 `/day3/todo-db`·`/day3/mole-ranking` STEP 0 프롬프트를 글자 그대로 Claude Code에 넣고, 받은 SQL을 SQL Editor에서 Run 한다. 그다음 체크포인트 `examples/04-todo-db/final`·`examples/05-mole-ranking/final`(그 프로젝트 값을 넣은 강사 PC 사본)을 연다 — 확인: Security Advisor에 RLS 경고가 없고, 할 일 추가·완료·삭제와 점수 저장·랭킹 표시가 오류 없이 된다(테이블·열 이름 `todos`의 content·done·user_id, `scores`의 player_name·score·user_id, `leaderboard`의 best_score가 체크포인트와 맞음). 다른 계정으로 로그인하면 남의 할 일이 안 보인다. 어긋나면 SQL과 오류를 리허설 기록에 적었다.
- [ ] **Security Advisor의 다른 경고:** 위 STEP 0 결과에서 RLS 경고 말고 다른 경고(예: 랭킹 뷰에 대한 경고)가 뜨는지 본다 — 확인: 뜬 경고 제목을 리허설 기록에 적었고, 뜬다면 3일차에 "자물쇠 경고는 'Table publicly accessible'만 본다"고 말할지, AI에게 고쳐 달라고 할지 정했다.
- [ ] **2일차 "웹의 세 가지 재료" 시간 리허설:** `/day2/html-css-js`의 비유 설명, F12로 글자 바꿔 보기, 실습 1~4, 정답 정리, 되돌리기를 가이드대로 진행한다 — 확인: 리허설 기록의 "2일차 웹의 세 가지 재료" 행에 배정 2시간 대비 실측과, 실습별로 AI 요청이 몇 번 만에 원하는 결과가 나왔는지 적었다.
- [ ] **1일차 대화 끊기 시연이 5분 안에 된다(PRD 추가 2):** `/prompting/` 4절 "작업 하나 = 대화 하나"의 `::: details 강사용 선택 시연(5분)` 3단계(긴 대화에서 규칙 어기기 → `/clear` 뒤 `CLAUDE.md`·상태 3줄로 다시 요청 → 안 나오면 말로 설명하고 2번만)를 타이머를 켜고 해 본다. day1 슬라이드 25장 노트와 같은 순서다 — 확인: 리허설 기록의 "1일차 대화 끊기 시연" 행에 걸린 시간이 5분 이하로 적혀 있고, 1번에서 규칙을 어기는 모습이 나왔는지(안 나왔으면 말로 설명하는 쪽으로 정함)를 적었다.
- [ ] **`CLAUDE.md` 규칙이 새 대화에서도 지켜진다(PRD 추가 2):** 빈 연습 폴더의 `CLAUDE.md`에 규칙 한 줄(예: "코드에 한국어 주석을 단다")을 적고, `/clear` 또는 `claude`를 새로 실행한 뒤 대화에서는 규칙을 말하지 않고 기능 하나를 요청한다. 이것을 두 번 한다 — 확인: 두 번 모두 새로 만든 코드가 규칙을 지켰고, 결과를 리허설 기록의 "`CLAUDE.md` 규칙 새 대화 유지" 행에 적었다. 어기면 규칙 문구를 더 짧고 분명하게 고쳐 가이드 4절 예시를 바꾸도록 요청했다.
- [ ] **1일차 오리엔테이션·프롬프트·To-Do 시간 리허설(PRD 추가 2):** ① 오리엔테이션 0.5시간에 LLM 기초(가이드 홈 "AI(LLM)는 어떻게 동작할까요"·"LLM의 짧은 역사", day1 슬라이드 4~6장)까지 다룬다 ② 프롬프트·AI 디버깅 1시간(`/prompting/` 3·4절 포함) ③ To-Do 1시간(`/day1/todo` STEP 15분×4)을 가이드대로 진행한다 — 확인: 리허설 기록의 1일차 세 행에 배정 대비 실측이 적혀 있다. 오리엔테이션이 넘치면 연표를 말로 줄일지, 슬라이드 5·6장 중 하나를 건너뛸지 정했다.
- [ ] **스킬 실험 다시 돌리기(`supabase-rls-guard` 새 버전):** `/skills/` 가이드대로 스킬이 있을 때 테이블을 부탁한다 — 확인: AI 답 끝에 Security Advisor 확인 안내가 붙고, 점검 SQL(`pg_tables`)을 실행하라는 안내가 없다. 결과를 `examples/07-skill-sample/experiment/`에 새 날짜로 남겼다.
- [ ] **깨끗한 Windows 계정 설치(FR-031, TD-008):** 새 Windows 사용자 계정에서 `/setup/` 가이드대로 설치해 본다. 한글 사용자 폴더 이름 사례도 본다 — 확인: `claude --version`과 로그인까지 끝났고, 가이드 "설치가 안 될 때" 5·6·8번 문구를 실제 화면과 맞췄다.
- [ ] **Google 실로그인·휴대폰:** 3·4절의 로그인·휴대폰 확인을 리허설 때 한 번 더 한다 — 확인: 휴대폰에서 배포한 랭킹 예제에 로그인하고 점수가 저장된다.

## 9. 일차별 준비물

### 1일차 (오리엔테이션·LLM 기초, 환경 세팅, 프롬프트·두 습관, 로또, To-Do)
- [ ] `slides/out/day1.pptx`와 가이드 `/`(홈)·`/setup/`·`/prompting/`을 연다 — 확인: 화면을 전환하며 띄울 수 있다.
- [ ] 오리엔테이션 LLM 기초(가이드 홈 "AI(LLM)는 어떻게 동작할까요"·"LLM의 짧은 역사", 슬라이드 4~6장)를 말할 순서를 정했다 — 확인: 8절 1일차 시간 리허설에서 정한 줄일 곳(넘칠 때)을 알고 있다.
- [ ] 프롬프트 차시의 두 습관("요청은 한 번에 하나씩", "작업 하나 = 대화 하나", 슬라이드 22~25장)과 선택 시연 준비 — 확인: 8절 "대화 끊기 시연"·"`CLAUDE.md` 규칙" 항목이 끝났고, 시연용 빈 연습 폴더와 `CLAUDE.md`가 강의 PC에 있다.
- [ ] 사전 안내문(`instructor/student-notice.md`)의 `(강사 결정` 빈칸과 `(배포 후 확정)` 표시를 모두 채워 수강생 30명에게 보낸다 — 확인: 파일에서 `(강사 결정`·`(배포 후 확정)`을 검색해 0건이고, 발송 기록(메일·메신저)이 있다.
- [ ] 수강생 사전 설치 현황을 받는다(안내문의 설치 확인 회신) — 확인: 미설치 인원 명단이 있다. 그 인원은 1일차 환경 세팅 시간에 먼저 돕는다.
- [ ] Claude Pro 계정 배부 자료(1절 결정에 따름)를 준비한다 — 확인: 30명 분이 빠짐없이 준비되어 있다.
- [ ] 체크포인트 폴더(`examples/01-lotto`, `02-todo`)를 수강생이 받을 방법(가이드 링크, zip 등)을 정한다 **[결정]** — 확인: 수강생 PC 한 대에서 받아 Live Server로 열린다.

### 2일차 (두더지, Git/GitHub, 배포)
- [ ] `slides/out/day2.pptx`, `examples/03-mole` 체크포인트 — 확인: final이 Live Server에서 동작한다.
- [ ] 수강생 GitHub 가입 여부를 다시 확인한다 — 확인: 미가입 인원 명단이 있고 시작 전에 가입시킨다.
- [ ] 4절의 강사 배포 예제가 휴대폰에서 열린다(시연용) — 확인: 휴대폰 화면을 보여 줄 수 있다.

### 3일차 (Supabase·보안, OAuth, 랭킹, To-Do DB)
- [ ] 2절 "일시정지 복구"를 전날 했다 — 확인: 두 프로젝트 활성, `rls-check` PASS.
- [ ] 6절 위험 시연 준비물(이메일 바꾼 SQL 사본, 공개 키 메모, 예제 페이지, `danger-demo.md`)이 있다 — 확인: 6절 체크가 모두 끝났다.
- [ ] 보안 3가지(① 비밀 키는 어디에도 붙여 넣지 않기 ② AI에게 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘" 말하기 ③ 대시보드 경고 확인)를 이 순서로 말할 준비가 됐다 — 확인: 3일차 슬라이드 warning 장과 가이드 `/day3/supabase-security`의 순서가 6절 목록과 같다.
- [ ] 수강생이 자기 프로젝트에서 할 일이 "가입·프로젝트 생성·주소와 공개 키 복사·AI가 만든 SQL 붙여 넣어 실행·Security Advisor 확인"뿐임을 안내한다. `schema.sql`은 강사 예비 프로젝트에만 쓴다 — 확인: 3일차 가이드에 수강생이 `schema.sql`을 직접 실행하는 단계가 없다.
- [ ] 예비 프로젝트 값(URL·공개 키)을 띄울 준비가 됐다 — 확인: 2절 ①의 전달 문구가 준비되어 있다.
- [ ] `slides/out/day3.pptx`, `examples/04-todo-db`·`05-mole-ranking` — 확인: 각 final이 ① 값으로 로그인·저장된다.

### 4일차 (AI 디자인, 하네스 시연, 플러그인, 스킬, 팀 구성, IDEA·PRD)
- [ ] `slides/out/day4.pptx`, 7절 하네스 시연 준비 — 확인: 7절 체크가 모두 끝났다.
- [ ] 팀 구성 방법(2~3인, 10~15팀)과 팀 역할표(`examples/capstone/ops/team-roles.md`)를 띄울 준비 — 확인: 팀 명단을 적을 표가 있다 **[결정]** 팀 구성 방식(자유/지정).
- [ ] Claude Design 경로가 리허설 결과대로다(12-14 단독 사이트 종료 이후) — 확인: 8절 Claude Design 항목이 끝났다.

### 5일차 (TRD, Plan, 구현, 발표)
- [ ] `slides/out/day5.pptx`, 종합 제작 완성본 2개(롤링페이퍼, 퀴즈 + 랭킹)의 배포 URL — 확인: 두 URL이 휴대폰에서 열리고 로그인된다.
- [ ] 발표 순서와 타이머(팀당 5~6분) — 확인: 발표 순서표가 있다.
- [ ] 발표 체크리스트의 "모든 테이블 자물쇠 잠금"을 팀마다 확인할 방법 — 확인: 팀이 대시보드 경고 확인 화면(Security Advisor에 RLS 경고 없음)을 발표에 넣도록 안내했다. `check.sql`은 강사가 팀 프로젝트를 점검할 때만 쓴다.

## 리허설 기록

| 항목 | 배정 | 실측·결과 | 조치 |
|---|---|---|---|
| Supabase 일시정지 복구 소요 시간 | — | | |
| 실습별 소요 시간(NFR-006) | 커리큘럼 배정 시간 | | |
| 하루 실습 뒤 Pro 사용량(OQ-004) | — | | |
| Claude Design 1회 사용량·경로 | — | | |
| 하네스 시연 | 15분 이내 | | |
| 위험 시연(만들기~정리) | 3일차 보안 파트 안 | | |
| 대시보드 표시 이름(Unrestricted·Table publicly accessible·메뉴 경로) | — | | |
| 2일차 웹의 세 가지 재료 | 2시간 | | |
| AI가 만든 STEP 0 SQL(todo-db·mole-ranking)과 체크포인트 동작 | — | | |
| 1일차 대화 끊기 시연 | 5분 이내 | | |
| `CLAUDE.md` 규칙 새 대화 유지(2회) | — | | |
| 1일차 오리엔테이션(LLM 기초 포함) | 0.5시간 | | |
| 1일차 프롬프트·AI 디버깅 | 1시간 | | |
| 1일차 To-Do(STEP 15분×4) | 1시간 | | |
