# phase-08-task-06 독립 검증 (2026-12-02)

대상: 작업 트리(미커밋 변경 포함). 제품 코드·수용 기준·테스트는 수정하지 않았다.

기준 1 | PASS | `npm run lint` PASS. `npm run unit` 227/227 통과(새 검사 포함). `npm run unit:slides` PASS(5덱). 기본 `npx vitepress build docs-site`와 로컬 빌드(`DOCS_BASE=/docs-site/.vitepress/dist/`) 모두 성공. 로컬 빌드 직후 `npm run e2e` local: pass 99 · fail 0 · skip 0. e2e:db는 03-04 해소 전이라 실행하지 않았고, 통과로 세지 않는다(미실행).
기준 2 | PASS | 보안 3가지 표준 문구는 capstone/prd·trd, examples/07-skill-sample README·SKILL.md, instructor/checklist §6 등에서 ①비밀 키 ②RLS 요청 ③대시보드 경고 순서로 일치한다. 순서 점검 스크립트가 표시한 11개 파일은 다른 맥락의 문구가 앞에 나온 오탐이었고, 실제 번호 목록은 모두 ①②③ 순서였다. 수강생 범위는 가입·프로젝트 생성·주소와 공개 키 복사·AI가 준 SQL 붙여 넣기 Run·대시보드 경고 확인으로 같다. docs-site·slides/content·curriculum에서 `pg_tables`·`rowsecurity` 0건. `schema.sql`·`capstone.sql`은 "예비안/강사" 맥락에서만 나오고, `check.sql`은 강사 전용(day3.yaml 노트, checklist, danger-demo)에서만 나온다. 옛 차시 이름 "HTML/CSS/JS 설명"은 docs-site·slides/content·curriculum·instructor·examples에서 0건. 2일차 1차시 이름은 "웹의 세 가지 재료(HTML·CSS·JS)"로 일치한다. Security Advisor 1차, Table Editor "Unrestricted" 보조 표현도 가이드·슬라이드·스킬·checklist에서 같다.
기준 3 | PASS | docs/UNVERIFIED.md에 #23(대시보드 표시 이름 실기 확인), #24(2일차 새 구성 시간 리허설), #25(AI가 만든 SQL에 RLS가 들어가는지)가 있다. 추가로 #26~#28도 있다. instructor/checklist.md §8에 각각 확인 방법 항목이 있다(표시 이름, STEP 0 SQL 확인, 2일차 시간 리허설 등). 리허설 기록 표에 행도 추가되었다.

참고(판정에 영향 없음): `examples/01-lotto`·`examples/03-mole` README의 "코드 읽기 포인트" 소제목은 강사용 설명이라 남아 있다(작업자가 보고함).

종합: PASS
