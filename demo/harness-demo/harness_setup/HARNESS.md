# HARNESS: 로또 추첨기 (하네스 시연용)

> 작성: `harness-setup` 형식의 시연용 축약본. 기반: [PRD](../docs/PRD.md) · [TRD](../docs/TRD.md) · [PLAN](../plan_setup/PLAN.md)

## 실행 전제
- Node.js 20 이상, npm. 처음 한 번 `npm install`(eslint만 받는다)
- 사람이 화면을 볼 때: `npm start` → `http://127.0.0.1:4300/` (포트가 차 있으면 `npm start -- 4301`)

## 게이트

| 순서 | 게이트 | 정의 | 명령 | 보는 것 |
|---|---|---|---|---|
| 1 | lint | [lint.md](quality_gates/lint.md) | `npm run lint` | 문법·정의 안 된 변수 같은 정적 오류 |
| 2 | unit | [unit.md](quality_gates/unit.md) | `npm run unit` | `drawLotto()` 계약(FR-001 AC-1~4) |
| 3 | e2e | [e2e.md](quality_gates/e2e.md) | `npm run e2e` | http로 연 화면에서 버튼 흐름(FR-002 AC-5~6) |
| 4 | task_validation | [task_validation.md](quality_gates/task_validation.md) | 새 세션 | 구현하지 않은 세션이 수용 기준을 직접 관찰 |

- 한 번에: `npm run gates` (1~3을 순서대로, 앞이 실패하면 멈춤)
- **통과가 아닌 것:** 테스트 0건, 전부 skip, 종료 코드만 0인 상태
- 판정 중에 테스트 단언·수용 기준을 바꾸거나 지워서 통과시키지 않는다. 고칠 곳은 제품 코드다.

## 요구별 검증 위치

| 요구 | 검증 |
|---|---|
| FR-001 | unit `tests/unit/lotto.test.mjs` |
| FR-002 | e2e `tests/e2e/lotto.e2e.test.mjs` |
| NFR-001 | lint(브라우저 스크립트 설정) + e2e(정적 http 서버만으로 동작) |

## 한계
- e2e는 실제 브라우저가 아니라 가짜 DOM이다. 색·배치 같은 렌더링은 보지 않는다. 사람이 `npm start`로 한 번 본다.
