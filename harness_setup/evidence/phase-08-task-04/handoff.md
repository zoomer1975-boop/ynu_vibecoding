# phase-08-task-04 handoff — 강사 자료·스킬 예제·종합 제작 예시 정렬 (2026-12-02)

보안 3가지 표준 문구(PRD 추가 1 사용자 결정 3, `tests/unit/beginner.test.mjs` 상단)를 대상 문서에 같은 순서로 넣었다. 수강생 단계의 `pg_tables` 점검 SQL은 대시보드 확인(Security Advisor 1차, Table Editor 표시 보조)으로 바꿨다. 커밋·e2e는 하지 않았다. 공유 파일은 고치지 않았다.

## 변경 파일

| 파일 | 내용 |
|---|---|
| `docs-site/capstone/idea.md` | `auth.uid()` 문장을 "로그인한 사람 아이디가 자동으로 들어가게 해 줘"라는 말로 바꿈 |
| `docs-site/capstone/prd.md` | 프롬프트 2곳·좋은 예 표·완성본 NFR-001 예시에서 `rowsecurity`/`pg_tables` 제거. 3절에 보안 3가지(표준 문구, 순서) 목록. NFR-001 예시를 ①②③ 수용 기준으로. 검토 체크리스트의 비밀 키 항목을 "Secret key를 어디에도 붙여 넣지 않는다"로 |
| `docs-site/capstone/trd.md` | SQL 절의 `create table`·`enable row level security` 문구를 말로. TRD 프롬프트·막혔나요 프롬프트를 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"로(정책 SQL 한 줄 열 삭제). 4절에 "보안 결정 확인" 보안 3가지. 5절 비밀 키 문구 |
| `instructor/danger-demo.md` (신규) | 위험 시연 대본 정본. 가이드 5절 표 ①~⑤ 순서대로 시연 SQL·Console 코드·보여 줄 것·말할 것, 실패 대처. 앞에 보안 3가지 |
| `instructor/checklist.md` | 2절 ①: `schema.sql` 실행을 "(강사가 직접) 예비 프로젝트(막혔을 때 config 값 공유)에 적용, 수강생은 실행하지 않음"으로 명시. 6절: `danger-demo.md` 안내, 보안 3가지 목록, 대본 준비 체크 1개. 9절 3일차: 보안 3가지 순서 확인·수강생 할 일 범위 체크 2개. 5일차: 팀 발표의 `check.sql` 결과 → Security Advisor 화면 |
| `instructor/student-notice.md` | 5절 비밀 키 항목을 보안 3가지 목록(표준 문구, 순서)으로 |
| `examples/07-skill-sample/.claude/skills/supabase-rls-guard/SKILL.md` | description·본문을 보안 3가지로 재구성: ① 비밀 키 요구·출력 금지(붙여 넣으면 교체 안내) ② 모든 테이블 RLS + 본인 것만 정책·grant ③ 마지막에 "대시보드 Security Advisor 경고 확인" 안내(점검 SQL을 주지 않음). 설명은 결과 요약으로. SQL 예시는 "AI가 따를 모양"으로 남기고 `pg_tables` 줄 삭제 |
| `examples/07-skill-sample/README.md` | 스킬 표·설명을 보안 3가지로. 실험 결과 문장에 "옛 스킬 버전" 주석 |
| `examples/07-skill-sample/experiment/README.md`, `with-skill.md`, `with-skill-outside-repo.md` | "스킬 변경 알림(2026-12-02)" — 실험은 옛 버전 기록이며 새 버전으로 재실행하지 않았음을 명시. 출력 원문은 그대로 |
| `examples/capstone/{rolling-paper,quiz-ranking}/docs/PRD.md` | NFR-001에 보안 3가지(①②③) 줄 + 수용 기준을 Security Advisor 경고 없음으로. NFR-002를 "비밀 키는 어디에도 붙여 넣지 않는다"로 |
| `examples/capstone/{…}/docs/TRD.md` | 보안 결정 절 첫 줄에 보안 3가지. 확인 방법·손 검증의 "자물쇠 점검 SQL" → "대시보드 경고 확인(Security Advisor)" |
| `examples/capstone/{…}/docs/plan.md` | 수용 기준의 `pg_tables` SQL → Security Advisor 경고 없음. 요청 예 프롬프트를 표준 문구로, quiz의 `security_invoker` → "랭킹 뷰도 테이블의 자물쇠 규칙을 그대로 따르게" |
| `examples/capstone/{…}/README.md` | 발표 시연 예·로컬 실행 2단계·체크리스트 대조·막혔을 때의 `pg_tables`/`false` → 대시보드 확인. `capstone.sql`은 "(강사)"로, 팀은 AI SQL 붙여 넣기. 비밀 키 문구 |
| `examples/capstone/ops/presentation.md` | 필수 자물쇠 항목을 보안 3가지(순서) + Security Advisor 확인으로, `pg_tables` 블록 삭제. 비밀 키 항목 문구 |
| `examples/capstone/ops/rules.md`, `team-roles.md`, `schedule.md` | 비밀 키 문구(Secret key, 어디에도 붙여 넣지 않음), 점검 2의 SQL → Security Advisor |
| `examples/04-todo-db/README.md` | 전면 재작성: 개요 → **이 폴더를 열면 보이는 것**(step별 화면) → 시작 전 준비(AI에게 SQL 요청·붙여 넣기, 키 복사) → Google 화면 단위 체크리스트(제목 유지 — checklist 3절이 참조) → 🔒 자물쇠 점검(보안 3가지·대시보드) → 막혔을 때 → **합류 방법**(예비 프로젝트·체크포인트) → 강사 메모(`schema.sql`·`check.sql`은 강사 전용). 함수 이름이 든 STEP 프롬프트는 삭제하고 가이드 `/day3/todo-db`로 안내 |
| `examples/05-mole-ranking/README.md` | 04와 같은 구조로 재작성. 점수 조작 절의 Console 코드는 말로 바꾸고 강사 메모로 |
| `examples/06-todo-redesign/README.md` | "폴더" → **이 폴더를 열면 보이는 것**(화면 묘사). 코드 비교 안내(`script.js`, `:root`)를 강사 메모로. 적용 프롬프트의 id 목록·파일명 → 말로. **합류 방법** 절 신설(Claude Design 못 쓸 때, 꼬였을 때, 3일차 미완) |
| `harness_setup/evidence/phase-08-task-04/handoff.md` | 이 문서 |

