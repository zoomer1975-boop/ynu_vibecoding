# 바이브코딩 강의 — TRD

> 현재 단계: TRD 확정(2026-12-01) → 다음은 Architecture
> 기반: [PRD](PRD.md) · [DESIGN](DESIGN.md) · 기술 선택은 사용자가 위임함(PRD 6절: "에이전트가 추천하고 사용자가 확인")

## 확인한 환경 (2026-12-01)
- 제작 PC(강사): Windows 11, Node.js 26.13, npm 11.20, Python 3.15, Git 2.56, Claude Code 2.1.331, python-pptx 1.0.2, Microsoft PowerPoint(Office16) 설치됨, ego lite 브라우저(`ego-browser` CLI) 있음. LibreOffice 없음. Pretendard 1.3.9를 현재 사용자 서체로 설치함(사용자 승인, 2026-12-01).
- 수강생 PC: Windows 노트북, 관리자 권한 있음, Claude Pro 계정.
- 외부 사실은 공식 문서로 확인했다. 출처는 각 TD에 적었고, 공식 문서로 확인하지 못한 것은 "미확인"으로 표시했다.

## TD-001 예제 앱 구성: 빌드 없는 HTML/CSS/JS — 확정
- **선택:** 실습마다 `index.html` + `style.css` + `script.js` 세 파일. 프레임워크, 번들러, npm 의존성은 쓰지 않는다. 외부 라이브러리는 CDN `<script>` 태그로만 넣는다.
- **근거:** NFR-002. 체크포인트로 합류하기 쉽게 코드를 단순하게 유지한다(코드 읽기 수업은 하지 않음, PRD 추가 1). 파일 3개 구조가 가장 단순하다. 또 TD-005(GitHub Pages)에 그대로 올릴 수 있다.
- **대안:** React 또는 Vite는 빌드 개념과 폴더 구조를 먼저 설명해야 해서 1일차 비전공자에게 부담이 크다.
- **로컬 실행:** VS Code 확장 **Live Server**("Go Live" 버튼, `http://127.0.0.1:5500`)를 기본으로 한다. OAuth는 `file://`에서 동작하지 않아 http 주소가 필요하다. Claude Code가 띄우는 `npx serve`는 대안으로만 안내한다.
- **체크포인트:** `examples/<실습>/step-1 … final` 폴더가 각각 독립 실행된다(FR-002).
- **확인 방법:** 각 체크포인트를 로컬 서버로 열어 콘솔 오류가 0개인지 ego lite e2e로 확인한다.

## TD-002 DB·인증: Supabase + supabase-js v2(CDN) + Google 로그인 — 확정
- **선택:** `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>`(공식 문서의 UMD 방식). 인증은 Supabase Auth의 Google provider를 쓰고 범위는 기본(openid, email, profile)만 요청한다. 데이터 보호는 모든 테이블에 RLS를 켜고 정책을 둔다(FR-014, FR-016, FR-017).
- **근거:** Supabase는 사용자 제약이다. UMD 방식은 TD-001의 빌드 없는 구성과 맞는다.
  - 출처: https://supabase.com/docs/reference/javascript/installing
