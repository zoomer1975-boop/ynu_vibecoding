# HARNESS

> 준비 일시: 2026-12-01 · 기반: [PRD](../docs/PRD.md) · [TRD](../docs/TRD.md) TD-011 · [ARCHITECTURE §8](../docs/ARCHITECTURE/overview.md) · [PLAN](../plan_setup/PLAN.md)

## 실행 전제 (이 PC에서 확인함)
- Windows 11, PowerShell 5.1과 Git Bash, Node.js 26.13, npm 11.20, Python 3.15, Git 2.56, Claude Code 2.1.331, PowerPoint(Office16), Pretendard 1.3.9(현재 사용자 서체)
- 저장소 로컬 도구
  - Node: eslint 10, html-validate 11, js-yaml 5
  - 브라우저 e2e: ego lite(`ego-browser` CLI, 사용자 지정). Playwright는 쓰지 않는다
  - Python: `.venv`에 python-pptx 1.0.2, PyYAML
- 다른 OS 요구는 없다. 수강생 환경도 Windows이므로 WSL·리눅스 검증은 두지 않는다.

## 준비·실행
- 준비(반복 실행 안전): `powershell -File harness_setup/scripts/setup.ps1`
- 정적 서버(사람이 직접 볼 때): `node tests/support/static-server.mjs 4180` → `http://127.0.0.1:4180/examples/<예제>/<체크포인트>/`
  - 상태 확인은 `/__health`로 한다.
  - 끌 때는 그 터미널에서 Ctrl+C를 누른다. e2e는 `run-e2e.mjs`가 서버를 직접 띄우고 끈다.
- 수강생 환경(Live Server 5500)과 차이: 둘 다 http 정적 서비스라 동작은 같다. 포트만 다르다.

## 게이트와 연결

| 순서 | 게이트 | 정의 | 명령 | 현재 상태 |
|---|---|---|---|---|
| 1 | lint | [lint.md](quality_gates/lint.md) | `npm run lint [-- 경로]` | 준비됨. 도구 코드 대상 오류 0건. 제품 파일이 없어 `NO_PRODUCT_TARGETS`(미활성) |
| 2 | unit | [unit.md](quality_gates/unit.md) | `npm run unit`, `npm run unit:slides` | 하네스 자체 검사 7/7 PASS. 제품 테스트 미활성. 슬라이드 `NO_TARGETS` |
| 3 | e2e | [e2e.md](quality_gates/e2e.md) | `npm run e2e`, `npm run e2e:db` (ego lite) | smoke 5/5 PASS, 실패 보고 음성 확인. 제품 스펙 미활성. db는 대기(.env.local 없음) |
| 4 | task_validation | [task_validation.md](quality_gates/task_validation.md) | 새 `claude -p --no-session-persistence` 세션 | 연결 확인 완료. 판정 대상 태스크 없음 |

- 순서: 각 태스크의 `verification` 목록을 이 순서로 판정한다. 앞 게이트가 FAIL이면 뒤 게이트를 열지 않는다.
- 같은 코드 상태라는 근거(커밋 해시, 변경 파일 없음)가 있으면 앞서 낸 결과를 재사용할 수 있다. 재사용할 때는 태스크별 수용 기준 대응을 증거 파일에 남긴다.
- **통과가 아닌 것:** 종료 코드 3(`NO_*`), 테스트 0건, 전부 skip, `No tests found`, 미활성·대기 상태

## 요구별 검증 위치

