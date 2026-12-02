# phase-08-task-06 handoff — PRD 추가 1 일치 점검과 게이트 (2026-12-02)

git 커밋·push와 e2e는 하지 않았다(e2e는 조정자가 직렬로 실행). 공유 파일(package.json, eslint.config.js, tests/*, curriculum/curriculum.yaml, plan_setup/*)은 바꾸지 않았다. 앱 코드와 supabase/*.sql도 그대로다.

## 1. 일치 점검표

항목 4개를 산출물별로 대조했다. 기준은 PRD 추가 1이다.
- A. 보안 3가지 표현과 순서: ① 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다 ② AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다 ③ 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다
- B. 수강생이 Supabase에서 손으로 하는 범위: 가입, 프로젝트 생성, 주소·공개 키 복사, SQL 붙여 넣기 실행, 경고 확인
- C. 2일차 1차시 이름: "웹의 세 가지 재료(HTML·CSS·JS)"
- D. 대시보드 확인 수단: Security Advisor가 1차, Table Editor의 Unrestricted 표시가 보조

| 산출물 | A 보안 3가지 | B 수강생 범위 | C 2일차 이름 | D 확인 수단 |
|---|---|---|---|---|
| PRD 추가 1 | 기준 | 기준 | 기준 | 기준 |
| curriculum.yaml/md | 일치(d3-s1 목표에 3가지 요약) | 해당 없음 | 일치 | 해당 없음 |
| 가이드 day3(supabase-security·google-oauth·todo-db·mole-ranking·verification) | 일치(표준 문구, 순서 같음) | 일치(schema.sql은 막혔나요의 예비안으로만) | — | 일치(Advisor 먼저, Table Editor "예: Unrestricted"는 보조) |
| 가이드 _partials/lock-check, capstone(build·presentation·prd·trd·plan·idea) | 일치 | 일치(capstone.sql은 예비안) | — | 일치 |
| 가이드 day1·day2·index | — | — | 일치. 단, **day1/wrap-up.md의 "내일은 오늘 만든 코드를 읽으므로", "내일 이 코드를 읽습니다"를 수정함** | — |
| 슬라이드 day3·day5 yaml | 일치(day3 3곳, day5 2곳 표준 문구) | 일치 | — | 일치(notes에 "Unrestricted는 리허설 캡처 기준") |
| 슬라이드 day1 yaml | — | — | **수정함**: 마지막 "내일 미리 보기" 장의 메시지·글머리 "로또·To-Do 코드에서 HTML·CSS·JS 찾기"·노트 "내일 이 코드를 읽는다"를 "AI에게 바꿔 달라고 하기"로. 장 수 44 그대로 | — |
| 슬라이드 day2·day4 yaml | day4 일치 | — | day2 일치 | day4 일치 |
| instructor/checklist.md | 일치(§6 목록, §9 3일차) | 일치(§9 3일차 안내 항목) | 해당 없음 | **수정함**: §6 캡처 항목의 "테이블 배지" → Table Editor 표시 + Advisors → Security Advisor |
| instructor/danger-demo.md, student-notice.md | 일치 | 일치(check.sql은 강사만) | — | 일치 |
| examples/07-skill-sample(SKILL.md, README) | 일치(스킬은 AI 지시문이라 ②를 "모든 테이블에 RLS를 켜고 본인 것만 보이게 한다"로 씀) | 일치(점검 SQL 주지 않음) | — | 일치 |
| examples/07-skill-sample/experiment | 옛 버전 기록(README 머리에 명시) — 그대로 둠, UNVERIFIED #28 | | | |
| examples/capstone 문서(README·docs·ops) | 일치 | 일치(팀은 AI가 만든 SQL, capstone.sql은 강사) | — | 일치 |

### 함께 찾은 낡은 서술(대상 밖 살아 있는 문서)과 처리

| 위치 | 낡은 서술 | 처리 |
|---|---|---|
| `docs/ARCHITECTURE/overview.md` §6-1 표 | 공통 블록에 "`pg_tables.rowsecurity` 조회 SQL, 결과가 모두 true", 프롬프트 좋은 예가 정책 서술, 스킬이 "마지막에 rowsecurity 확인", "배지 문구" | 수정함(보안 3가지·Advisor 1차·점검 SQL 없음, UNVERIFIED #7·#23 참조) |
| `docs/TRD.md` TD-001 근거 | "2일차에 만든 코드를 읽으며 HTML/CSS/JS를 설명하려면" | PRD 추가 1의 NFR-002 대체 근거 문장으로 수정함 |
| `harness_setup/HARNESS.md` 41줄 | FR-014 검증 수단이 `pg_tables.rowsecurity`뿐 | "(강사만, check.sql)"과 수강생 수단 Security Advisor(사람 확인)를 덧붙임 |
| `examples/01-lotto/README.md` 107줄 | "2일차에 이 코드를 읽으며 설명할 때" | "강사 참고용. 2일차에는 수강생에게 코드를 읽히지 않는다"로 수정함 |
| `docs/UNVERIFIED.md` #1·#6·#7 | rowsecurity 확인 방식, 테이블 배지 | 수정함(아래 3절) |

고치지 않은 것(보고만)
- `examples/01-lotto/README.md`·`examples/03-mole/README.md`의 "코드 읽기 포인트" 소제목 3곳. 강사용 체크포인트 설명이라 두었다. 이름을 바꾸려면 "강사 참고: 코드 포인트" 정도를 제안한다.
- `docs/ARCHITECTURE/database.md` 11·66줄의 `pg_tables` 조회. 강사 프로젝트 점검(check.sql) 설명이라 맞는 서술이다.
- 강사 측 `check.sql` 사용(checklist §2·§6·§9, danger-demo, day3.yaml 190줄 노트)은 강사 전용이라 그대로다.
- 기록 문서(plan_setup, PRD 본문의 과거 서술, IDEA 21줄)는 지시대로 손대지 않았다.
- instructor/checklist §5 "프로젝터에서 코드 장 글자" — 지금 code 레이아웃 장은 프롬프트·명령이라 뜻은 통해서 두었다.

## 2. 수정 파일

| 파일 | 내용 |
|---|---|
| `docs-site/day1/wrap-up.md` | 체크포인트 안내와 "내일을 위해" 상자의 "코드를 읽" 2곳 → AI에게 바꿔 달라고 해 보기 |
| `slides/content/day1.yaml` → `slides/out/day1.pptx` 재빌드 | "내일 미리 보기" 장 메시지·글머리 1개·노트. 44장 그대로 |
| `instructor/checklist.md` | §6 캡처 항목 문구. §8 새 항목 6개(대시보드 표시 이름, Connect 대화상자, AI가 만든 STEP 0 SQL, Security Advisor 다른 경고, 2일차 시간 리허설, 스킬 실험 재실행). 리허설 기록 표에 3행 추가 |
| `docs/UNVERIFIED.md` | 머리말 작성 정보·근거·게이트 문장, #1·#6·#7 고침, 5-1절 #23~#28 추가 |
| `docs/ARCHITECTURE/overview.md` | §6-1 표 3행과 아래 문장 1개 |
| `docs/TRD.md` | TD-001 근거 1문장 |
| `harness_setup/HARNESS.md` | 41줄 FR-014 행 |
| `examples/01-lotto/README.md` | 107줄 문장 |
| `harness_setup/evidence/phase-08-task-06/handoff.md` | 이 문서 |

## 3. UNVERIFIED 변경 요약 — 총 28항목(기존 22 + 새 6)

- #1: `rowsecurity = true` → "자물쇠 잠김(강사는 check.sql, 수강생은 Security Advisor에 RLS 경고 없음)"
- #6: 게임 랭킹 점수 조작 시연과 대본 정본 `instructor/danger-demo.md`를 명시
- #7: "테이블 배지" → Table Editor 표시 + Security Advisor. Advisor 1차·Table Editor 보조. 표시 이름 자체는 #23으로 넘김
- 새 5-1절(#23~#28). 항목마다 무엇을, 왜 자동 확인 못 했나, 언제·어떻게, 체크리스트 연결을 적었다. 체크리스트 §8에 같은 이름의 항목이 있다.
  - #23 대시보드 표시 이름(Unrestricted, "Table publicly accessible", Advisors → Security Advisor)
  - #24 2일차 "웹의 세 가지 재료" 시간 리허설
  - #25 AI가 STEP 0 프롬프트로 만든 SQL에 RLS·본인 정책이 들어가는지, 열 이름이 체크포인트(content·done·user_id / player_name·score·user_id / best_score)와 맞는지, final이 동작하는지
  - #26 Connect 대화상자에 주소·공개 키가 한 화면에 보이는지
  - #27 Security Advisor의 RLS 외 경고를 수강생이 오해하지 않는지
  - #28 08-04 스킬 실험을 새 `supabase-rls-guard`로 다시 돌리지 않은 점
- 08-02 후보 U-1~U-6 대응: U-1·U-2·U-3 → #23, U-4 → #25, U-5 → #27, U-6 → #26

## 4. 게이트 출력 발췌 (2026-12-02, 수정 뒤 실행)

```
> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> npm run unit
ℹ tests 227
ℹ pass 227
ℹ fail 0

> .venv\Scripts\python.exe slides/build_slides.py day1
[build] day1: 44장 → slides/out/day1.pptx

> npm run unit:slides
[slides] PASS — 파일 5개: day1.pptx, day2.pptx, day3.pptx, day4.pptx, day5.pptx

> npm run unit:slides:test
Ran 17 tests in 1.173s
OK

> npx vitepress build docs-site                       (기본 base)
build complete in 2.78s.

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site   (마지막, 로컬 base)
build complete in 2.69s.
dist/index.html의 자산 경로: /docs-site/.vitepress/dist/assets/app.*.js  → 로컬 기준으로 남음
```

- e2e local과 e2e:db는 실행하지 않았다. e2e:db는 03-04 차단(강사 프로젝트·`.env.local` 없음)이라 수용 기준대로 "미실행"으로 기록해야 한다.

## 5. 조정자 확인 필요

- 수용 기준 1의 e2e local은 조정자 직렬 실행이 남았다. dist는 로컬 base로 빌드돼 있다.
- tests/unit/consistency.test.mjs 변경은 필요 없었다(unit 227/227).