- **확인한 사실**
  - Supabase Free: 활성 프로젝트는 **한 사람당 2개**이고, 본인이 Owner·Admin인 모든 조직을 합친 수다. **1주 동안 쓰지 않으면 일시정지되며** Studio에서 버튼 하나로 복구한다(1년 안). DB 500MB, 월 활성 사용자 50,000명. (https://supabase.com/pricing)
  - 가입할 때 카드가 필요 없는지는 **미확인**이다. 강사가 실제로 가입해 확인한다(FR-041).
  - 테이블에 Data API 권한을 부여하지 않으면 클라이언트 조회가 실패한다는 주의 사항이 있다. 가이드의 "막혔을 때"에 넣는다.
  - Google 로그인이 기본 범위(이름·이메일·프로필)만 요청하면 동의 화면이 "테스트" 상태여도 **테스트 사용자 등록이 필요 없고, 경고 화면이 없고, 7일 만료도 없다.** 그래서 Google 앱 검증을 받을 필요가 없다. (https://support.google.com/cloud/answer/15549945)
  - Google Cloud에 결제 계정이 필요한지는 공식 문서에 명시가 없다(**미확인**). 강사 리허설로 확인한다.
- **확인 방법:** 강사 Supabase 프로젝트에 이메일·비밀번호 테스트 사용자 2명을 만들어, supabase-js 스크립트로 확인한다.
  - A가 쓴 행을 B가 읽거나 수정할 수 없다.
  - 로그인하지 않은 상태의 쓰기는 거부된다.
  - Google 로그인 자체는 자동화하기 어려우므로 ego lite로 수동 확인하고 캡처한다.

## TD-003 Supabase·OAuth 계정 구성: 수강생 각자 계정 — 확정 (사용자, 2026-12-01)
- **선택:** 수강생은 각자 Supabase 계정과 프로젝트 1개를 만들고, 그 안에 To-Do 테이블과 랭킹 테이블을 둔다. Google OAuth 클라이언트도 각자 자기 Google Cloud에서 만들어 자기 계정으로 로그인한다(3일차 OAuth 1.5시간).
- **막혔을 때(FR-002):** 강사가 미리 만든 예비 Supabase 프로젝트의 URL과 공개 키로 바꿔 끼워 다음 실습에 합류한다. 이 예비 프로젝트에서 반 전체 랭킹도 시연할 수 있다.
- **종합 제작:** 팀 드라이버 계정의 두 번째 무료 프로젝트를 쓴다(1인 2개 한도 안).
- **비용:** Supabase 가입에 카드가 필요 없고, Google Cloud OAuth에도 결제 계정이 필요 없다 (사용자 확인, OQ-103 해소).
- **채택하지 않은 대안:** 전부 강사 공용 프로젝트. 수강생이 DB·로그인 설정을 직접 경험하지 못해서 채택하지 않았다.

## TD-004 배포: GitHub Pages — 확정
- **선택:** 수강생 GitHub 공개 저장소 + GitHub Pages(`https://<아이디>.github.io/<저장소>/`). 가이드 사이트도 강사 저장소의 GitHub Pages로 배포한다(FR-030).
- **근거:** 2일차 Git/GitHub 실습과 바로 이어지고, 추가 계정이 필요 없다. 주소가 하나로 고정되어 Supabase Redirect URL과 Google JavaScript origin 설정이 단순하다.
- **대안:** Vercel Hobby는 비상업 용도로 무료다. 하지만 별도 계정이 필요하고 미리보기 주소가 계속 바뀌어 리디렉트 설정이 복잡하다. Netlify도 마찬가지다.
- **주의:** GitHub Pages 주소에는 저장소 이름 경로(`/<저장소>/`)가 붙는다. Supabase Redirect URL에 이 경로까지 넣어야 한다. 대표 오류로 가이드에 넣는다.
- **출처:** https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits , https://supabase.com/docs/guides/auth/redirect-urls
- **공개 저장소와 키:** Supabase Publishable key(공개 키)는 공개돼도 되는 키이고, 보호는 RLS가 맡는다. service_role 키는 어디에도 넣지 않는다(NFR-003). 저장소에 비밀 키 패턴이 없는지 검사한다.
- **확인 방법:** 강사 계정으로 예제 하나를 GitHub Pages에 올려 휴대폰에서 열리는지, 로그인이 되는지 확인한다(push와 배포는 강사 확인 후, PRD 6절).

## TD-005 실습 가이드 사이트: VitePress — 확정
- **선택:** VitePress(Markdown → 정적 사이트). 코드 블록 복사 버튼, 사이드바, 반응형, 로컬 검색을 기본으로 제공한다. GitHub Actions로 GitHub Pages에 배포한다.
- **근거:** FR-030(링크 하나, 복사 버튼, 노트북·휴대폰에서 읽힘). 가이드를 Markdown으로 쓰면 수업 중에 고치기 쉽다. 테마 CSS 변수로 DESIGN 시안 A의 색상과 서체를 적용한다.
- **대안:** MkDocs Material은 Python 기반이다. 손으로 쓴 HTML은 복사 버튼과 검색을 직접 만들어야 한다.
- **확인 방법:** 빌드 성공을 확인하고, ego lite e2e로 1366px·390px 폭에서 가로 스크롤이 없는지와 모든 코드 블록에 복사 버튼이 있는지 확인한다.

## TD-006 슬라이드 제작: python-pptx + PowerPoint 렌더링 확인 — 확정
- **선택:** python-pptx로 일차별 .pptx 5개를 만든다. DESIGN 시안 A의 레이아웃(표지, 본문, 코드, 실습 안내)을 코드로 정의하고, 발표자 노트는 `notes_slide`에 넣는다.
- **근거:** FR-040. python-pptx 1.0.2가 설치되어 있고 발표자 노트를 지원한다(https://python-pptx.readthedocs.io/en/latest/user/notes.html).
- **확인 방법**
  - 스크립트로 장 수, 빈 발표자 노트 0개, 시간표(FR-001)와의 일치를 검사한다.
  - 설치된 PowerPoint를 COM 자동화로 실행해 각 장을 PNG로 내보낸다. 글자 넘침, 대비, 로고 위치를 눈으로 확인한다.
- **서체:** PPTX는 서체를 파일에 넣지 않으므로 Pretendard가 강의 PC에 설치되어 있어야 한다. 설치되어 있지 않으면 맑은 고딕으로 대체되어 보인다. 제작 PC에는 설치를 마쳤고, 강의 PC 설치는 강사 체크리스트(FR-041)에 넣는다.

## TD-007 이미지와 화면 캡처 — 확정 (사용자 제약)
- 이미지는 Paseo에서 새 탭으로 ChatGPT(Codex 제공자, `codex/gpt-6.2-sol`) 에이전트를 열어 생성한다(사용자 정정, 2026-12-01). 프롬프트와 결과는 `assets/generated/`에 함께 남긴다. 상용 캐릭터 이름이나 스타일 지정은 프롬프트에 쓰지 않는다(NFR-004).
- 화면 캡처는 ego lite로 한다. 가이드용 캡처는 `docs-site/public/captures/`에 둔다.

## TD-008 수강생 환경 설치 안내 — 확정
- **Claude Code:** PowerShell에서 공식 설치 명령 `irm https://claude.ai/install.ps1 | iex`를 실행한다. 관리자 권한이 필요 없다. Pro 요금제에 포함된다.
  - 사용량은 5시간 단위 세션 한도와 주간 한도가 있고, claude.ai·데스크톱 앱과 사용량을 공유한다. 정확한 수치는 공개되지 않았다.
  - 출처: https://code.claude.com/docs/en/setup , https://support.claude.com/en/articles/11647753-understanding-usage-and-length-limits
- **Git for Windows:** 필수로 설치한다. Claude Code에는 선택 사항이지만, 2일차 Git 실습과 플러그인 마켓플레이스 등록에 필요하다.
- **VS Code + Live Server 확장, Node.js LTS:** Node.js는 PRD 일정에 따라 설치하고, `npx serve` 대안과 4일차 개발 언어 소개에 쓴다.
- **플러그인:** `/plugin marketplace add GangJaeYu/harness_loop_full_korean` → `/plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor`. 세션 안의 `/plugin install`은 바로 설치되지 않고 설치 범위를 고르는 화면이 열리므로, 가이드에 그 화면 캡처를 넣는다. (https://code.claude.com/docs/en/discover-plugins)
- **나만의 스킬:** 프로젝트 `.claude/skills/<이름>/SKILL.md`에 둔다. 머리말(frontmatter)에는 `name`과 `description`을 쓴다. (https://code.claude.com/docs/en/skills)
- **확인 방법:** 강사 리허설 때 깨끗한 Windows 계정에서 가이드 순서대로 설치해 본다(FR-031).

## TD-009 opencode(보조) — 잠정 (변동 큼)
- **확인 날짜:** 2026-12-02 (공식 출처 재확인, OQ-105. 원래 2026-12-15 무렵 예정이던 재확인을 앞당김)
- **현재 상태:** 저장소는 `anomalyco/opencode`로 옮겨졌다(`github.com/sst/opencode` → 301 → `github.com/anomalyco/opencode`).
- **설치(Windows):** 공식 문서에 "Windows package managers are not supported."라고 적혀 있다. 기본은 데스크톱 앱 설치 파일 `opencode-desktop-win-x64.exe`(ARM은 `-win-arm64.exe`, README 표기 "Desktop app (BETA)")이고, 대안은 GitHub 릴리스의 독립 실행 zip(`opencode-windows-x64.zip`, `-x64-baseline.zip`, `-arm64.zip`)이다. npm 패키지 `@opencode/cli`(2.4.3, os에 win32 포함)도 있으나 Windows 실기 설치는 **미확인**이라 가이드에 넣지 않는다. 구 패키지 `opencode-ai`(1.19.6, v1)는 쓰지 않는다. 터미널 실행 명령은 `opencode`(전체 화면 터미널 화면을 연다).
- **사용자 결정(2026-12-02):** opencode는 한도 소진 시 대안이며, 가이드는 로그인 없이 무료 모델로 이어 가는 것만 보여 준다(설치 → `opencode` 실행 → `/models`에서 Free 모델 고르기 → 이어서 작업). 아래 로그인·Claude Agent 사실은 기록으로만 남기고 가이드에는 넣지 않는다.
- **로그인·모델 선택(사실 기록):** 로그인은 `/connect` → OpenCode 선택 → OpenCode 계정 로그인이다(`opencode auth login`은 현재 문서에 없다). 모델은 `/models`로 고른다.
- **무료 모델:** OpenCode Zen의 무료 모델 11개는 **전부 기간 한정**("for a limited time")이다. 기본은 zero-retention이지만 일부 모델은 예외로 입력 데이터를 학습에 쓸 수 있다. 가이드에 "개인정보와 비밀 키를 넣지 말 것"이라는 경고를 넣는다. 목록이 자주 바뀌므로 가이드에는 모델 이름을 고정하지 않고 "Free가 붙은 모델을 고른다"로 쓴다.
- **Claude Agent 주의(사실 기록):** "Claude Agent runs Claude Code on your machine" — Claude 플랜을 쓰므로 Claude Pro와 **같은 한도**를 쓴다. 한도 소진 때는 Claude Agent가 아니라 무료(Free) 모델을 고른다.
- 로그인 없이 무료 모델을 쓸 수 있는지는 공식 문서로 **확인되지 않았다**. **확인 방법:** 강의 전 새 PC에서 OpenCode 계정 없이 설치·`/models`로 Free 모델 선택·요청 한 번을 실제로 시험한다. 안 되면 가이드를 다시 정한다.
- 무료 모델에 카드가 필요한지는 **여전히 미확인**이다. 시작 절차 1단계가 "add your billing details and credits"이고, 무료 모델이 예외인지는 명시가 없다. 위 실기 시험에서 함께 확인한다. 확인 전까지 가이드는 "카드나 결제를 요구하면 입력하지 말고 강사에게 알린다"를 유지한다.
- **출처:** https://opencode.ai/docs/ , https://opencode.ai/download , https://opencode.ai/docs/zen/ , https://opencode.ai/docs/models/ , https://opencode.ai/docs/providers/ , https://opencode.ai/docs/cli/ , https://github.com/anomalyco/opencode

## TD-010 AI 디자인 도구: Claude Design — 확정 (사용자, 2026-12-01)
- **선택:** 4일차 AI 디자인 실습은 Claude Design으로 To-Do 앱 리디자인 시안을 만들고, 그 결과를 Claude Code로 앱에 적용한다. Google Stitch 등 외부 도구는 쓰지 않는다.
- **근거:** 사용자 결정. 수강생에게 지급하는 Claude Pro 계정 하나로 해결되어 추가 가입이 필요 없다.
- **사실 확인(OQ-104, 공식 문서 확인 2026-12-01, 지원 문서 최종 수정 2026-10-30):**
  1. **Pro에서 사용 가능 — 확인.** "Claude Design is available on Free, Pro, Max, Ultra, Team, and Enterprise plans, and it's on by default." 출처: https://support.claude.com/en/articles/14604416-get-started-with-claude-design , https://support.claude.com/en/articles/14604406-claude-design-admin-guide-for-team-and-enterprise-plans
  2. **사용량 공유 — 확인.** 별도 한도가 없고 Claude Code·채팅과 같은 한도를 쓴다. "Design activity draws from the same pool as the rest of your work with Claude, including Claude Code, so there's no separate Claude Design allowance to track." 예전에는 주간 별도 한도가 있었으나 지금은 공유 한도로 합쳐졌다. 출처: https://support.claude.com/en/articles/14604416-get-started-with-claude-design , https://claude.com/product/design
  3. **결과를 코드로 넘기는 방법 — 확인.** 프로젝트 오른쪽 위 "Export" 버튼에서 "Download as .zip", "Export as standalone HTML"(그 밖에 PDF·PPTX·Google Slides)을 고를 수 있고, "Handoff to Claude Code" 아래 "Send to local coding agent"·"Send to Claude Code Web"이 있다. Claude Code 쪽에서는 `/design`으로 디자인을 코드베이스에 가져온다("From Claude Code, use /design to import a design into your codebase."). 출처: https://support.claude.com/en/articles/14604416-get-started-with-claude-design , https://support.claude.com/en/articles/14604406-claude-design-admin-guide-for-team-and-enterprise-plans
  - **미확인:** `/design` 명령에 별도 설정이 필요한지는 공식 문서에 없다. Pro 한도 안에서 리디자인 1회가 얼마를 쓰는지도 문서에 없다(OQ-004 리허설에서 잰다).
  - **가이드 반영 사항:** 단독 사이트 claude.ai/design은 2026-12-14에 닫힌다("The standalone version at claude.ai/design closes on December 14, 2026."). 그 뒤에는 일반 대화, Artifacts 탭의 Design 템플릿, Claude Code에서 쓴다. 따라서 06-todo-redesign 가이드는 claude.ai/design 주소가 아니라 대화·Artifacts 탭 경로로 쓴다. 출처: https://support.claude.com/en/articles/14604416-get-started-with-claude-design
  - 리허설 때 Pro 계정으로 To-Do 리디자인과 Claude Code 넘기기를 1회 해 보고 화면 경로를 가이드에 맞춘다.

## TD-011 검증 도구 — 확정 (세부 구성은 Harness에서)
- **lint:** 예제 JS는 ESLint, HTML은 html-validate. 프로젝트 로컬 npm으로 설치한다.
- **unit:** Node 내장 테스트(`node:test`). 예: 로또 1,000회 추첨에서 중복 0건, 범위 안. 예제 로직은 브라우저와 Node 양쪽에서 불러올 수 있게 순수 함수로 분리한다.
- **e2e:** ego lite 브라우저(`ego-browser nodejs`, 사용자 지정 2026-12-01 — Playwright 대체). 정적 서버와 가짜 Supabase 모드로 체크포인트별 콘솔 오류 0개, 두더지 게임 종료·재시작, To-Do 빈 입력 거부, 가이드 사이트 반응형을 확인한다.
- **Supabase 연동 검증:** TD-002의 테스트 사용자 스크립트로 한다. 강사가 Supabase 프로젝트를 만든 뒤에만 실행할 수 있고, 그 전까지는 해당 작업이 차단된다.
- **슬라이드:** TD-006의 구조 검사와 PowerPoint PNG 렌더링.
- **사람 확인으로 남는 것:** Google 로그인 실제 흐름, 휴대폰에서 배포 URL 열기, 실습 소요 시간(NFR-006 리허설), Pro 한도(OQ-004).

## 미결

| ID | 종류 | 내용 | 영향 | 해소 방법 |
|---|---|---|---|---|
| OQ-101 | 해소 | 수강생 각자 계정으로 설정·로그인 (TD-003) | FR-014~017, FR-041 | 사용자 결정(2026-12-01) |
| OQ-102 | 해소 | 제작 PC에 Pretendard 설치 완료. 강의 PC는 체크리스트로 | FR-040 | 사용자 승인(2026-12-01) |
| OQ-103 | 해소 | Supabase 가입·Google OAuth 모두 카드·결제 계정 불필요 | 무료 조건 | 사용자 확인(2026-12-01) |
| OQ-104 | 해소(문서) | Pro 사용 가능 — 확인 / 사용량은 Claude Code·채팅과 공유(별도 한도 없음) — 확인 / Export(.zip·standalone HTML)와 "Handoff to Claude Code", Claude Code `/design` — 확인 (https://support.claude.com/en/articles/14604416-get-started-with-claude-design). `/design` 별도 설정 필요 여부 — 미확인. claude.ai/design 단독 사이트는 2026-12-14 종료 | FR-018 | 공식 문서 확인 완료(2026-12-01). 화면 경로는 리허설 1회로 맞춤 |
| OQ-105 | 해소(일부 미확인) | opencode 무료 모델 목록과 조건 변동 | NFR-005 | 2026-12-02 공식 출처 재확인(TD-009, phase-07-task-03). 로그인 없이 무료 모델 사용·카드 필요 여부는 강의 전 실기 확인 |
| OQ-004 | 실험 | (PRD에서 이어짐) Pro 한도가 하루 실습을 감당하는지 | NFR-005 | 리허설 측정 |

## 변경 기록
- 2026-12-02: Supabase API 키 명칭을 현행으로 바꿨다(공식 문서 https://supabase.com/docs/guides/api/api-keys).
  - 클라이언트 키는 **Publishable key**(`sb_publishable_…`), 서버 키는 **Secret key**(`sb_secret_…`)다.
  - 예전 `anon`·`service_role` 키는 2027년 초 폐지 예정이고, 지금은 두 체계가 함께 동작한다.
  - 대시보드 위치는 Settings → API Keys다.
  - 코드·설정 이름을 `SUPABASE_ANON_KEY`에서 `SUPABASE_PUBLISHABLE_KEY`로 통일했다(`CAPSTONE_*` 포함). 비로그인 요청의 Postgres 역할 이름은 여전히 `anon`이라 SQL의 `to anon`은 그대로 둔다.
