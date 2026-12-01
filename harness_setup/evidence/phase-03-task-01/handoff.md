너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture
(다른 워커가 examples/03-mole, slides/를 동시에 작업 중이다. 이 검증 대상이 아니다. ego 브라우저는 쓰지 마라 — 이 태스크는 필요 없다.)

## 태스크
- id: phase-03-task-01 (SQL·RLS 계약과 자물쇠 검사)
- 대상: 커밋 01cb2ec 의 supabase/schema.sql, supabase/demo-unlocked.sql, supabase/check.sql, supabase/rls-check.mjs, tests/unit/supabase-sql.test.mjs, 그리고 lint 규칙 tests/lint/checks/rls-sql.mjs

## 수용 기준 (원문)
1. schema.sql의 모든 create table 바로 다음에 enable row level security가 있다 (lint)
2. RLS 없는 create table을 넣은 임시 SQL로 lint 검사를 돌리면 실패한다 (검사 자체의 음성 확인)
3. rls-check.mjs가 database.md 확인 항목 7개를 모두 검사 항목으로 가진다

## 관련 요구 (원문 발췌)
- FR-014 RLS 자물쇠 강조: 위험 시연(RLS 끈 테이블에서 다른 사용자 데이터 조회·삭제 성공 → RLS 켜기 → 같은 요청 차단 → 정책 추가로 본인 행만 열림), "RLS를 켜고 정책이 없으면 아무도 접근 못 함"(기본 거부), 자물쇠 점검 SQL.
- FR-016: 점수는 누구나 조회, 로그인 본인만 추가, 수정·삭제 불가. FR-017: 할 일은 본인 것만 조회·추가·수정·삭제.
- NFR-003: 비밀 키(service_role 등) 저장소에 없음. NFR-008: 모든 테이블 RLS + 정책.
- 계약 정본: docs/ARCHITECTURE/database.md (SQL과 확인 항목 표 7행)

## 실행 방법
- `npm run lint -- supabase tests/unit/supabase-sql.test.mjs`
- 기준 2: 저장소 안 supabase/ 아래에 RLS 없는 create table 임시 .sql을 만들어 lint 실행(종료 코드 1이어야 함) 후 반드시 지워라. 시연 파일 첫 줄 표시(-- DEMO-ONLY: RLS-UNLOCKED)가 없는 파일은 예외가 아니어야 한다.
- `node --test tests/unit/supabase-sql.test.mjs`
- `node supabase/rls-check.mjs` (.env.local이 없으므로 종료 코드 3과 "판정 불가"가 정상. 출력에 키 값이 없어야 함)
- schema.sql을 database.md 계약과 직접 대조하고, 정책 의미(누가 무엇을 할 수 있는지)가 FR-016·017과 맞는지 SQL을 읽어 판단하라. demo-unlocked.sql이 FR-014 위험 시연 3단계를 갖췄는지도 참고로 적어라.
- 실제 Supabase에서의 동작 확인은 phase-03-task-04(차단) 범위라 여기서는 판정하지 않는다.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거`
참고 사항은 별도 줄. 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
