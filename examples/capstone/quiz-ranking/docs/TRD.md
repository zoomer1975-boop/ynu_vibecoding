# TRD: 바이브코딩 상식 퀴즈 + 랭킹

> `trd-generator` 스킬로 만든 예시 문서다. 근거: [PRD](PRD.md). 목표 작성 시간: TRD + Plan 합쳐 1시간 30분.

## TD-001 화면: 빌드 없는 HTML·CSS·JS 한 페이지 (확정)

- 선택: `index.html`·`style.css`·`script.js`·`config.js` 네 파일. 프레임워크·`npm run build` 없음. 화면 3개는 `hidden`으로 하나만 보이게 바꾼다.
- 근거: 종합 제작 규칙(3일차까지 배운 기술), PRD 2절.
- 대안: 문제마다 HTML 파일을 따로 만들기 → 화면 수 제한을 넘고 점수를 넘기기 어려워 제외.
- 확인: Live Server로 열어 콘솔 오류 0개.

## TD-002 문제: 코드 안의 배열 `QUESTIONS` (확정)

- 선택: `script.js` 맨 위에 문제 10개를 `{ question, choices: [4개], answer: 정답 번호(0부터), explain }`로 적는다. 퀴즈 이름은 `QUIZ_ID = "vibe-basics"`.
- 근거: 문제는 모두에게 같고 바뀔 일이 적다. 테이블로 만들면 테이블·정책·관리 화면이 늘어난다. **팀 결정(예시)**
- 한계: 정답이 브라우저 코드에 보인다(개발자 도구로 볼 수 있음). 복습용 퀴즈라 받아들인다.
- 확인: 문제마다 보기 4개, 정답 번호 0~3, 정답 위치가 한쪽에 몰리지 않는다.

## TD-003 저장: Supabase 테이블 1개 `quiz_scores` + 랭킹 뷰 (확정)

- 선택: Supabase(공개 키 + supabase-js UMD CDN). 테이블은 `quiz_scores` 하나.

  | 열 | 형식 | 규칙 |
  |---|---|---|
  | `id` | bigint | 자동 번호 |
  | `user_id` | uuid | 기본값 `auth.uid()`(화면에서 보내지 않음) |
  | `quiz_id` | text | 1~40자. 지금은 `vibe-basics` 하나 |
  | `player_name` | text | 1~40자. Google 이름 → 이메일 앞부분 → "플레이어" |
  | `score` | integer | **0~10**(문제 수) |
  | `created_at` | timestamptz | 기본 `now()` |

- 랭킹은 뷰 `quiz_leaderboard`(퀴즈별·사용자별 최고 점수)로 만든다. 뷰는 테이블이 아니라 저장해 둔 조회문이라 테이블 수에 들지 않는다. `security_invoker = true`로 만들어 `quiz_scores`의 자물쇠가 그대로 적용된다.
- 화면은 `quiz_leaderboard`에서 `quiz_id = vibe-basics`, `best_score` 높은 순, 10개만 가져온다.
- 근거: FR-003·004, 테이블 2개 이하 규칙. 3일차 `scores`·`leaderboard`와 같은 모양 + `quiz_id`.
- 확인: SQL을 실행한 뒤 Table Editor에 `quiz_scores`(열 6개)가, Database → Views에 `quiz_leaderboard`가 보인다.

## TD-004 보안: 자물쇠(RLS) + 정책 2개 (확정)

- 선택: `create table` 바로 다음 줄에 `alter table … enable row level security`.

  | 동작 | 누가 | 정책 |
  |---|---|---|
  | 읽기 | 누구나(비로그인 포함, 랭킹용) | `for select to anon, authenticated using (true)` |
  | 추가 | 로그인한 본인 이름으로만 | `for insert to authenticated with check (auth.uid() = user_id)` |
  | 수정·삭제 | 아무도(본인도) | 정책 없음 |

- 근거: NFR-001. 점수 기록은 한 번 쓰면 그대로 남아야 한다.
- 한계: 점수는 브라우저가 계산해 보내므로 본인이 `score: 10`을 직접 보내는 것은 RLS로 막지 못한다. `check (score between 0 and 10)`이 범위만 지킨다. 제대로 막으려면 답안을 DB 함수로 채점해야 하는데 3일차 범위 밖이다.
- 확인: PRD NFR-001의 자물쇠 점검 SQL 결과가 전부 true. 로그아웃 상태에서 퀴즈를 끝내도 저장 요청이 없다.

## TD-005 한 번만 저장 (확정)

- 선택: 상태를 `ready → playing → ended`로 두고, `ended`로 **바뀌는 순간**(`justEnded(이전, 지금)`)에만 저장한다. 3일차 두더지 랭킹과 같은 방식.
- 근거: FR-003. [결과 보기]를 두 번 눌러도 이미 `ended`라 상태가 바뀌지 않으므로 두 번째 저장이 없다.
- 확인: 로그인 상태로 끝까지 풀고 개발자 도구 Network에서 `quiz_scores` POST가 1개인지 본다.

## TD-006 로그인: Supabase Auth + Google (확정)

- 선택: `signInWithOAuth({ provider: "google", options: { redirectTo: 지금 주소 } })`. 3일차 랭킹과 같은 코드.
- 확인: 로컬(127.0.0.1:5500)과 배포 URL 양쪽에서 로그인 → 이름 표시 → 로그아웃.

## TD-007 배포: GitHub Pages (확정)

- 선택: 팀 저장소 → Settings → Pages → `main` 브랜치. Supabase Authentication → URL Configuration의 Redirect URLs에 배포 주소 추가.
- 확인: 휴대폰에서 배포 URL로 로그인·퀴즈 풀기·랭킹 확인.

## TD-008 검증 수단 (확정)

- 손 검증: 발표 체크리스트(로그인, 자물쇠 점검 SQL, 비로그인 저장 안 됨, 저장 1회, 390px, 콘솔 오류).
- 자동 검증은 하지 않는다(하네스·Loop는 사용량 한도 때문에 팀 실습에서 실행하지 않음). **팀 결정(예시)**
