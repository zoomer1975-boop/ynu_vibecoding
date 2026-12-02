# phase-08-task-02 handoff — 3일차 Supabase를 AI에게, 보안 3가지만 (2026-12-02)

git 커밋·push는 하지 않았다. e2e는 실행하지 않았다(조정자가 직렬로 실행).

## 변경 파일

| 파일 | 내용 |
|---|---|
| `docs-site/day3/supabase-security.md` | 학습 목표 3번째 줄을 yaml(d3-s1)과 같게 바꿈. DB 개념(엑셀 비유)은 열 이름 대신 "번호·주인·할 일·완료" 표로 바꿈. 대시보드 메뉴 표에 **Advisors → Security Advisor**를 넣고, 주소·키 위치를 **Connect 버튼, Settings → API Keys**로 고침. RLS는 "자물쇠를 잠그면 기본은 아무도 못 들어가고, 열쇠(정책)로 필요한 문만 엽니다" 한 줄로 줄임. SQL 대응 표와 정책 표는 지움. 위험 시연 표는 "보게 될 것·뜻"만 남기고 Console·`rowsecurity`는 뺐음. ⑤는 Security Advisor 확인으로 바꿈. 시연 자료 위치는 `::: details 강사용` 안으로 옮김(코드는 없음). 6절 좋은 예 프롬프트는 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"로 바꾸고 SQL 손가락 찾기는 지움. 7절은 "사람이 챙길 보안 3가지"를 표준 문구 그대로 순서대로 씀. 확인 질문과 답도 맞춰 고침 |
| `docs-site/day3/google-oauth.md` | 준비 1은 가입 → New project → Connect/Settings → API Keys에서 주소·공개 키 복사만 남김. `schema.sql` 실행과 전체 보기는 지움. 체크리스트(화면 1~6)와 대표 오류 4가지는 그대로 둠. STEP 1·2 프롬프트는 함수·API 이름 없이 화면과 동작으로 바꿈. `<<<` 코드 포함(config.js·schema.sql)은 완전히 지우고, "config.js는 Supabase 주소와 공개 키, 두 값만 넣는 파일"이라는 설명으로 바꿈(조정자 알림 반영). redirectTo 설명 상자는 "돌아올 주소를 지금 보고 있던 페이지로 하는 이유"로 바꿈 |
| `docs-site/day3/todo-db.md` | STEP 0(선택)은 필수 단계로 바꿈. AI에게 테이블 요청(RLS 문장 포함) → SQL Editor에 붙여 넣고 Run. 기대 결과는 Table Editor에 todos 테이블이 있고 Security Advisor 경고가 없는 것으로 씀. STEP 3·4 프롬프트에서 insert/update/delete/isValidTodo/auth.uid()를 뺌. STEP 5는 Security Advisor와 Table Editor 표시 확인으로 바꿈. 막혔나요에서 `grant` 줄을 빼고 AI 요청 문장으로 바꿨으며, Security Advisor 경고 상자를 하나 추가함(총 6개). `schema.sql`은 404 상자에서 "예비안"으로만 언급 |
| `docs-site/day3/mole-ranking.md` | STEP 0을 필수로 바꿈(점수 테이블과 랭킹을 AI에게 요청 → Run). STEP 1~4 프롬프트에서 함수·API 이름을 모두 지움. 보안 기초의 `js` 블록과 STEP 5의 Console 점검 코드는 `::: details 강사용: 점수 조작·남의 기록 지우기 시연 요청(Console)` 하나로 합침. STEP 5는 대시보드 경고, Table Editor, 강사 시연 결과 확인으로 바꿈. 막혔나요는 오류 문구를 AI에게 붙여 넣는 방식으로 바꿈. `schema.sql`은 예비안으로만 언급. 시간표는 10/15/15/10/15/10 = 75분 |
| `docs-site/day3/verification.md` | "Console에서 delete 시도", "점검 SQL → 모두 true", "rowsecurity는 true다"를 강사 시연과 대시보드 경고 확인 표현으로 바꿈 |
| `docs-site/_partials/lock-check.md` | `pg_tables` SQL을 지움. 보안 3가지 표준 문구를 순서대로 넣음. ③은 Security Advisor("Table publicly accessible" 경고 없음)를 먼저 보고, Table Editor 표시(예: Unrestricted)는 보조로 봄. 경고가 보일 때 AI에게 줄 프롬프트 1개 추가 |
| `docs-site/capstone/build.md` | 점검 2를 "Security Advisor에 자물쇠 경고가 없다"로 바꿈. STEP 2에 보안 3가지(표준 문구)를 넣음. 테이블 프롬프트에서 `enable row level security`·`rowsecurity`·정책 표를 뺌. 로그인 프롬프트에서 `redirectTo`를 뺌. `capstone.sql`은 예비안으로 표현. 401·403 상자 프롬프트도 함께 고침 |
| `docs-site/capstone/presentation.md` | 필수 자물쇠 항목(필수 4개 유지)에 보안 3가지를 순서대로 넣음. 기존 비밀 키 항목은 ①에 합침. 시연 예, danger 상자, 막혔나요를 Security Advisor 기준으로 바꿈 |
| `harness_setup/evidence/phase-08-task-02/handoff.md` | 이 문서 |

