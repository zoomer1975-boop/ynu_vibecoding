# phase-08-task-05 handoff: 커리큘럼·슬라이드 반영 (2026-12-02)

## 변경 파일

| 파일 | 내용 |
|---|---|
| `curriculum/curriculum.yaml` | 2일차 `days[1].title`: "코드 읽기, 게임 만들기, 배포" → **"웹의 재료, 게임 만들기, 배포"**. 차시 이름·시간·목표·links는 그대로 둠(장 수가 바뀌지 않아 `links.slides`도 그대로) |
| `curriculum/curriculum.md` | `node curriculum/gen-curriculum.mjs`로 다시 생성. 2일차 절 제목 한 줄만 바뀜 |
| `docs-site/day2/{html-css-js,mole,git-github,deploy,wrap-up}.md` | "**2일차 · …** · 배정 시간" 머리 줄만 고침. 본문은 그대로 |
| `docs-site/index.md` | 홈 시간표 제목 `### 2일차 · … (6시간)` 한 줄. **지시 범위 밖이지만** consistency 검사("가이드 홈의 5일 전체 시간표")가 일차 제목을 글자 그대로 비교해서, 고치지 않으면 unit이 실패함 |
| `slides/content/day1~5.yaml` | 아래 "덱별 변경" |
| `slides/out/day1~5.pptx` | 다시 빌드 |
| `harness_setup/evidence/phase-08-task-05/` | 이 문서, `render/`(바뀐 장 PNG 70장) |

