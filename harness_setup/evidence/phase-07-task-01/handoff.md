너는 독립 검증자다. 아래 태스크의 수용 기준을 문서를 직접 읽고 판정한다. 문서·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라.

## 태스크
- id: phase-07-task-01 (강사 체크리스트와 수강생 사전 안내문, FR-041)
- 대상: 커밋 61558dc 의 instructor/checklist.md, instructor/student-notice.md, tests/unit/instructor.test.mjs

## 수용 기준 (원문)
1. 항목마다 완료 확인 방법이 있다
2. Supabase 1주 미사용 일시정지 복구와 강의 PC Pretendard 설치 항목이 있다
3. 위험 시연(demo-unlocked.sql) 준비·정리 절차가 있다

## 관련 요구 (원문 발췌)
- FR-041: 강의 전 준비(계정, Supabase 프로젝트, OAuth 설정, 배포, 수강생 사전 안내문), 일차별 준비물, 리허설 항목. 항목마다 완료 확인 방법, 수강생에게 보낼 사전 안내문(설치·계정 준비) 초안 포함.
- 시작·종료 시각은 넣지 않는다(강사 관리). 무료 요금제만(카드 불필요).
- 사실 대조: docs/TRD.md(TD-002 일시정지·복구, TD-003 예비 프로젝트, TD-004 Pages, TD-006 Pretendard, TD-008 설치 명령, TD-010 Claude Design 12-14 종료), supabase/demo-unlocked.sql·rls-check.mjs·check.sql 실제 내용, docs-site/setup/index.md.

## 확인 방법
- `node --test tests/unit/instructor.test.mjs` 와 테스트 코드가 기준을 실제로 검사하는지.
- 체크리스트 항목(`- [ ]`)을 전부 세어 각 항목의 "확인:"이 실제로 관찰 가능한 확인 방법인지(형식적 문구가 아닌지) 표본이 아니라 전수로 판단.
- demo-unlocked.sql을 읽고 체크리스트의 시연 준비·정리 절차가 실제 파일의 단계(만들기/잠그기/정리, 이메일 자리표시)와 맞는지.
- 수강생 안내문이 비전공자에게 이해 가능한지, 개인정보·비밀 키 주의가 있는지 참고로.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