바꾸지 않은 것
- 캡처 이미지 참조(`/captures/...`)는 모두 그대로다. 개수는 google-oauth 4, todo-db 3, mole-ranking 5.
- 페이지 제목과 "N일차 · … · 배정 시간" 줄은 그대로다.
- 막혔나요 상자 수: google-oauth 5, todo-db 6, mole-ranking 5, build 4, presentation 2.
- 시간표 합: google-oauth 90분, todo-db 90분, mole-ranking 75분. 배정 시간과 같다.

## 검사 출력 발췌

```
> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> node --test tests/unit/beginner.test.mjs
ℹ tests 66   ℹ pass 66   ℹ fail 0
(다른 워커 대상 페이지도 지금 작업 트리에서는 통과)

> node --test tests/unit/docs-site.test.mjs
ℹ tests 21   ℹ pass 21   ℹ fail 0

> npm run unit
ℹ tests 227  ℹ pass 227  ℹ fail 0

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
✓ building client + server bundles...
✓ rendering pages...
build complete in 3.44s.
```

빌드 결과물 확인(e2e 대신 정적 확인)
- todo-db, mole-ranking, supabase-security, build, presentation에 `<div class="lock custom-block">`이 렌더된다. 자물쇠 블록 안 번호 목록과 text 블록도 잘 렌더된다.
- 코드 블록 수: supabase-security 3(e2e 최소 1), build 6(e2e 최소 3).

## 기준별 자체 점검

| 수용 기준 | 판정 | 근거 |
|---|---|---|
| supabase-security: DB 개념(엑셀), 공개·비밀 키, RLS 자물쇠 개념, 강사 위험 시연, 보안 3가지만. SQL 문장·정책 표·create policy 설명 없음 | PASS | 1~4절은 개념, 5절은 시연(보게 될 것·뜻), 7절은 보안 3가지. `alter table`·`create policy` 대응 표와 정책 표를 지움. beginner 검사(코드·이름·보안 순서) 통과 |
| google-oauth: Supabase 준비는 가입·생성·주소/공개 키 복사뿐, schema.sql 전체 보기·SQL 실행 없음. 체크리스트와 오류 4가지 유지. STEP 프롬프트는 화면·동작 묘사 | PASS | 준비 1은 3단계(가입, New project, Connect/API Keys 복사). schema.sql 언급은 0건. 화면 1~6 체크리스트와 ①~④ 상자 유지. 프롬프트에 함수 이름 없음(검사 통과) |
| todo-db, mole-ranking: 'AI에게 테이블 요청 → SQL Editor에 붙여 넣고 Run' 단계, schema.sql은 예비안만, 기대 결과는 화면·대시보드 관찰 | PASS | 두 페이지 모두 STEP 0이 필수 단계. schema.sql은 막혔나요 상자 안 "예비안" 한 곳씩. 기대 결과는 Table Editor, Security Advisor, 앱 화면으로 씀 |
| lock-check, build, presentation의 점검이 대시보드 경고 확인으로 바뀌고 pg_tables SQL 없음 | PASS | 세 파일 모두 Security Advisor 경고 없음(1차) + Table Editor 표시(보조). `pg_tables`·`check.sql`은 0건(grep). NFR-010 순서 검사 통과 |
| 대시보드 표시 이름을 공식 문서로 확인한 근거가 handoff에 있음 | PASS(일부 UNVERIFIED) | 아래 "공식 문서 근거" 참고. Unrestricted와 Security Advisor 화면의 경고 제목은 문서로 확인하지 못해 UNVERIFIED |
| 08-01의 3일차·보안 검사 통과, docs-site e2e(로컬 빌드) 통과 | 부분 PASS | unit은 전부 통과, 빌드도 성공. e2e는 지시에 따라 실행하지 않았다(조정자 직렬 실행 대기) |

## 공식 문서 근거 (조정자 사전 조사 `supabase-facts.md` 기준, 이번에 새로 웹 조회는 하지 않음)

- **Security Advisor**: 대시보드 Advisors → Security Advisor. RLS 규칙 `0013_rls_disabled_in_public`, 요약 "Table publicly accessible". 출처: https://supabase.com/docs/guides/database/database-advisors
  - 가이드는 메뉴 경로 "Advisors → Security Advisor"와 경고 문구 "Table publicly accessible"을 이 문서에 맞춰 썼다.
- **주소·공개 키 위치**: Connect 대화상자, 또는 Settings → API Keys. 키 이름은 Publishable key(`sb_publishable_…`)와 Secret key(`sb_secret_…`). 출처: https://supabase.com/docs/guides/api/api-keys
  - 예전 google-oauth에 있던 "Settings → Data API" 언급은 지웠다.
- **RLS 기본값**: 문서에 직접 서술이 없다. 가이드에는 "SQL Editor로 만든 테이블은 자물쇠가 자동으로 잠기지 않을 수 있습니다"처럼 단정하지 않는 표현만 남겼다. 출처: https://supabase.com/docs/guides/database/postgres/row-level-security

