# task_validation 게이트 (독립 검증)

- 누가: 그 코드를 **구현하지 않은 새 세션**. 구현한 대화를 이어받거나 같은 세션에서 역할만 바꾸면 독립 검증이 아니다.
- 넘기는 것: 태스크 파일(수용 기준), PRD·TRD, 실행 방법(`npm run gates`, `npm start`), 대상 코드. 구현자의 추론·자체 판정은 넘기지 않는다.
- 하는 일: 기준마다 직접 실행·관찰해 PASS/FAIL과 증거를 돌려준다. 제품·기준·테스트는 고치지 않는다.
- 예: `claude -p --no-session-persistence "plan_setup/phase-01/phase-01-tasks/phase-01-task-01.md의 수용 기준을 직접 실행해 기준별 PASS/FAIL과 증거로 판정해 줘. 파일은 고치지 마."`
- 수정이 생기면 이전 판정은 무효다. 다시 판정한다.