체크포인트 코드, `app/` 코드, SQL 파일, `instructor/harness-demo-script.md`는 바꾸지 않았다. `harness-demo-script.md`에는 Supabase·`schema.sql`·보안 서술이 원래 없다(하네스 시연 전용). 그래서 보안 3가지는 checklist·student-notice·danger-demo에 넣었다.

## 검사 출력 발췌

```
> npm run lint
[lint] 범위: 저장소 전체
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> npm run unit
ℹ tests 227
ℹ pass 227
ℹ fail 0

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
✓ building client + server bundles...
✓ rendering pages...
build complete in 3.56s.
```

`node --test tests/unit/beginner.test.mjs` 중 이 태스크 대상(수정 직후 확인):
```
✔ NFR-009 코드 블록 없음: capstone/idea.md
✔ NFR-009 함수·API 이름 없음: capstone/idea.md
✔ NFR-009 코드 블록 없음: capstone/prd.md
✔ NFR-009 함수·API 이름 없음: capstone/prd.md
✔ NFR-009 코드 블록 없음: capstone/trd.md
✔ NFR-009 함수·API 이름 없음: capstone/trd.md
```
작업 시작 때 전체 unit은 29건 실패(이 태스크 대상은 capstone idea·prd·trd 3건)였다. 지금 227건이 모두 통과한 것은 다른 워커(08-02·08-03) 변경까지 합친 결과다.

## 기준별 자체 점검

