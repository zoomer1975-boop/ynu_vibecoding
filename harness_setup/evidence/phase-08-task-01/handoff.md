# phase-08-task-01 handoff — NFR-009·010 자동 검사 (2026-12-02)

검사만 추가했다. 가이드·슬라이드 콘텐츠는 고치지 않았다. 새 검사는 현재 저장소에서 **실패하는 것이 정상**이다(음성 확인).

## 변경 파일

| 파일 | 내용 |
|---|---|
| `tests/unit/beginner.test.mjs` (신규) | NFR-009 코드 블록·`<<<`, NFR-009 금지 이름, NFR-010 보안 3가지. 설정 상수와 표준 문구는 파일 상단 한곳. 검사기 자체 확인 4건(통과) + 페이지별 검사 |
| `tests/slides/check_slides.py` | `code-*` 도형에 `FORBIDDEN_NAMES`(가이드와 같은 목록) + `CODE_SHAPES`(SQL·JS·HTML·CSS 코드 모양) 규칙. `code_text_problems()` |
| `tests/slides/test_check_slides.py` | 새 규칙 양성 3건·음성 1건(4개 코드 묶음). `ok_deck()`의 code 장 내용을 `const a = 1;` → 터미널 명령+프롬프트로 바꿈(새 규칙에서도 "통과 덱"이어야 하므로) |
| `harness_setup/quality_gates/unit.md` | 새 검사 설명 한 줄 |
| `harness_setup/evidence/phase-08-task-01/handoff.md` | 이 문서 |

공유 파일(package.json 등)은 바꾸지 않았다. `npm run unit`의 glob(`tests/unit/**/*.test.mjs`)이 새 파일을 자동으로 포함한다.

## 검사 실행 결과

### lint
```
> npm run lint -- tests
[lint] 대상 수: {"eslint":33,"html":0,"tokens":0,"sql":0,"skills":0,"secretScan":35}
[lint] NO_PRODUCT_TARGETS — 검사할 제품 파일(예제·SQL·스킬)이 없습니다. 통과가 아닙니다.   (exit 3)
> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":313} (시연 전용 SQL 예외 1)
[lint] PASS   (exit 0)
> npx eslint tests/unit/beginner.test.mjs   (exit 0, 출력 없음)
```
`-- tests` 범위만 주면 하네스 설계상 제품 파일이 없어 exit 3(NO_PRODUCT_TARGETS)이 난다. eslint 오류는 없고, 저장소 전체 lint는 PASS다.

### unit (beginner 단독)
```
> node --test tests/unit/beginner.test.mjs
ℹ tests 66   ℹ pass 35   ℹ fail 31
```
- 통과: 검사기 자체 확인 4건 + 위반 없는 페이지 검사 31건
- 실패 31건(아래 "뒤 태스크 대상" 표와 같다)

### unit (전체)
```
> npm run unit
ℹ tests 227   ℹ pass 196   ℹ fail 31
```
227 = 기존 161 + beginner 66. 실패 31건은 모두 `beginner.test.mjs`(이름이 `NFR-009`·`NFR-010`으로 시작)이고, 기존 161건은 전부 통과했다.

### slides
```
> .venv\Scripts\python.exe -m unittest discover -s tests/slides
Ran 17 tests ... OK
> npm run unit:slides
[slides] FAIL — 파일 5개: day1.pptx, day2.pptx, day3.pptx, day4.pptx, day5.pptx   (exit 1)
```
문제 103줄은 모두 새 규칙(금지 이름·코드 모양)이고, 글자 크기·노트·차시 순서 등 기존 규칙 위반은 0건이다. 프롬프트·터미널 명령 장(day1 9·11·17, day2 28, day3 21, day4 9·22·30·32·34·37·38, day5 16·20·28)은 걸리지 않았다.

## 판단 근거