## 충돌·공유 파일 변경안

1. **google-oauth의 `<<<` 필수 검사**: 조정자가 `tests/unit/docs-site.test.mjs`에서 "1~3일차 코드 포함 필수" 조건을 뺐다(NFR-009로 대체). 이 소식을 받고 google-oauth의 강사용 details와 `<<<`를 완전히 지웠다. 다시 돌린 결과: lint PASS, beginner와 docs-site 87건 모두 통과, 빌드 성공.
2. `instructor/danger-demo.md`가 새로 생겼다(다른 워커가 만든 것). supabase-security 강사용 details는 지금 `instructor/checklist.md`와 슬라이드 발표자 노트를 가리킨다. 위험 시연 대본이 danger-demo.md로 정해지면 링크를 그쪽으로 바꾸는 게 좋다.

## 남은 사람 확인 항목 (UNVERIFIED 후보)

- U-1 Table Editor에서 RLS가 꺼진 테이블에 붙는 표시 이름. "Unrestricted"인지 대시보드에서 직접 확인해야 한다. 가이드에는 "예: Unrestricted"로 보조로만 썼다.
- U-2 Security Advisor 화면에 실제로 보이는 경고 제목. 문서 요약 "Table publicly accessible"과 같은지 확인해야 한다. 가이드 4쪽, lock-check, 프롬프트 여러 곳이 이 문구를 쓴다.
- U-3 왼쪽 메뉴 경로가 "Advisors → Security Advisor"인지 확인해야 한다. 대시보드 개편으로 위치가 바뀌었을 수 있다.
- U-4 AI가 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘" 프롬프트로 만든 SQL이 기존 체크포인트 코드와 맞는지 확인해야 한다. 대상은 todo-db STEP 0과 mole-ranking STEP 0이다. 확인할 것: `todos`, `scores` 이름, 열 이름(content, done, player_name, score), user_id 기본값, `leaderboard` 이름과 best_score 열, 권한. 실제 Claude Code로 한 번씩 돌려 봐야 한다. 맞지 않으면 체크포인트로 합류할 때 404·400이 난다. 지금은 프롬프트에 테이블 이름만 고정했고, 막혔나요에 schema.sql 예비안을 두었다.
- U-5 랭킹 뷰를 AI가 만들 때 Security Advisor에 RLS 외 경고(예: security definer view)가 뜰 수 있다. 수강생이 이를 자물쇠 경고로 오해하지 않는지 사람이 확인해야 한다.
- U-6 Connect 대화상자에서 Project URL과 Publishable key가 한 화면에 보이는지 확인해야 한다.

## 추가 반영: 위험 시연 대본 정본 (조정자 결정, 2026-12-02)

- `day3/supabase-security.md`의 강사용 안내 링크를 `instructor/checklist.md`(와 슬라이드 노트)에서 `instructor/danger-demo.md`로 바꿨다.
- `day3/mole-ranking.md`의 `::: details 강사용: 점수 조작·남의 기록 지우기 시연 요청(Console)`은 **그대로 두었다**.
  - `instructor/danger-demo.md`에는 `demo_unlocked`(메모 테이블) 시연 ①~⑤만 있다.
  - `scores`에 가짜 점수 넣기, 남의 점수 지우기·고치기 Console 요청은 없다.
  - 그래서 지우면 그 시연 자료가 어디에도 남지 않는다.
  - 제안: 08-04가 danger-demo.md에 "게임 랭킹 점수 조작 시연" 절을 더하면, 이 details를 그 링크로 바꾼다.
- instructor/*는 수정하지 않았다.

재실행 결과
```
$ npm run lint
[lint] 범위: 저장소 전체
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS
(첫 실행은 결과 줄 없이 "Node.js v26.13.1" 오류 꼬리만 남기고 끝남. 다른 워커와 동시에 실행돼 생긴 일시 오류로 보임. 바로 다시 실행해서 PASS)
$ node --test tests/unit/beginner.test.mjs tests/unit/docs-site.test.mjs
ℹ tests 87
ℹ pass 87
ℹ fail 0
$ MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
build complete in 3.61s.
```

## 추가 반영 2: 게임 랭킹 강사용 Console 코드 → danger-demo 링크 (2026-12-02)

- `instructor/danger-demo.md`에 "게임 랭킹 점수 조작 시연" 절이 생겼다(08-04). 그래서 `day3/mole-ranking.md`의 `::: details 강사용` 안 `js` 코드를 지웠다. 그 자리에는 그 절을 가리키는 안내 한 줄만 남겼다.
- 수강생 본문(보안 기초 표, "화면에서 막는 것은 보안이 아닙니다", STEP 5의 강사 시연 결과 확인)은 그대로 두었다. 이제 페이지에 `js` 블록은 0개다.

재실행 결과
```
$ npm run lint
[lint] 범위: 저장소 전체
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS
$ node --test tests/unit/beginner.test.mjs tests/unit/docs-site.test.mjs
ℹ tests 87
ℹ pass 87
ℹ fail 0
$ MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
build complete in 2.85s.
```