1. **instructor: 수강생 `schema.sql` 실행 서술 없음, 위험 시연 대본 유지, 보안 3가지 같은 순서** — PASS
   - `grep schema.sql instructor/` 결과는 checklist 2절 ①(강사가 예비 프로젝트에 적용, "수강생은 이 파일을 실행하지 않는다")과 9절 3일차("`schema.sql`은 강사 예비 프로젝트에만")뿐이다. student-notice와 harness-demo-script에는 없다.
   - 위험 시연: `danger-demo.md`에 (1)~(3) SQL과 콘솔 시연 1~3 코드를 가이드 표 ①~⑤ 순서로 모두 옮겼다. checklist 6절 리허설·정리 체크는 유지했다.
   - 보안 3가지 표준 문구가 ①②③ 순서로 들어간 곳: checklist 6절, student-notice 5절, danger-demo 머리. checklist 9절 3일차에는 요약형으로 들어갔다.
   - 예비 프로젝트 사전 준비: checklist 2절 ①에 "예비 프로젝트(막혔을 때 config 값 공유)에 `schema.sql` 실행", 예비 프로젝트 값 배포 방법 항목이 남아 있다.
2. **supabase-rls-guard가 보안 3가지를 지시하고 skills lint 통과** — PASS. 본문 "## 보안 3가지" 1~3이 비밀 키 요구·출력 금지 → 모든 테이블 RLS + 본인 것만 → 끝에 Security Advisor 확인 안내 순서다. lint `skills:2` PASS.
3. **capstone docs(PRD·TRD·plan)·ops 보안 항목이 보안 3가지 표현과 같음** — PASS
   - PRD NFR-001과 TRD 보안 절에 ①②③ 표준 문구가 있고, ops/presentation 필수 항목에는 1~3 표준 문구가 있다.
   - `grep -rn "pg_tables\|rowsecurity\|service_role" examples/capstone --include=*.md`의 결과는 0건이다.
4. **04~06 README가 '이 폴더를 열면 보이는 것'과 합류 방법 중심** — PASS. 세 파일 모두 "## 이 폴더를 열면 보이는 것" 표와 "## 합류 방법" 절이 있다. 04·05에서는 함수·API 이름이 든 STEP 프롬프트를 지웠다.
5. **docs-site/capstone idea·prd·trd: NFR-009 통과, 보안 3가지 표준 문구, 학습 목표 = curriculum.yaml goals** — PASS. 학습 목표 줄은 건드리지 않았고, docs-site.test의 목표 일치 검사도 통과했다.

## 남은 것·제안 (공유 파일 변경 없음)

- `docs-site/day3/supabase-security.md`(08-02 범위)의 강사용 details에는 "강사 대본(`instructor/`)"이라고만 적혀 있다. 이를 `instructor/danger-demo.md`로 구체화하면 찾기 쉽다. 이 파일은 다른 워커 범위라 고치지 않았다.
- `examples/capstone/*/docs/TRD.md`에는 보안 항목 외에 정책 SQL 표 열과 로그인 함수 이름(`signInWithOAuth` 등)이 남아 있다. "AI가 만든 TRD 예시" 성격이라 이번 범위(보안 항목 통일)에서는 두었다. 수강생 노출을 더 줄이려면 별도 태스크로 다룬다. 지금은 NFR-009 자동 검사 대상(docs-site)이 아니다.
- 스킬 실험(`experiment/`)은 새 스킬 버전으로 다시 실행하지 않았다(사용량 절약, 옛 결과임을 문서에 명시). 새 버전에서 "Security Advisor 확인 안내"가 실제로 붙는지는 리허설 때 한 번 확인하면 좋다.
- Table Editor의 "Unrestricted" 표시 이름은 공식 문서로 확인하지 못했다(`supabase-facts.md`). 그래서 문서에서는 "예: Unrestricted"로 보조 수단으로만 썼고, 1차 수단은 Security Advisor다.
- `slides/content/day4.yaml` 주석이 06 README를 내용 원천으로 적고 있다. 06에서 바꾼 것은 폴더 설명과 적용 프롬프트의 id 목록뿐이고, Claude Design 프롬프트·Export/Handoff·확인 목록은 그대로라 슬라이드와 어긋나지 않는다.

---

## 추가 지시 반영 (조정자 2차, 2026-12-02)

