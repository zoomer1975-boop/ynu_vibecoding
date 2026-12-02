# 미검증·사람 확인 목록

> 작성: 2026-12-02 (phase-07-task-02) · 갱신: 2026-12-02 (phase-08-task-06, PRD 추가 1 반영: #1·#6·#7 고침, #23~#28 추가) · 기준 커밋 c67285a + 이 태스크 변경 · 근거: [PRD](PRD.md) NFR-001·NFR-006·OQ-004·추가 1(NFR-009·NFR-010), [HARNESS 한계](../harness_setup/HARNESS.md), `harness_setup/evidence/*/validation.md`, `harness_setup/evidence/phase-08-task-02/supabase-facts.md`, `plan_setup/LOG.md`
> 확인 방법의 정본은 [강사 체크리스트](../instructor/checklist.md)다. 아래 "체크리스트" 열의 절·항목 이름으로 찾는다. 확인을 마치면 체크리스트에 표시하고 맨 아래 "리허설 기록"에 결과를 적는다.

자동 게이트(lint·unit·e2e·슬라이드 검사)는 모두 통과했다([gates.md](../harness_setup/evidence/phase-07-task-02/gates.md)). PRD 추가 1 반영 뒤 lint·unit 227건·슬라이드 검사·가이드 빌드 2종을 다시 통과했다([phase-08-task-06 handoff](../harness_setup/evidence/phase-08-task-06/handoff.md), e2e는 조정자가 따로 실행). 아래 항목은 자동 게이트로 판정할 수 없거나, 외부 계정이 없어 아직 판정하지 못한 것이다. 모두 **강사**가 확인한다.

## 1. 외부 서비스 실연동 — 차단 상태 (phase-03-task-04 `blocked`)

차단 해소 조건: 강사 Supabase 프로젝트 ① `vibe-course` 생성·`schema.sql` 적용, `.env.local`(URL·공개 키·테스트 사용자 A/B), Google OAuth 클라이언트, GitHub Pages 승인. 조건이 채워지면 조정자가 03-04를 다시 열어 `npm run e2e:db`와 `node supabase/rls-check.mjs`로 판정한다. 기한: PLAN "사람이 해야 하는 일" 12/05(①)·12/09(②).

| # | 무엇을 | 왜 자동 확인 못 했나 | 언제·어떻게 | 체크리스트 |
|---|---|---|---|---|
| 1 | 실제 Supabase에서 RLS 동작: 모든 테이블의 자물쇠가 잠김(강사는 `check.sql`, 수강생은 Security Advisor에 RLS 경고 없음으로 확인 — PRD 추가 1), 테스트 사용자 B가 A의 할 일·점수를 못 보거나 못 고침, 비로그인 쓰기 거부 (FR-014·016·017, NFR-008) | 강사 프로젝트와 `.env.local`이 없다. 로컬 e2e는 가짜 Supabase라 RLS·키 검사를 흉내 내지 않는다(HARNESS 한계). lint는 SQL 파일에 `enable row level security`가 있는지만 본다 | ① 생성 직후. `check.sql` → `rls-check.mjs` PASS → 조정자에게 알려 `e2e:db` 실행 | §2 ① `schema.sql`·`check.sql`·`.env.local`·`rls-check` |
| 2 | Google 실로그인: ~~로컬(5500)~~ **로컬은 2026-12-02 확인됨**(evidence/phase-03-task-04/oauth/). 남은 것은 **배포 URL**에서 로그인 → 이름 표시 → 로그아웃이다(FR-015). 예제 앱이 Pages에 배포된 적이 없어, 리허설 때 강사가 앱을 배포하고 그 주소를 Redirect URLs에 넣은 뒤 확인한다 | 실제 Google 계정 로그인은 자동화하지 않는다. e2e는 로그인 버튼과 redirect 호출까지만 본다 | OAuth 설정 직후 한 번, 리허설 때 한 번 더. ego lite로 로그인 전·후 캡처 | §3 전체, §3 "실제 Google 로그인 화면 캡처", §8 "Google 실로그인·휴대폰" |
| 3 | GitHub Pages로 가이드 사이트 배포(FR-030). Actions `docs` 워크플로 성공, 확정 주소 | 이 PC에 gh CLI가 없어 Pages 설정을 바꿀 수 없다. 워크플로 구성만 검증됨(05-01), 실행은 안 함 | 저장소 Settings → Pages → GitHub Actions 후 push | §4 "Settings → Pages", "수강생 안내문 가이드 주소 확정" |
| 4 | 2일차 배포 실습: 두더지 final을 강사 GitHub Pages에 올려 휴대폰으로 열기, 이전 커밋 되돌리기 (FR-013) | 실제 배포는 강사 계정 작업 | Pages 설정 뒤 | §4 "2일차 배포 실습용 예제" |
| 5 | 종합 제작 완성본 2개(롤링페이퍼, 퀴즈 + 랭킹)의 실DB·배포 URL 동작 (FR-019) | 프로젝트 ② `vibe-capstone` 미생성. 로컬 e2e(가짜 Supabase)는 통과 | ② 생성 뒤(12/09) | §2 ②, §9 5일차 |
| 6 | 3일차 위험 시연(RLS 끈 테이블 조회·삭제 → 잠금 → 차단, 게임 랭킹 점수 조작)을 실제 프로젝트에서 리허설, 시연 뒤 정리. 대본 정본은 `instructor/danger-demo.md`(슬라이드·가이드에는 시연 코드 없음) | 실제 DB 필요 | 3일차 전 리허설 | §6 전체 |
| 7 | 대시보드 RLS 경고 화면 캡처(Table Editor의 테이블 이름 옆 표시, Security Advisor 경고)와 슬라이드·가이드 "🔒 자물쇠 점검" 대조. 수강생 확인 수단은 Security Advisor가 1차, Table Editor 표시가 보조다(PRD 추가 1). 표시 이름 자체는 #23 | 대시보드 화면은 강사 계정에서만 보인다 | §6 리허설 (1) 직후, 정리 전 | §6 "대시보드 경고 캡처", §8 "대시보드 RLS 경고 화면 캡처" |
| 8 | 무료 프로젝트 일시정지 복구에 걸리는 시간 | 1주 미사용 뒤에만 재현된다 | 리허설 때 한 번 재고, 강의 전날 복구 | §2 "일시정지 복구" |

## 2. 기기·화면

| # | 무엇을 | 왜 자동 확인 못 했나 | 언제·어떻게 | 체크리스트 |
|---|---|---|---|---|
| 9 | 휴대폰 실기기에서 가이드 사이트·배포 예제가 읽히고 코드 복사가 되는지 (FR-030, FR-013) | e2e는 데스크톱 브라우저의 390px 폭으로 가로 스크롤 없음만 확인했다. 실제 휴대폰 브라우저·터치 복사는 아니다 | 배포 직후와 리허설 | §4 "노트북과 휴대폰", §8 "Google 실로그인·휴대폰" |
| 10 | 강의 PC의 Pretendard 설치, PowerPoint에서 5개 덱 열기, 프로젝터에서 코드 장 가독성 | 제작 PC에서만 확인(PNG 렌더). 강의실 장비는 다르다 | 강의 PC 준비 때 | §5 |
| 11 | 실제 Chrome에서의 동작 | e2e는 ego lite(Chromium 기반)로 돌렸다. Chrome 자체는 아니다 | 리허설 때 Chrome으로 각 final을 Live Server(5500)에서 연다 | §5 "Live Server로 examples/01-lotto/final" |

## 3. 시간·사용량

| # | 무엇을 | 왜 자동 확인 못 했나 | 언제·어떻게 | 체크리스트 |
|---|---|---|---|---|
| 12 | 실습별 소요 시간이 배정 시간에 맞는지 (NFR-006) | 사람이 가이드대로 따라 해 봐야 잴 수 있다(PRD가 문서 단계 미검증으로 정함) | 리허설. 실습마다 걸린 시간을 기록하고 넘치면 단계를 줄인다 | §8 "실습별 소요 시간 측정" |
| 13 | Claude Pro 한도가 하루 6시간 실습을 감당하는지 (OQ-004, NFR-005) | 실제 Pro 계정 사용량을 재야 한다. 공식 문서에 수치가 없다(TRD) | 리허설. 하루치 실습 전후 `/usage` 기록 | §8 "Pro 한도 측정" |
| 14 | 하네스·Loop 시연을 강사가 대본대로 진행해 15분 안에 끝나는지 (FR-022) | 자동 리허설은 게이트 실패 → `claude -p` 수정 → 통과까지 50초만 쟀다. 사람이 설명하며 진행하는 시간은 아니다. 데모는 Node 26.13에서만 확인했다 | 4일차 전 리허설. 강의 PC의 Node LTS에서 `npm run gates` | §7 전체 |

## 4. 도구 화면·경로

| # | 무엇을 | 왜 자동 확인 못 했나 | 언제·어떻게 | 체크리스트 |
|---|---|---|---|---|
| 15 | Claude Design 1회 사용 경로: 12-14 단독 사이트 종료 이후 대화·Artifacts 경로에서도 Export 메뉴가 나오는지, `/design`에 별도 설정이 필요한지 (FR-018, TD-010) | 공식 문서로 기능은 확인했으나 화면 경로·메뉴 이름은 문서에 없다. 가이드에 "리허설에서 확인" 상자가 있다(`/day4/ai-design`, `examples/06-todo-redesign/README.md`) | 리허설. 결과대로 가이드 상자를 고친다 | §8 "Claude Design 1회 사용 경로", §9 4일차 |
| 16 | Windows에서 `Alt + V`로 Claude Code에 이미지 붙여 넣기 (FR-032) | 공식 문서로만 확인. 키 입력·클립보드는 자동화하지 않았다 | 리허설 | §8 "Windows Alt + V" |
| 17 | 플러그인 설치 범위 선택 화면의 문구, 세션 안 `/plugin` 화면, Git이 없을 때 오류 문구 (FR-021) | 빈 `CLAUDE_CONFIG_DIR`에서 CLI 명령으로 새로 설치(2.2.4 enabled, 스킬 13개)는 확인했다. 대화형 화면은 캡처하지 못했다. 가이드 `/plugin/`에 "미검증" 상자가 있다 | 리허설(깨끗한 Windows 계정). 캡처해 상자를 채운다 | §8 "플러그인 설치 범위 화면 캡처" |
| 18 | opencode 재확인: Windows 설치 방법, 무료 모델 목록·조건 (TD-009, OQ-105, NFR-005) | 무료 모델 조건이 자주 바뀐다. 가이드 `/opencode/`에 "미검증" 상자가 있다 | phase-07-task-03, 2026-12-15 무렵 공식 문서로 다시 확인 | §8 "opencode 재확인" |
| 19 | 깨끗한 Windows 계정에서 `/setup/` 가이드만 보고 Claude Code 로그인까지 (FR-031). 한글 사용자 폴더, PowerShell 실행 정책 등 설치 실패 사례 5·6·8번의 화면 문구 | 제작 PC에는 이미 모든 도구가 깔려 있다. 가이드에 "미검증 표시" 상자가 있다 | 리허설. 새 Windows 사용자 계정에서 | §8 "깨끗한 Windows 계정 설치" |
| 20 | 예시 스킬 `team-design-rules` 실행 결과, 스킬 실험의 재현성 (FR-020) | 실험은 조건마다 1회 실행이라 확률적 한계가 있다(가이드에 밝힘). `team-design-rules`는 실행하지 않았다 | 리허설 때 `/skills/` 가이드대로 한 번 | (체크리스트 항목 없음 — §8 리허설 때 함께) |
| 21 | 팀 노트북에서 드라이버 교대 시 `/login`으로 계정 전환 (FR-019 역할·교대) | 다른 사람 계정이 필요하다 | 리허설 때 두 계정으로 | (체크리스트 항목 없음 — `examples/capstone/ops/team-roles.md`) |

## 5. 사실 확인

| # | 무엇을 | 왜 자동 확인 못 했나 | 언제·어떻게 | 체크리스트 |
|---|---|---|---|---|
| 22 | 개발 언어 "대표 서비스(알려진 사례)"(FR-023, 5일차 4~9장, `/capstone/trd`) | 웹 자료로 확인했으나 회사 자료가 바뀔 수 있다. 확인 상태: Instagram(Python·Django, 2016 공식 글), Google의 Kotlin 우선(2019 I/O) — 1차 자료. Netflix·PayPal(Node.js) — 2차 자료라 "공개한 적이 있다"로 완화. **Swift는 06-05까지 서비스가 아니라 "Apple이 2014년에 발표"라는 발표 사실이었다.** 07-02에서 "Lyft가 2015년에 아이폰 앱을 Swift로 새로 만들었다고 공개"로 바꿨다(Lyft 발표를 다룬 The Next Web 2015-07 보도, 2차 자료) | 슬라이드 발표 전 강사가 한 번 읽고, 의심스러우면 "대표 서비스: 강사 확인"으로 바꾼다 | (체크리스트 항목 없음) |

## 5-1. PRD 추가 1(초보자 눈높이 전환) 이후 확인할 것 — phase-08-task-06

가이드·슬라이드·강사 자료는 "Supabase는 AI에게, 수강생은 가입·프로젝트 생성·주소와 공개 키 복사·SQL 붙여 넣기 실행·경고 확인만" 방향으로 바뀌었다. 대시보드 표시 이름은 공식 문서(`supabase-facts.md`)로 일부만 확인했다. AI가 만든 SQL은 실행해 보지 않았다.

| # | 무엇을 | 왜 자동 확인 못 했나 | 언제·어떻게 | 체크리스트 |
|---|---|---|---|---|
| 23 | 대시보드 표시 이름 실기 확인: ① Table Editor에서 RLS 꺼진 테이블 옆 표시 "Unrestricted" ② Security Advisor 경고 제목 "Table publicly accessible" ③ 메뉴 경로 "Advisors → Security Advisor". 가이드(`/day3/*`, lock-check, capstone)·3·5일차 슬라이드·`supabase-rls-guard` 스킬·강사 자료가 이 문구를 쓴다 | ②·③은 공식 문서(database-advisors)로만 확인했고, ①은 문서에 없다(가이드는 "예: Unrestricted" 보조로만 씀, 보안 3가지 표준 문구 ③에는 그대로 있음). 대시보드는 강사 계정에서만 보이고 개편으로 바뀔 수 있다 | 리허설 §6 위험 시연 (1) 직후, 정리 전에 캡처. 다르면 표준 문구와 가이드·슬라이드를 함께 고친다 | §6 "대시보드 경고 캡처", §8 "대시보드 표시 이름 실기 확인" |
| 24 | 2일차 1차시 새 구성 "웹의 세 가지 재료(HTML·CSS·JS)"(비유 → F12로 글자 바꿔 보기 → 실습 1~4 → 정답 정리 → 되돌리기)가 배정 2시간에 맞는지 (FR-001, NFR-006) | 코드 읽기 차시를 "AI에게 바꿔 달라고 하고 결과 확인"으로 새로 썼다(08-03·08-05). 사람이 따라 해야 시간과 AI 응답 횟수를 잴 수 있다 | 리허설. 실습마다 실측을 적고 넘치면 실습 4를 줄인다 | §8 "2일차 웹의 세 가지 재료 시간 리허설" |
| 25 | AI가 STEP 0 프롬프트(`/day3/todo-db`, `/day3/mole-ranking`)로 만든 SQL에 ① 모든 테이블 RLS와 본인 것만 보이는 정책이 실제로 들어가는지 ② 테이블·열 이름이 체크포인트 코드와 맞는지(`todos`: content·done·user_id, `scores`: player_name·score·user_id, `leaderboard`: best_score) ③ 그 SQL로 체크포인트 final이 동작하는지 (FR-015·016·017, NFR-010) | Claude Code로 실제 생성·실행을 하지 않았다. 결과가 확률적이다. 프롬프트는 테이블 이름만 고정하고 열 이름은 말로 묘사했다. 어긋나면 체크포인트 합류 때 404·400이 난다(가이드 막혔나요에 `schema.sql` 예비안 있음) | 리허설. 새 프로젝트에서 프롬프트를 글자 그대로 넣고 Run → final 사본으로 동작 확인. 열 이름이 자주 어긋나면 프롬프트에 열 이름을 말로 더 적는다 | §8 "AI가 만든 테이블 SQL 확인(STEP 0)" |
| 26 | Supabase **Connect** 대화상자에서 Project URL과 Publishable key가 한 화면에 보이는지 (`/day3/google-oauth` 준비 1, 3일차 슬라이드) | 공식 문서(api-keys)는 Connect 대화상자와 Settings → API Keys를 위치로 적지만, 한 화면에 둘 다 보이는지는 화면으로 확인하지 않았다 | 리허설. 새 프로젝트에서 Connect를 눌러 본다 | §8 "Connect 대화상자 확인" |
| 27 | Security Advisor에 RLS 말고 다른 경고(예: 랭킹 뷰에 대한 경고, 함수 경고)가 뜰 때 수강생이 자물쇠 경고로 오해하지 않는지 | 가이드는 "Table publicly accessible"만 통과 기준으로 쓴다. AI가 만든 뷰·함수에 따라 다른 경고가 뜰 수 있는데, 실제 SQL을 실행해 보지 않았다 | #25와 같이. 뜬 경고 제목을 기록하고 3일차 안내 문장을 정한다 | §8 "Security Advisor의 다른 경고" |
| 28 | 스킬 예시 `supabase-rls-guard` 새 버전(보안 3가지, 점검 SQL 없음)으로 스킬 실험을 다시 돌리지 않았다 (FR-020) | `examples/07-skill-sample/experiment/`는 2026-12-01 옛 버전(`pg_tables` 점검 SQL 지시) 결과다. 사용량을 아끼려고 08-04에서 다시 실행하지 않았고, README 머리에 옛 결과임을 밝혔다 | 리허설 때 `/skills/` 가이드대로 한 번. 새 결과를 새 날짜로 남긴다 | §8 "스킬 실험 다시 돌리기" |

## 6. 자동 검사의 알려진 한계 (판정에는 영향 없음)

- 가짜 Supabase는 RLS·키 검사·OAuth 복귀를 흉내 내지 않는다. PATCH·DELETE 응답 형태(200+배열 vs 실제 204)도 다르다. → 1절 #1·#2에서 실제로 확인한다.
- RLS lint는 `with … select into`로 만든 테이블을 놓치고, `"Abc"`와 `abc`를 같은 이름으로 보고, 문자열 안 `into`를 오탐한다. 강의 SQL에는 해당 사례가 없다(HARNESS 한계).
- 슬라이드 글자 크기 검사는 표·차트 안의 글자를 보지 않는다(현재 레이아웃에는 표·차트 없음).
- e2e는 Live Server(5500) 대신 저장소 정적 서버(4173)를 쓴다. 둘 다 http 정적 서비스라 동작은 같고 포트만 다르다.

## 7. 알고도 남겨 둔 경미 사항

- To-Do `step-1`~`3`은 띄어쓰기 없는 긴 문자열을 넣으면 390px에서 넘친다. 줄바꿈은 `final` 기능으로 설명하므로 의도된 단계 차이다.
- 롤링페이퍼 `remove()`가 0행을 지워도 성공으로 보이는 점, DB 쪽 trim 공백 한계(04-03).
- 랭킹의 이름 사칭과 이름별로 랭킹이 여러 줄 생기는 한계(05-mole-ranking·quiz-ranking README 한계 절에 기록).
- 가이드 사이트 검색 버튼의 "Ctrl" 글자가 흐리다(05-01). 리디자인 after의 비활성 버튼 대비 미달(WCAG가 비활성 컨트롤을 예외로 둠, 04-01).

## 8. 이 태스크에서 발견한 범위 밖 결함

- ~~가이드 홈 본문이 자리 표시~~ → **해소(2026-12-02, phase-07-task-04)**: 홈에 오리엔테이션 본문을 채웠고, 사이트 전체 md에 stub·준비 중 문구가 남으면 unit이 실패하는 검사를 추가했다(독립 검증 PASS).

## 9. 강사 결정 빈칸 (검증이 아니라 결정)

Pro 계정 배부 방식, 예비 프로젝트 값 전달 방법, 체크포인트 폴더 배포 방식, 팀 구성 방식, 연락처 — 체크리스트의 **[결정]** 표시 항목과 `instructor/student-notice.md`의 `(강사 결정` 빈칸.

## NFR-001 (Windows 11 + Claude Code CLI + Chrome 재현) — 확인한 것과 안 한 것

**확인함 (이 PC: Windows 11, PowerShell 5.1, Node 26.13, Python 3.15, Claude Code 2.1.331)**
- 모든 자동 게이트: lint, unit 161건, 슬라이드 검사 5덱·자체 검사 14건, e2e 99건(ego lite), 가이드 사이트 빌드 2종(로컬 base, 배포 base) — 2026-12-02 재실행
- PowerPoint(Office16)에서 5개 덱 열기·PNG 렌더
- Claude Code CLI로 플러그인 새로 설치(빈 설정 폴더)와 `idea-brainstorm` 로드(05-02), 스킬 호출 실험(04-02), 하네스 데모 수정(`claude -p`, 04-06)
- 공식 문서로 확인: `/rewind`·Esc 두 번·`Alt + V`·`/usage`(05-03), Claude Design 사용 조건(01-03)

**확인하지 않음**
- 깨끗한 Windows 계정에서의 설치(#19), 실제 Chrome(#11), Live Server 5500 실사용, 대화형 `/plugin` 화면(#17), `Alt + V` 키 입력(#16), 외부 계정이 필요한 1절 전체, 휴대폰(#9), 소요 시간·한도(#12·#13)
- 가이드 안의 "미검증"·"리허설에서 확인" 상자 4곳(`/setup/`, `/plugin/`, `/opencode/`, `/day4/ai-design`)은 위 #15·#17·#18·#19에 대응한다. 확인 뒤 상자를 고친다.