### 허용 펜스 언어 (`ALLOWED_FENCE_LANGS`)
- `text` 프롬프트, `bash`·`sh`·`powershell`·`ps1`·`cmd` 터미널 명령 — 지시대로.
- `markdown` 허용 — `skills/index.md` 60줄(SKILL.md 작성법), `plugin/index.md` 175줄(CLAUDE.md에 넣을 한 줄). 둘 다 사람이 읽는 자연어 지시문이고 프로그램 코드가 아니다. 08-03 태스크 메모("스킬 파일은 마크다운 지시서라 코드가 아니다")와 맞췄다.
- `yaml` 허용 — `capstone/plan.md` 70줄 태스크 파일 모양. 값이 한국어 수용 기준 문장이고 수강생은 `status`만 바꾼다. 이 페이지는 어느 뒤 태스크 범위에도 없어 실패로 두면 남는다. 더 엄격히 하려면 상수에서 `yaml`을 빼고 plan.md를 표·글로 바꾸는 태스크를 추가한다.
- 언어 표기 없는 펜스는 실패(현재 0건). `js`·`sql`·`html` 등 나머지는 모두 실패.
- `<<<` 줄은 대상 파일 종류와 관계없이 실패(SKILL.md 포함). 강사용 details 안만 예외.

### 금지 이름 (`FORBIDDEN_NAMES`, 대소문자 구분 / `FORBIDDEN_SQL`, 대소문자 무시)
- 계획 초안 그대로: isPlaceholderConfig, isValidTodo, onAuthStateChange, signInWithOAuth, signOut, redirectTo, location.origin, auth.uid(), security_invoker, rowsecurity, pg_tables, user_metadata, getSession, insert(, .from(, create policy, enable row level security
- docs-site grep으로 보충: drawLotto, nextMolePosition, hitMole, isHit, tick(), game.status, addEventListener, getElementById, setInterval, clearInterval, textContent, isComposing, trim(), Math.random, new Set(, sort((, createClient, .eq(, .select(, .delete(, .update(, `create table`, `grant select|insert|…`, `with check (`, `using (`
- 넣지 않은 것: 파일 이름(config.js, index.html, script.js, schema.sql), 개념어(RLS, 공개 키), 테이블·열 이름(todos, scores, user_id, player_name, demo_unlocked), `service_role`(비밀 키를 가리키는 대시보드 이름 — 보안 설명에 필요).
- 범위: 강사용 details를 뺀 페이지 본문 전체(프롬프트 text 블록 포함). HTML 주석(`<!-- 캡처 … -->`, `<!--@include … -->`)은 렌더되지 않아 뺀다. 포함되는 `_partials/lock-check.md`는 자체 페이지로 따로 검사한다.

### NFR-010 표준 문구 (`SECURITY_STEPS`)
PRD 추가 1 사용자 결정 3의 문장을 표준으로 테스트 파일 상단 주석에 적었다. 뒤 태스크는 이 문장을 그대로 쓰면 된다.
1. 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다. — `/비밀 키[^\n]*붙여 넣지 않/`
2. AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다. — `/모든 테이블에 RLS를 켜고/`
3. 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다. — `/대시보드 경고/`

세 구절이 이 순서로 나와야 한다(②는 ① 뒤, ③은 ② 뒤). `pg_tables`·`rowsecurity`는 강사용 details 밖에 있으면 실패. 주의: "대시보드에 RLS 꺼짐 경고"처럼 쪼갠 표현은 ③으로 인정하지 않는다.

### 슬라이드 코드 모양 (`CODE_SHAPES`)
`create|alter|drop table|policy|view|function`, `select … from`, `insert into`, `grant select…`, `enable row level security`, `using(`·`with check(`, `function (`, `const|let|var 이름`, `=>`, `await `, HTML 태그(`<button …>`; `<프로젝트>` 같은 한글 자리표시는 제외), 줄 끝 `{ ; }`(CSS·JS). 강사용 예외는 두지 않았다(아래 08-05 메모).

## 뒤 태스크가 고쳐야 할 대상

### 08-02 (3일차·보안)
| 페이지 | 실패 사유 |
|---|---|
| `_partials/lock-check.md` | 7줄 `sql` 블록 / rowsecurity, pg_tables / 보안 ①② 없음, 수강생 단계 pg_tables·rowsecurity |
| `day3/supabase-security.md` | auth.uid(), rowsecurity, create policy, enable row level security, create table / 보안 ①② 없음, rowsecurity |
| `day3/google-oauth.md` | 60줄 `<<<` schema.sql, 102줄 `<<<` config.js / isPlaceholderConfig, onAuthStateChange, signInWithOAuth, redirectTo, location.origin, user_metadata |
| `day3/todo-db.md` | isValidTodo, auth.uid(), rowsecurity, create policy, enable row level security, create table, grant |
| `day3/mole-ranking.md` | 145·163줄 `js` 블록(Console 조작·점검 요청) / onAuthStateChange, signInWithOAuth, redirectTo, location.origin, auth.uid(), security_invoker, rowsecurity, user_metadata, insert(, .from(, clearInterval, textContent, createClient, .eq(, .select(, .delete(, .update(, create policy, enable row level security, create table, grant, with check(, using( |
| `capstone/build.md` | redirectTo, rowsecurity, enable row level security, create table / 보안 ①②③ 없음, rowsecurity |
| `capstone/presentation.md` | 보안 ① ③ 없음(43줄 "대시보드에 RLS 꺼짐 경고"는 ③ 표준 구절 아님) |

### 08-03 (1·2·4일차 등)
| 페이지 | 실패 사유 |
|---|---|
| `day1/web-basics.md` | 28줄 `<<<` index.html |
| `day1/lotto.md` | 64줄 `<<<` / drawLotto, addEventListener, new Set(, sort(( |
| `day1/todo.md` | 69줄 `<<<` / isValidTodo, getElementById, isComposing, trim() |
| `day2/html-css-js.md` | 26·40·51·65줄 `<<<` / isValidTodo, drawLotto, addEventListener, getElementById, isComposing, trim(), sort(( |
| `day2/mole.md` | 69줄 `<<<` / nextMolePosition, hitMole, isHit, tick(), game.status, addEventListener, setInterval, clearInterval |
| `day4/harness-concepts.md` | drawLotto (162줄 프롬프트) |
| `skills/index.md` | 100·106줄 `<<<` SKILL.md / rowsecurity, enable row level security (166·168줄 비교 표) |

`day4/ai-design.md`는 현재 통과한다.

### 어느 태스크 범위에도 없는 실패 — 조정자 배정 필요
| 페이지 | 실패 사유 | 제안 |
|---|---|---|
| `setup/index.md` | 161줄 `html` 블록(Live Server 첫 페이지 붙여 넣기) | 08-03에 추가(프롬프트로 "첫 페이지 만들어 줘" 대체 또는 강사용 details) |
| `prompting/index.md` | isValidTodo, drawLotto, addEventListener | 08-03에 추가 |
| `day3/verification.md` | rowsecurity(47줄 스펙 예) | 08-02에 추가 |
| `capstone/idea.md` | auth.uid() (99줄) | 08-02 또는 08-04 |
| `capstone/prd.md` | rowsecurity, pg_tables (34·49·68·120줄) | 08-02 또는 08-04 |
| `capstone/trd.md` | enable row level security, create table (72·124줄) | 08-02 또는 08-04 |

### 08-05 (슬라이드) — `npm run unit:slides` 걸린 장
| 덱·장 | 사유 |
|---|---|
| day1 23장 | HTML·CSS·JS 3종 예시 / drawLotto, addEventListener |
| day2 4·6·7장 | HTML 태그, CSS |
| day2 8·9·10·22장 | JS 코드 / drawLotto, addEventListener, getElementById, new Set(, sort((, isValidTodo, isComposing, trim(), hitMole, isHit, game.status |
| day3 10~14장 | 강사 위험 시연 SQL·Console 코드 / auth.uid(), .from( 등, rowsecurity, pg_tables |
| day3 17장 | check.sql / rowsecurity, pg_tables |
| day3 26장 | signInWithOAuth, redirectTo, location.origin |
| day3 31장 | 정책 SQL / auth.uid() |
| day3 37장 | Console 점검 코드 / createClient, .from( 등 |
| day4 24장 | diff 코드(`const n = …;`) |
| day4 58장 | PRD 예의 pg_tables SQL |
| day5 30장 | pg_tables SQL |

08-05 메모: day3 10~14장은 PRD상 유지되는 **강사 위험 시연**이지만, NFR-009 수용 기준 3("code 장에는 프롬프트와 터미널 명령만")에 예외가 없어 검사에 예외를 두지 않았다. 시연 코드는 발표자 노트나 강사 대본으로 옮기고 장은 결과(화면 캡처·말)로 바꾸는 방향을 제안한다. 예외가 필요하다고 판단하면 조정자 결정으로 도형 이름 규칙(예: `code-instructor-`)을 추가해야 한다.

## 공유 파일 변경안
없음.
