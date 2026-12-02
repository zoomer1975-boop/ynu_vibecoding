# 종합 제작 완성본 예시: 바이브코딩 상식 퀴즈 + 랭킹

수강생 팀이 harness-loop-fullstack-kor 플러그인 흐름(IDEA → PRD → TRD → Plan)으로 기획하고 3시간 동안 만들면 이렇게 된다는 예시다.
누구나 10문제를 풀 수 있고, 로그인하고 풀면 점수가 저장돼 상위 10명 랭킹에 올라간다. 남의 점수는 고치거나 지울 수 없다.

| 폴더·파일 | 내용 |
|---|---|
| [docs/IDEA.md](docs/IDEA.md) | 문제·첫 사용자·범위 (`idea-brainstorm`) |
| [docs/PRD.md](docs/PRD.md) | 화면 3개, FR·NFR과 수용 기준, **모든 테이블 자물쇠 잠금** (`prd-generator`) |
| [docs/TRD.md](docs/TRD.md) | 기술 결정 8개, 테이블·정책 표, 한 번만 저장 (`trd-generator`) |
| [docs/plan.md](docs/plan.md) | 태스크 6개, 시간·담당 (`plan-generator` 축소판) |
| `app/` | 완성 코드(index.html·style.css·script.js·config.js). 문제 10개는 `script.js` 맨 위 `QUESTIONS` |
| [`supabase/capstone.sql`](../../../supabase/capstone.sql) | "2) 퀴즈" 구획: quiz_scores 테이블 + 자물쇠 + 정책 2개 + quiz_leaderboard 뷰 (저장소 루트) |

문서에서 **팀 결정(예시)** 로 표시한 곳은 스킬이 질문했을 때 팀이 답했다고 가정한 부분이다. 실제 팀은 자기 답으로 채운다.

## 수업에서 쓰는 법

- **4일차 기획(IDEA+PRD 2시간 15분, TRD+Plan 1시간 30분):** 막힌 팀에게 해당 문서만 보여 준다. 통째로 베끼지 말고 "이 정도 길이면 충분하다"는 기준으로 쓴다. 특히 PRD의 NFR-001(자물쇠 잠금과 **한계**)과 TRD의 TD-004 정책 표는 모든 팀이 같은 형식으로 적게 한다.
- **5일차 구현:** 퀴즈를 고른 팀이 막히면 `app/` 폴더를 Live Server로 열어 완성본 화면과 동작을 비교해 보고, 다른 점을 AI에게 말로 설명한다. 3일차 `examples/05-mole-ranking/final`과 거의 같은 구조다(게임 → 끝나는 순간 한 번 저장 → 랭킹 다시 불러오기). 문제 만들기는 기획 담당이 구현과 동시에 한다(plan task-01).
- **발표 시연 예:** 비로그인으로 풀기 → "로그인하면 기록이 저장됩니다" → 로그인 → 다시 풀기 → 랭킹에 내 이름 → 대시보드 Security Advisor에 RLS 경고가 없는 화면 → **한계 설명** 한 문장.

## 한계: 점수 조작은 RLS로 막지 못한다

점수는 브라우저가 계산해서 `{ quiz_id, player_name, score }`로 보낸다. 자물쇠(RLS)는 "누가 어느 행을 추가·수정·삭제하는가"를 막을 뿐, **내 행에 어떤 숫자를 넣는가는 판단하지 못한다.**

- 막는 것: 비로그인 추가, 남의 이름(user_id)으로 추가, 누구의 점수든 수정·삭제(정책 없음).
- 막지 못하는 것: 로그인한 사람이 개발자 도구에서 요청을 직접 만들어 자기 점수를 10점으로 보내는 것. DB는 0~10점 범위만 지킨다.
- 정답도 `script.js`에 들어 있어서 개발자 도구로 볼 수 있다.
- 제대로 막으려면 답안만 보내고 DB 함수(또는 서버)가 채점해야 한다. 3일차 범위 밖이라 이번에는 한계로 받아들이고 발표 때 설명한다(PRD OQ-001).

### 이름도 글자로 보내는 값이에요
- `player_name`(랭킹에 보이는 이름)은 브라우저가 보내는 글자라서 남의 이름을 흉내 낼 수 있어요. RLS가 막는 것은 "남의 계정(user_id)으로 저장"이에요.
- 랭킹 뷰는 계정·이름 짝마다 최고 점수를 보여 줘서, 이름을 바꿔 보내면 같은 사람이 여러 줄로 보일 수 있어요. 수업용 예시라 단순하게 두었고, 발표 때 한계로 설명해요.
- 참고: "RLS를 켜고 정책이 없으면 아무도 못 읽는다"는 공개 키·로그인 사용자 기준이에요. 비밀 키(Secret key)와 SQL Editor(관리자)는 RLS를 건너뛰어요 — 그래서 비밀 키는 어디에도 붙여 넣지 않아요.

## 로컬에서 실행

