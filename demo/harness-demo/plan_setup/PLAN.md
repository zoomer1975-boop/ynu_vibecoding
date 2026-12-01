# PLAN: 로또 추첨기 (하네스 시연용)

> 작성: `plan-generator` 형식의 시연용 축약본. 기반: [PRD](../docs/PRD.md) · [TRD](../docs/TRD.md)

| phase | 태스크 | 요구 | 의존 | 상태 |
|---|---|---|---|---|
| [01 추첨기](phase-01/phase-01-lotto.md) | [phase-01-task-01](phase-01/phase-01-tasks/phase-01-task-01.md) 번호 6개 뽑기 | FR-001 | 없음 | pending |
| | [phase-01-task-02](phase-01/phase-01-tasks/phase-01-task-02.md) 화면 연결 | FR-002 | task-01 | pending |

- 완료 판정: 각 태스크의 `verification`을 [HARNESS](../harness_setup/HARNESS.md) 순서(lint → unit → e2e → task_validation)로 확인한다.
- 상태는 태스크 파일의 `status`가 정본이다. 재개 지점은 [STATE](STATE.md).