`slides/assets/`, 공유 파일(package.json, eslint.config.js, tests/*, plan_setup/*)은 고치지 않았다. git 커밋·e2e는 하지 않았다.

## 덱별 장 수와 바뀐 장

**장 수는 다섯 덱 모두 그대로다.** day1 44, day2 39, day3 52, day4 60, day5 33. 그래서 curriculum의 `links.slides` 범위와 가이드 연결도 바뀌지 않았다. "바뀐 장"은 화면에 보이는 내용(제목·글·프롬프트·레이아웃)이 HEAD와 다른 장이다. 노트만 바뀐 장은 따로 적었다.

### day1 (44장)
| 장 | 변경 |
|---|---|
| 23 | code(HTML·CSS·JS 3종 예시) → bullets "버튼 하나도 세 파일이 나눠요". 세 파일 × 집 비유 × 말로 쓴 예, "세 파일은 꼭 같은 폴더에" |
| 28 | 로또 STEP 2 프롬프트에서 함수 이름 줄 삭제. "작은 수부터 큰 수 순서로 보여 줘."로 끝남(가이드와 같음) |
| 36 | To-Do STEP 2 프롬프트: 함수 이름 줄 → "앞뒤에 붙은 공백은 떼고 추가해 줘." |
| 40 | 막혔을 때 — To-Do: 함수·CSS 이름 대신 화면 증상 문장(가이드 원문은 노트) |
| 노트만 | 21(웹 기초 차시: "코드는 읽지 않는다"), 32(Console 오류는 복사해 AI에게) |

### day2 (39장)
| 장 | 변경 |
|---|---|
| 1 | 표지 "바꾸고, 만들고, 올리기", 부제 "2일차 · 웹의 재료, 게임 만들기, 배포" |
| 2~13 (d2-s1) | 가이드 새 구성으로 다시 씀. 3 세 가지 재료(뼈대·옷·동작) / 4 로또 완성 캡처로 짝짓기(image) / 5 F12 Elements로 글자 바꾸기→새로고침 / 6 실습 방법과 "HTML·CSS·JS 중 무엇?" 질문 / 7~10 실습 1~4(practice, 프롬프트는 가이드와 글자까지 같음) / 11 정답 정리 / 12 되돌리기(warning) / 13 Console 빨간 글씨는 복사해 AI에게. 코드 장 6개(4·6·7·8·9·10) 없앰. 각 실습 노트에 기대 결과·정답·시간 배분 |
| 18 | 두더지 STEP 2 프롬프트 끝 줄: ready/playing/ended → "시작 전 → 게임 중 → 끝 세 단계…"(가이드와 같음) |
| 19 | STEP 3 프롬프트: 함수 이름 → "바로 전에 나온 구멍은 빼고 나머지 구멍 중에서 고르게 해 줘." |
| 22 | code(hitMole) → bullets "게임의 세 단계"(단계 × 화면 × 구멍을 누르면). 시계 비유는 노트 |
| 24 | 막혔을 때 — 두더지: clearInterval/ended → "전에 돌던 시계를 멈춰 줘" 등 |
| 38 | 오늘 만든 것: "AI에게 글자·색·동작을 바꿔 달라고 해 봤어요" |
| 노트만 | 2(section) |
| 남긴 code 장 | 28 Git 명령(터미널 명령) |

### day3 (52장) — 조정자 결정대로 위험 시연 장도 예외 없음
| 장 | 변경 |
|---|---|
| 3 | 경고 장 글머리: "테이블은 AI가 만들어도, 자물쇠는 사람이 챙겨요", "이 차시 끝에 보안 3가지로 정리" |
| 4·8 | 열 이름·SQL 한 줄 → 말("할 일 내용, 완료 여부", 열쇠(정책) 개념 한 줄) |
| 7 | "비밀 키는 어디에도 금지" |
| 9 | 시연 순서(마지막 단계: 대시보드 경고로 확인) |
| 10~14 | **code(SQL·Console) → bullets "보게 될 것 / 뜻"**(가이드 5절 표와 같은 내용). 시연 SQL·Console 코드는 장마다 발표자 노트로 옮기고, 정본 대본 `instructor/danger-demo.md` ①~⑤를 가리킴 |
| 15·16 | AI 위험 / "AI에게 이렇게 부탁해요"(좋은 예 = 표준 구절 ②, 받은 SQL은 읽지 않고 Run) |
| 17 | code(check.sql) → bullets "대시보드 경고로 확인해요"(Security Advisor·Table Editor Unrestricted) |
| 18 | **warning "사람이 챙길 보안 3가지"**(보안 파트 마무리, 표준 문구 ①②③) |
| 21~24 | 21 준비 1 Supabase 프로젝트 만들기(새 장, 가이드 준비 1) / 22 주소 표 code → bullets / 23·24 체크리스트 ①② (순서만 한 칸씩 밀림) |
| 25·26 | STEP 1·2 프롬프트 요지를 가이드 원문 말투로(redirectTo·location.origin 삭제). **code "AI가 만든 로그인 코드" 장은 삭제**하고 그 설명은 STEP 2 노트로 |
| 30 | 랭킹 동작 글머리(scores·leaderboard 이름 → 말) |
| 31 | code(scores 정책 SQL) → practice "STEP 0 — 점수 테이블 부탁하기"(가이드 STEP 0), 체크포인트 칸에 예비안 schema.sql |
| 32~35 | STEP 1~4 프롬프트에서 함수 이름(playerName, justEnded, textContent, redirectTo …) 삭제, 가이드 원문 말투로 |
| 36 | 점수 조작: 막는 것/못 막는 것 |
| 37 | code(Console 점검) → bullets "강사 시연 — 막는 것과 못 막는 것". 코드는 노트, 대본 "게임 랭킹 점수 조작 시연" 절 |
| 38 | **warning "랭킹 마무리 — 보안 3가지"**(표준 문구) |
| 41~43 | To-Do DB STEP 0·3·4 프롬프트를 가이드 원문(0·3은 전체, 4는 요지)으로 |
| 46 | 막혔을 때 — 오류 풀이 대신 "그대로 AI에게", 열쇠 없음, Security Advisor 경고 |
| 47 | **warning "DB 실습 마무리 — 보안 3가지"**(표준 문구) |
| 50 | 오늘 한 확인: "대시보드 경고로 모든 테이블이 잠겼는지" |
| 노트만 | 1, 2, 5, 19, 20, 29, 39, 40, 45, 52 |

### day4 (60장)
| 장 | 변경 |
|---|---|
| 10 | 디자인 적용 프롬프트: id·:root 토큰·script.js 지시 → "기능과 화면 문구는 그대로, 학교 색은 바꾸지 마, 쉬운 말로 목록"(가이드 STEP 4 요지) |
| 11·13 | 캡션 "기능은 그대로예요", 제목 "그림 대신 간단한 도형" |
| 24 | code의 diff 세 줄 삭제 → "AI에게: 무엇을 바꿨는지 쉬운 말로 알려 줘 → '이미 나온 숫자면 버리고 다시 뽑게 했어요'" + `npm run gates` 출력 |
| 56 | PRD 프롬프트: 가이드 /capstone/prd 원문과 같게(rowsecurity → Security Advisor, 비밀 키 요구) |
| 58 | code(PRD 예의 pg_tables SQL) → bullets "NFR-001 (P0)": 보안 3가지 순서의 수용 기준 |
| 59 | PRD 검토 경고: "누가 읽고·쓰고·지우는지", "보안 3가지를 옮겨요" |
| 노트만 | 6, 7, 12 |

### day5 (33장)
| 장 | 변경 |
|---|---|
| 12 | TRD 프롬프트: "create table 바로 다음 줄에 RLS" → "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘. 비밀 키(Secret key)는 쓰지 않는다."(가이드와 같음) |
| 16 | ③ "테이블 부탁(RLS 켜고 본인 것만) + 경고 확인" |
| 20 | 점검 2 "자물쇠 경고 없음" |
| 23 | warning "테이블을 만들면 바로 자물쇠": 보안 3가지 표준 문구, 점검 2 = Security Advisor 화면 |
| 29 | 발표 체크리스트 ③ "보안 3가지를 순서대로 확인" |
| 30 | code(자물쇠 점검 SQL) → **warning "발표 전 보안 3가지"**(표준 문구) |
| 31 | 함께 보면 좋은 항목: 가이드와 같게(콘솔 오류, 발표 시간, 다른 계정) |
| 노트만 | 9 |

## 검사 출력 발췌

```
> .venv\Scripts\python.exe slides/build_slides.py day1 … day5
[build] day1: 44장 → slides/out/day1.pptx
[build] day2: 39장 → slides/out/day2.pptx
[build] day3: 52장 → slides/out/day3.pptx
[build] day4: 60장 → slides/out/day4.pptx
[build] day5: 33장 → slides/out/day5.pptx

> npm run unit:slides
[slides] PASS — 파일 5개: day1.pptx, day2.pptx, day3.pptx, day4.pptx, day5.pptx

> npm run unit:slides:test
Ran 17 tests in 1.307s
OK

> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> npm run unit
ℹ tests 227
ℹ pass 227
ℹ fail 0
(consistency·curriculum·docs-site·beginner 모두 포함)

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
✓ building client + server bundles...
✓ rendering pages...
build complete in 5.14s.
```

추가 확인: 다섯 덱 yaml에서 노트를 뺀 화면 글자 전체를 `FORBIDDEN_NAMES` + `pg_tables`·`rowsecurity`·`check.sql`·`create table`·`enable row level security`·`create policy`로 찾았다. 0건이다.

## 렌더 캡처

- 경로: `harness_setup/evidence/phase-08-task-05/render/day<N>-<장>.png`(1280px, 70장). 화면이 바뀐 장만 찍었다.
- 방법: 바뀐 장만 남긴 임시 덱을 저장소 밖(`C:\tmp\t5\sub\`)에 만들어 `slides/render.ps1`로 렌더했다. 파일 이름은 원래 덱의 장 번호로 바꿨다. `slides/out/render/`는 건드리지 않았다.
- 눈으로 본 장: day1-23, day2-07·11·12·22, day3-10·17·18·21·22·31·37·41, day4-24·58, day5-16·20·30. 넘침이나 겹침은 없다. 보안 3가지 경고 장(day3-18·38·47, day5-23·30)은 ②·③이 두 줄로 접혀도 노란 상자 안에 들어간다.

## 기준별 자체 점검

| 수용 기준 | 결과 |
|---|---|
| 1. curriculum.yaml 2일차 1차시 이름·목표와 3일차 1차시 목표가 PRD 추가 1대로, curriculum.md 재생성, 일차별 6시간 | **부분(조정자 판단 필요)**. 목표 두 곳은 조정자가 이미 갱신했다. curriculum.md는 다시 생성했고, 일차별 6시간도 그대로다(consistency 통과). **차시 이름 `HTML/CSS/JS 설명`은 바꾸지 않았다.** 이번 지시가 "차시 이름 바꾸지 말 것"이었기 때문이다. 하지만 수용 기준과 PRD 추가 1의 "커리큘럼(FR-001)" 줄은 2일차 1차시 이름도 바꾼다고 적고 있다. 바꾸려면 yaml·가이드 제목/사이드바/홈·덱 section 장이 함께 바뀌며, 덱은 다시 빌드만 하면 된다(section 장 제목은 curriculum에서 읽는다). 대신 일차 제목의 "코드 읽기"를 "웹의 재료"로 바꿨다 |
| 2. code 장에는 프롬프트와 터미널 명령만. day2 코드 설명 장·day3 SQL·정책 장은 개념·결과 장으로. 모든 장에 노트 | 충족. code→다른 레이아웃: day1 23, day2 4·6·7·8·9·10·22, day3 10~14·17·22·26(삭제)·31·37, day4 58, day5 30. 남은 code 장의 금지 이름·코드 모양 검사는 0건이다(unit:slides PASS). 노트 빈 장도 0이다(빌드 검사와 check_slides) |
| 3. day3 RLS 경고 장 2장 이상(보안 파트 1 + DB 실습 마무리 1), 보안 3가지 문구 | 충족. day3 18(보안 파트), 38(랭킹 마무리), 47(DB 실습 마무리) 세 장에 표준 문구 ①②③이 같은 순서로 있다. 3장 "오늘 가장 중요한 한 가지"도 경고 장으로 남아 있다. day5 23·30도 같은 문구다 |
| 4. 5덱 재빌드, unit:slides·unit:slides:test 통과, 바뀐 장 렌더 캡처 | 충족(위 출력, `render/` 70장) |
| 5. 가이드 차시 표의 슬라이드 장 범위가 새 덱과 일치(consistency) | 충족. 장 수와 section 위치가 그대로라 범위는 바뀌지 않았다. consistency 6건 통과 |

## 판단·남은 점 (조정자 확인용)

1. **2일차 1차시 이름**: 위 기준 1 참고. 지시와 수용 기준이 서로 다르다.
2. **`docs-site/index.md` 한 줄 수정**: 지시 범위 밖이다. 하지만 일차 제목을 바꾸면 consistency 검사 때문에 꼭 함께 바꿔야 한다.
3. **code 레이아웃으로 남긴 장 중 "프롬프트·터미널 명령"이 아닌 것**: day4 9(Claude Design 메뉴 경로 + `/design`), 22·32(터미널 출력), 37(스킬 폴더 구조 그림), 38(SKILL.md: 자연어 지시서, 가이드 skills 페이지도 그대로 보여 줌), day5 16·20·28(계획·시간표·발표 양식 한글 목록). 모두 프로그램 코드가 아니고 검사도 통과한다. 다만 수용 기준 3을 글자 그대로 읽으면 다른 레이아웃으로 바꿀 여지가 있다. 바꾸면 bullets 3개 제한 때문에 장이 늘어나 장 범위도 바뀐다. 그래서 이번에는 두었다.
4. **강사 노트에는 코드가 있다**: day3 10~14·37의 노트에 시연 SQL·Console 줄을 적었다(조정자 결정: "노트와 대본으로 옮긴다"). check_slides는 노트를 검사하지 않는다.
5. **범위 밖 잔여**: `docs-site/capstone/plan.md` 48줄 표에 "점검 SQL 결과 전부 `true`"가 남아 있다(beginner 검사에는 안 걸림). day5 16장은 "경고 확인"으로 바꿨으니 가이드도 맞추는 편이 좋다. `slides/content/sample.yaml` 43줄 노트에 "2일차 코드 읽기"가 남아 있다(day 덱이 아니라 범위 밖).

## 조정자 결정 반영 (2026-12-02)

### 결정 내용
1. 2일차 1차시 이름은 수용 기준대로 **`웹의 세 가지 재료(HTML·CSS·JS)`** 로 바꾼다. 경로 `/day2/html-css-js`와 파일 이름, 시간 2시간은 그대로다.
2. `docs-site/index.md` 수정을 받아들인다.
3. code 레이아웃으로 남긴 비코드 장은 **유지한다**. 대상은 day4 9(메뉴 경로), 22·32(터미널 출력), 37(폴더 구조), 38(SKILL.md), day5 16·20·28(한글 계획표·양식)이다. 근거는 가이드가 markdown 지시서를 예외로 둔 것과 같다. 프로그램 코드가 아니고 수강생에게 코드를 읽게 하지 않는다.
4. 범위 확장 2건: capstone/plan.md 48줄, sample.yaml 노트.

### 변경 파일 (추가)
| 파일 | 변경 |
|---|---|
| `curriculum/curriculum.yaml` | d2-s1 `title` → `웹의 세 가지 재료(HTML·CSS·JS)` |
| `curriculum/curriculum.md` | 다시 생성 |
| `docs-site/day2/html-css-js.md` | 머리말 `title`과 `#` 제목 |
| `docs-site/index.md` | 2일차 시간표 행의 링크 글자 |
| `docs-site/day1/web-basics.md` 14줄 | 2일차 차시 링크 글자 |
| `docs-site/day2/wrap-up.md` 17줄 | 링크 글자. 같은 행의 설명 "코드에서 내용·모양·동작을 찾아 고쳐 봤다"는 새 방향과 맞지 않아 "로또·To-Do의 글자·색·동작을 AI에게 바꿔 달라고 해 봤다"로 함께 바꿈 |
| `slides/content/day2.yaml` | 구역 주석만 바꿈. section 장의 제목·꼬리말은 curriculum에서 읽음 → `slides/out/day2.pptx` 재빌드(39장, 장 수 그대로) |
| `docs-site/capstone/plan.md` 48줄 | "점검 SQL 결과 전부 `true`" → AI에게 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 말하고, 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인 |
| `slides/content/sample.yaml` 43줄 노트 | "2일차 코드 읽기에서 다시 다룬다" → 화면으로 확인하고 AI에게 말로 고쳐 달라고 한다는 문장. 노트가 바뀌어 `slides/out/sample.pptx`도 재빌드(7장) |

옛 이름 grep 결과(plan_setup·docs/PRD.md·evidence 제외):
- `instructor/`, `docs/UNVERIFIED.md`에는 없다.
- `docs/IDEA.md` 21줄 "만든 코드로 HTML/CSS/JS 설명 → …"이 남아 있다. PRD 앞 단계의 아이디어 기록이라 PRD와 같이 기록으로 보고 두었다. 고쳐야 한다면 알려 달라.
- `tests/unit/curriculum.test.mjs` 24줄이 남아 있다(아래).

### 검사 재실행
```
> npm run lint
[lint] PASS

> npm run unit
ℹ tests 227
ℹ pass 225
ℹ fail 2
✖ 차시 순서·시간이 PRD §2 표와 일치        (tests/unit/curriculum.test.mjs:85)
    + '웹의 세 가지 재료(HTML·CSS·JS)'  - 'HTML/CSS/JS 설명'
✖ curriculum.md에 모든 차시가 PRD 순서·시간으로 나온다   (같은 파일 :100)
    2일차 | 1. HTML/CSS/JS 설명 | 2시간 |

> npm run unit:slides
[slides] PASS — 파일 5개: day1.pptx, day2.pptx, day3.pptx, day4.pptx, day5.pptx

> npm run unit:slides:test
Ran 17 tests ... OK

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
build complete in 2.61s.
```
consistency·docs-site·beginner를 포함한 나머지 225건은 통과한다.

### 공유 파일 변경안 (조정자 적용 필요)
실패 2건은 같은 원인이다. `tests/unit/curriculum.test.mjs`의 `PRD_TABLE`이 PRD §2 표의 옛 차시 이름을 기대값으로 고정하고 있다. tests/는 수정 금지라 고치지 않았다. 아래 한 줄을 바꾸면 2건 모두 통과한다(PRD 추가 1 "커리큘럼(FR-001)" 대체 조항 근거).

```diff
   2: [
-    ["HTML/CSS/JS 설명", 2],
+    ["웹의 세 가지 재료(HTML·CSS·JS)", 2], // PRD 추가 1: 2일차 1차시 이름 대체
```
파일 위쪽 주석 "docs/PRD.md §2 표(사용자 확정)를 그대로 옮긴 기대값"에 "(추가 1 대체 반영)"을 붙여도 좋다.

### 렌더 캡처 (추가)
- `render/day2-02-section.png`: day2 2장 section. 제목 "웹의 세 가지 재료(HTML·CSS·JS)"가 한 줄에 들어가고, 꼬리말은 "DAY 2 · 웹의 세 가지 재료"(괄호 앞까지), 시간은 2시간이다. 넘침은 없다.

커밋·e2e는 하지 않았다.