| 요구 | 검증 |
|---|---|
| FR-001 | unit(`curriculum.test.mjs`): 일차별 6시간, 목표 1~3개. 07-02에서 슬라이드·가이드와 일치 확인 |
| FR-002 | e2e: 모든 체크포인트 콘솔 오류 0개. lint: 토큰 |
| FR-010~012 | unit(순수 함수) + e2e(화면 흐름) |
| FR-013, 015 실로그인 | 사람 확인 + ego lite 캡처(03-04). e2e는 로그인 버튼과 redirect 호출까지만 관찰 |
| FR-014, NFR-008 | lint(RLS SQL) + `supabase/rls-check.mjs`(db) + 강사 프로젝트 `pg_tables.rowsecurity`(강사만, `check.sql`). 수강생 확인 수단은 대시보드 Security Advisor(사람 확인, docs/UNVERIFIED.md) |
| FR-016, 017 | e2e local(가로채기) + e2e db(@db, 실제 저장·다시 조회) |
| FR-018~023 | lint(SKILL.md) + e2e(가이드 페이지) + task_validation(문서 기준 관찰) |
| FR-030~032 | e2e: VitePress 빌드 결과, 1366px·390px 가로 스크롤 없음, 복사 버튼 |
| FR-040 | unit:slides(빈 노트, 글자 크기, YAML 일치) + PowerPoint PNG 렌더링 육안 확인(06-01에서 스크립트 추가) |
| FR-041 | task_validation(항목마다 확인 방법이 있는지) |
| NFR-003 | lint 비밀 키 검사. 정적 서버의 `.env.local` 차단은 e2e smoke로 확인함 |

- e2e를 Playwright에서 ego lite로 바꿨다(사용자 지정, 2026-12-01). 테스트가 사용자의 ego lite 창에 태스크 공간(탭)을 열고 닫는다. 실행 중에는 그 공간을 조작하지 않는다.
| NFR-006, OQ-004 | 사람 확인(리허설). 07-02의 미검증 목록 |

## 화면·디자인 대조
- 기준: [DESIGN](../docs/DESIGN.md) 시안 A, 승인 근거 `docs/design/preview/shot-a.png`
- 수단: ego lite 스크린샷(e2e의 `h.screenshot`)을 기준 화면과 비교한다. 색 토큰은 lint로 확인한다. 가로 스크롤은 e2e로, 슬라이드는 PowerPoint PNG로 확인한다.
- 사람의 디자인 승인은 기능 게이트를 대신하지 않는다. 검증자는 기준선을 바꾸지 않고 불일치만 보고한다.

## 테스트 데이터·외부 의존
- 로컬: 요청 가로채기만 쓴다. 외부 쓰기는 없다.
- DB: 강사 Supabase ① `vibe-course`와 ② `vibe-capstone`. 테스트 사용자 A·B(이메일)를 쓰고, 데이터 정리는 테스트 사용자 본인 행으로 한정한다. 접속값은 `.env.local`에 두며 git과 정적 서버에서 제외된다.
- 비밀값은 예시나 로그에 넣지 않는다(`.env.local.example`은 빈 값).

## 증거 보존
- `harness_setup/evidence/<태스크 id>/`: 채택한 lint·unit 출력, `e2e-report.json` 발췌, 스크린샷, `handoff.md`, `validation.md`
- `test-results/`는 임시 폴더다(git 제외).

## 한계·미검증
- RLS lint(2026-12-01 검증으로 확인한 남은 한계): `with … select into`로 만든 테이블은 놓친다. 따옴표 이름의 대소문자(`"Abc"`와 `abc`)를 같은 이름으로 본다. 문자열 안의 `into`를 테이블 생성으로 오탐한다. 강의 SQL에는 해당 사례가 없다.
- 가짜 Supabase는 RLS·키 검사·OAuth 복귀 과정을 흉내 내지 않는다. 실제 동작은 03-04(실제 DB, 사람 확인)에서 판정한다.
- 실제 Google 로그인, 휴대폰 화면, 실습 소요 시간, Pro 사용량은 자동화하지 않는다. 사람이 확인한다.
- DB 연동 검증은 강사 준비(phase-03-task-04 차단 해소 조건)가 끝나기 전까지 대기 상태다.
- 독립 검증 세션도 Pro 사용량을 쓴다. 한도에 걸리면 기다렸다가 다시 시작한다(PRD 합의).