### 변경 파일
| 파일 | 내용 |
|---|---|
| `instructor/danger-demo.md` | "게임 랭킹 점수 조작 시연" 절 추가. `docs-site/day3/mole-ranking.md` 강사용 details의 Console 코드를 그대로 옮기고(가짜 점수 넣기, 남의 기록 지우기·고치기), 준비·기대 결과·뜻 표·말할 것·정리 SQL(강사가 넣은 "조작" 행 삭제)을 붙였다. mole-ranking.md는 고치지 않았다 |
| `examples/capstone/rolling-paper/docs/TRD.md` | 열 표의 형식(bigint 등)·`auth.uid()` → 말로 쓴 종류·규칙. 보안 절의 `create table … enable row level security`와 정책 SQL 열 → 말로 쓴 접근 규칙 표 + 한 줄 요약("쪽지: 로그인한 사람 모두 읽기, 로그인한 본인만 쓰기, 지우기는 내 것만, 고치기는 아무도 못 함"). 로그인 `signInWithOAuth`/`redirectTo` → "Google 로그인, 지금 보고 있는 페이지 주소로 돌아옴" |
| `examples/capstone/quiz-ranking/docs/TRD.md` | 위와 같은 방식. 추가로 `hidden`, `QUESTIONS` 객체 모양, `security_invoker`, `check (score …)`, `score: 10`, `ready → playing → ended`·`justEnded`, Network POST 확인 → 말로. 한 줄 요약 "점수: 누구나 읽기, 로그인한 본인만 쓰기, 고치기·지우기는 아무도 못 함" |
| `examples/capstone/{rolling-paper,quiz-ranking}/README.md` | 같은 원칙으로 남은 코드 이름 정리: "`app/script.js`의 해당 함수 비교" → 완성본 화면·동작 비교 후 AI에게 말로, 표의 `for delete … auth.uid()`·`insert 정책`·`update·delete 정책`·`check (score …)`·`QUIZ_ID` → 접근 규칙 말로 |

PRD·plan에는 정책 SQL·함수 이름이 남아 있지 않았다(`grep "auth\.|policy|signIn|redirectTo|security_invoker|for select|check (|justEnded|insert|.from"` 0건). 열 이름(`user_id`, `quiz_id` 등)과 테이블 이름은 개념어로 두었다(NFR-009 금지 목록에도 없음). app/ 코드와 supabase/*.sql은 바꾸지 않았다. quiz-ranking·rolling-paper·consistency 검사는 예시 문서 문구를 읽지 않아(검사 대상은 app/·SQL) 충돌이 없다.

### 재실행 결과
```
> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS
> npm run unit
ℹ tests 227  ℹ pass 227  ℹ fail 0
> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
build complete in 2.94s.
```
`grep -n "auth\.|policy|signIn|redirectTo|security_invoker|for select|check (|justEnded|hidden|enable row" examples/capstone/*/docs/*.md` → 0건.

### 앞 절 "남은 것" 갱신
- "capstone TRD에 정책 SQL 표·로그인 함수 이름이 남음" 항목은 이번에 해소됐다.

---

## 재검증 대응 (독립 검증 FAIL 1건, 기준 3)

- 지적: `examples/capstone/ops/topics.md` 8행·34행의 `auth.uid()`.
- 수정:
  - 8행 → "AI에게 '저장할 때 로그인한 사람 아이디가 자동으로 들어가게 해 줘'라고 말하면 저장할 때 자동으로 채워진다."
  - 34행 → "추가는 로그인한 본인 아이디로만, 삭제는 본인 것만"
- 전체 재검색(`examples/capstone/**/*.md`, app/ 코드는 .md가 아니라 제외): 위 2곳 말고는 해당 없음.

```
> grep -rnE "auth\.uid\(|create policy|pg_tables|rowsecurity|signInWithOAuth|security_invoker|using ?\(|with check ?\(|onAuthStateChange|enable row level security|service_role" examples/capstone --include=*.md
(출력 없음, exit 1 = 0건)

> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> npm run unit
ℹ tests 227  ℹ pass 227  ℹ fail 0
```

참고: topics.md의 다른 "정책 방향" 줄에 남은 `user_id`는 열 이름(개념어)이라 그대로 두었다(NFR-009 금지 목록에 없음).
