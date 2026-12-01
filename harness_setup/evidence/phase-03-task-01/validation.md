# phase-03-task-01 독립 검증 결과
- 검증자: Paseo 탭 816ed36c (claude-sonnet-5-5, 새 세션) · 대상 커밋 01cb2ec · 2026-12-01
1 | PASS | schema.sql의 todos·scores 모두 바로 다음 문장이 enable RLS. lint는 종료 코드 0(SQL 3개, 시연 예외 1)
2 | PASS | 임시 SQL에 RLS가 없으면 종료 코드 1. 시연 표시가 둘째 줄에 있거나 enable이 주석에만 있어도 종료 코드 1. 정리 후 0
3 | PASS | rls-check에 record(1)~(7)이 있고 database.md 7행과 대응. 가짜 fetch로 7개 항목이 모두 출력되는 것을 확인
참고: schema가 계약과 일치. FR-016·017 정책 의미가 맞음. 데모 3단계(FR-014)가 있음
보완 권고(판정 반영 안 함) → phase-03-task-05로 계획에 추가
  1. lint가 "바로 다음 줄"인지 위치를 검사하지 않음
  2. create unlogged table을 놓침
  3. 예외 표시가 파일과 관계없이 적용됨
  4. rls-check 거부 판정이 오류 코드를 확인하지 않음
  5. 비로그인 insert에 user_id가 없어 not null 제약 때문에 거부되는 것과 구분되지 않음
종합: PASS