1. (강사) Supabase SQL Editor에서 `supabase/capstone.sql`을 실행한다(강사 프로젝트 ② `vibe-capstone`). 팀 프로젝트는 이 파일 대신 AI에게 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"라고 말해 받은 SQL을 붙여 넣어 실행한다.
2. **자물쇠 점검(대시보드 경고 확인):** 대시보드 **Advisors → Security Advisor**에 RLS 꺼짐 경고(Table publicly accessible)가 없는지 본다. Table Editor에서 테이블에 자물쇠가 열렸다는 표시(예: Unrestricted)가 없는지도 본다(랭킹 뷰 `quiz_leaderboard`는 테이블이 아니다).

3. `app/config.js`에 Project URL과 **공개 키**를 넣는다. 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다. 값을 넣기 전에는 화면 맨 위에 안내 띠가 보이고, 퀴즈는 풀 수 있지만 랭킹·저장은 되지 않는다.
4. VS Code에서 `app/index.html`을 Live Server로 연다(`http://127.0.0.1:5500/...`). `file://`로 열면 로그인할 수 없다.

## 배포(GitHub Pages)

1. GitHub에 팀 저장소를 만들고 `app/` 안의 네 파일을 저장소 맨 위에 올린다(`index.html`이 맨 위에 있어야 한다).
2. 저장소 **Settings → Pages → Branch: `main` / `(root)` → Save**. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/`가 열린다.
3. Supabase **Authentication → URL Configuration → Redirect URLs**에 배포 주소(`https://<아이디>.github.io/<저장소>/`)를 추가한다. 빠뜨리면 로그인 뒤 엉뚱한 주소로 돌아간다.
4. 휴대폰으로 배포 URL을 열어 로그인 → 퀴즈 끝 → 랭킹에 내 이름까지 해 본다.

## 발표 체크리스트 대조

[발표 체크리스트](../ops/presentation.md)의 항목을 이 예시에서 어떻게 확인하는지다.

| 체크리스트 항목 | 이 예시에서 확인하는 방법 |
|---|---|
| **필수** 배포 URL이 휴대폰에서 열린다 | 위 배포 4단계 |
| **필수** 로그인 → 이름 표시 → 로그아웃 | 머리말에 "이름님"과 [로그아웃] (PRD FR-001) |
| **필수 · 모든 테이블 자물쇠 잠금** | 대시보드 Security Advisor에 RLS 꺼짐 경고가 없다 (PRD NFR-001) |
| **필수** PRD 수용 기준 2~3개를 시연에 넣음 | FR-003(비로그인은 저장 안 함·로그인은 한 번 저장), FR-004(랭킹 반영), FR-002(정답·해설) |
| 비밀 키 없음 | `app/config.js`에 공개 키만 (PRD NFR-002) |
| 콘솔 빨간 오류 없음 | 개발자 도구 Console (PRD NFR-004) |
| 다른 계정으로 내 기록을 고치거나 지울 수 없다 | 접근 규칙에 "고치기·지우기는 아무도 못 함"이라 누가 요청해도 아무 기록도 바뀌지 않는다 |
| 발표 시간 5분 | 시연은 위 "발표 시연 예" 순서로 2분 + 한계 설명 30초 |

## 막혔을 때

| 증상 | 원인과 해결 |
|---|---|
| 맨 위에 "config.js에 Supabase 주소와 공개 키를 넣어 주세요" | `app/config.js`가 자리표시 값 그대로다. Project URL과 공개 키를 넣는다 |
| "랭킹을 불러오지 못했어요" | `capstone.sql`의 퀴즈 구획을 실행하지 않았거나 다른 프로젝트에 실행했다. Database → Views에 `quiz_leaderboard`가 있는지 본다 |
| 로그인하고 풀었는데 "기록 저장에 실패했어요" | 로그인이 풀렸거나 "로그인한 본인만 쓰기" 규칙이 빠졌다. 또는 문제를 11개 이상으로 늘려 점수가 0~10점 범위를 넘었다 → AI에게 "점수 범위를 문제 수에 맞게 바꿔 줘"라고 말한다 |
| 저장은 됐는데 랭킹에 안 보인다 | 퀴즈 이름을 바꿨다면 랭킹은 그 이름의 기록만 보여 준다. Table Editor에서 저장된 퀴즈 이름(`quiz_id` 칸)이 같은지 본다 |
| 로그인 뒤 localhost:3000 같은 엉뚱한 주소로 간다 | Redirect URLs에 지금 주소(로컬 또는 배포)를 추가한다 |
| Security Advisor에 RLS 꺼짐 경고가 있다 | 경고에 보이는 테이블 이름을 넣어 Claude Code에 "이 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"라고 요청하고, 받은 SQL을 SQL Editor에서 실행한 뒤 다시 확인한다 |

## 자동 검사(강사용)

- unit: `node --test tests/unit/quiz-ranking.test.mjs` — 문제 형식·채점·한 번만 저장·playerName·저장 본문·capstone.sql 퀴즈 구획 정책(점수 상한 = 문제 수)
- e2e: `node tests/e2e/run-e2e.mjs local quiz-ranking` — 가짜 Supabase(quiz_scores·quiz_leaderboard)로 비로그인 저장 0건·로그인 저장 정확히 1회·랭킹 갱신·실패 문구·390px
