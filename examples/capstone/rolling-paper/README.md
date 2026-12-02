# 종합 제작 완성본 예시: 우리 반 롤링페이퍼

수강생 팀이 harness-loop-fullstack-kor 플러그인 흐름(IDEA → PRD → TRD → Plan)으로 기획하고 3시간 동안 만들면 이렇게 된다는 예시다.
로그인한 사람만 쪽지를 읽고 쓰며, 내가 쓴 쪽지만 지울 수 있다.

| 폴더·파일 | 내용 |
|---|---|
| [docs/IDEA.md](docs/IDEA.md) | 문제·첫 사용자·범위 (`idea-brainstorm`) |
| [docs/PRD.md](docs/PRD.md) | 화면 3개, FR·NFR과 수용 기준, **모든 테이블 자물쇠 잠금** (`prd-generator`) |
| [docs/TRD.md](docs/TRD.md) | 기술 결정 6개, 테이블·정책 표 (`trd-generator`) |
| [docs/plan.md](docs/plan.md) | 태스크 5개, 시간·담당 (`plan-generator` 축소판) |
| `app/` | 완성 코드(index.html·style.css·script.js·config.js) |
| [`supabase/capstone.sql`](../../../supabase/capstone.sql) | messages 테이블 + 자물쇠 + 정책 3개 (저장소 루트) |

문서에서 **팀 결정(예시)** 로 표시한 곳은 스킬이 질문했을 때 팀이 답했다고 가정한 부분이다. 실제 팀은 자기 답으로 채운다.

## 수업에서 쓰는 법

- **4일차 기획(IDEA+PRD 2시간 15분, TRD+Plan 1시간 30분):** 막힌 팀에게 해당 문서만 보여 준다. 통째로 베끼지 말고 "이 정도 길이면 충분하다"는 기준으로 쓴다. 특히 PRD의 NFR-001(자물쇠 잠금)과 TRD의 TD-003 정책 표는 모든 팀이 같은 형식으로 적게 한다.
- **5일차 구현:** 롤링페이퍼를 고른 팀이 막히면 `app/` 폴더를 Live Server로 열어 완성본 화면과 동작을 비교해 보고, 다른 점을 AI에게 말로 설명한다. 다른 주제 팀은 구조(로그인 → 불러오기 → 쓰기 → 내 것만 지우기)를 참고한다. 3일차 `examples/04-todo-db/final`과 거의 같은 구조다.
- **발표 시연 예:** 로그인 → 분홍 쪽지 붙이기 → 새로고침해도 남음 → 다른 계정에서는 [지우기]가 없음 → 대시보드 Security Advisor에 RLS 경고가 없는 화면.

## 로컬에서 실행

1. (강사) Supabase SQL Editor에서 `supabase/capstone.sql`을 실행한다(강사 프로젝트 ② `vibe-capstone`). 팀 프로젝트는 이 파일 대신 AI에게 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"라고 말해 받은 SQL을 붙여 넣어 실행한다.
2. **자물쇠 점검(대시보드 경고 확인):** 대시보드 **Advisors → Security Advisor**에 RLS 꺼짐 경고(Table publicly accessible)가 없는지 본다. Table Editor에서 테이블에 자물쇠가 열렸다는 표시(예: Unrestricted)가 없는지도 본다.

3. `app/config.js`에 Project URL과 **공개 키**를 넣는다. 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다. 값을 넣기 전에는 화면 맨 위에 안내 띠가 보인다.
4. VS Code에서 `app/index.html`을 Live Server로 연다(`http://127.0.0.1:5500/...`). `file://`로 열면 로그인할 수 없다.

## 배포(GitHub Pages)

1. GitHub에 팀 저장소를 만들고 `app/` 안의 네 파일을 저장소 맨 위에 올린다(`index.html`이 맨 위에 있어야 한다).
2. 저장소 **Settings → Pages → Branch: `main` / `(root)` → Save**. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/`가 열린다.
3. Supabase **Authentication → URL Configuration → Redirect URLs**에 배포 주소(`https://<아이디>.github.io/<저장소>/`)를 추가한다. 빠뜨리면 로그인 뒤 엉뚱한 주소로 돌아간다.
4. 휴대폰으로 배포 URL을 열어 로그인 → 쪽지 붙이기까지 해 본다.

## 발표 체크리스트 대조

[발표 체크리스트](../ops/presentation.md)의 항목을 이 예시에서 어떻게 확인하는지다.

| 체크리스트 항목 | 이 예시에서 확인하는 방법 |
|---|---|
| **필수** 배포 URL이 휴대폰에서 열린다 | 위 배포 4단계 |
| **필수** 로그인 → 이름 표시 → 로그아웃 | 머리말에 "이름님"과 [로그아웃] (PRD FR-001) |
| **필수 · 모든 테이블 자물쇠 잠금** | 대시보드 Security Advisor에 RLS 꺼짐 경고가 없다 (PRD NFR-001) |
| **필수** PRD 수용 기준 2~3개를 시연에 넣음 | FR-002(붙이기), FR-003(새로고침 후 유지), FR-004(남의 쪽지 못 지움) |
| 비밀 키 없음 | `app/config.js`에 공개 키만 (PRD NFR-002) |
| 콘솔 빨간 오류 없음 | 개발자 도구 Console (PRD NFR-004) |
| 다른 계정으로 내 글을 지울 수 없다 | 다른 Google 계정으로 로그인 → 내 쪽지에 [지우기] 없음. 접근 규칙 "지우기는 내 것만"이 막는다 |
| 발표 시간 5분 | 시연은 위 "발표 시연 예" 순서로 2분 |

## 막혔을 때

| 증상 | 원인과 해결 |
|---|---|
| 맨 위에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" | `app/config.js`가 자리표시 값 그대로다. Project URL과 공개 키를 넣는다 |
| 로그인했는데 쪽지가 안 보이고 "쪽지를 불러오지 못했어요" | `capstone.sql`을 실행하지 않았거나 다른 프로젝트에 실행했다. Table Editor에 `messages`가 있는지 본다 |
| [붙이기]를 누르면 "쪽지를 붙이지 못했어요" | 로그인이 풀렸거나 "로그인한 본인만 쓰기" 규칙이 빠졌다. Authentication → Policies에 접근 규칙 3개가 있는지 본다 |
| 로그인 뒤 localhost:3000 같은 엉뚱한 주소로 간다 | Redirect URLs에 지금 주소(로컬 또는 배포)를 추가한다 |
| Security Advisor에 RLS 꺼짐 경고가 있다 | 경고에 보이는 테이블 이름을 넣어 Claude Code에 "이 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"라고 요청하고, 받은 SQL을 SQL Editor에서 실행한 뒤 다시 확인한다 |

## 자동 검사(강사용)

- unit: `node --test tests/unit/rolling-paper.test.mjs` — 입력 검사·본문 형태·지우기 버튼 판정·capstone.sql 정책
- e2e: `node tests/e2e/run-e2e.mjs local rolling-paper` — 가짜 Supabase 서버(tests/support/static-server.mjs의 messages 테이블·/__seed)로 쓰기·표시·내 것 지우기·실패 문구·390px
