# Plan: 바이브코딩 상식 퀴즈 + 랭킹

> `plan-generator` 스킬로 만든 예시 문서다. 스킬은 원래 `plan_setup/` 폴더에 여러 파일을 만들지만,
> 3시간짜리 팀 프로젝트라 phase 하나·파일 하나로 줄였다. **팀 결정(예시)**
> 근거: [PRD](PRD.md), [TRD](TRD.md). 태스크는 위에서부터 순서대로 하고, 끝날 때마다 status를 `completed`로 바꾼다.

## phase-01 퀴즈 랭킹 완성 (5일차 3시간)

| 태스크 | 목표 | 요구 | 예상 시간 | 담당 |
|---|---|---|---|---|
| task-01 | 문제 10개 쓰기 | TD-002 | 30분(task-02와 동시에) | 기획 |
| task-02 | 테이블·뷰와 자물쇠 | NFR-001, TD-003·004 | 20분 | 드라이버 |
| task-03 | 퀴즈 풀기와 점수 표시 | FR-002, FR-003(표시) | 50분 | 드라이버 |
| task-04 | 로그인·저장·랭킹 | FR-001·003·004·005, TD-005 | 50분 | 드라이버 |
| task-05 | 디자인과 휴대폰 화면 | NFR-003 | 20분 | 디자인 |
| task-06 | 배포와 발표 점검 | NFR-001·002·004, TD-007 | 20분 | 테스트 + 발표 |

드라이버는 태스크가 끝날 때마다 교대한다. 기획 담당은 task-01을 끝내면 문제 배열을 드라이버에게 넘긴다.

### task-01 문제 10개 쓰기

```yaml
id: phase-01-task-01
status: pending
depends_on: []
acceptance_criteria:
  - 문제 10개가 각각 보기 4개, 정답 1개, 한 줄 해설을 갖는다
  - 정답 위치가 한 번호에 몰리지 않는다(예: 모두 1번이 정답이 아니다)
verification: [손 검증]
```

Claude Code 요청 예: "웹·바이브코딩 상식 객관식 10문제를 비전공자 눈높이로 만들어 줘. `{ question, choices, answer, explain }` 배열로, 정답 위치는 골고루 섞어 줘."

### task-02 테이블·뷰와 자물쇠

```yaml
id: phase-01-task-02
status: pending
depends_on: []
acceptance_criteria:
  - SQL 편집기에서 quiz_scores 테이블과 quiz_leaderboard 뷰를 만들고 Table Editor에 열 6개가 보인다
  - 대시보드 Security Advisor에 RLS 꺼짐 경고가 없다(Table Editor에도 자물쇠가 열렸다는 표시가 없다)
verification: [손 검증]
```

Claude Code 요청 예: "TRD의 TD-003·004대로 quiz_scores 테이블과 quiz_leaderboard 뷰 SQL을 만들어 줘. **모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘.** 정책은 TD-004 표의 2개만 만들고, 랭킹 뷰도 테이블의 자물쇠 규칙을 그대로 따르게 해 줘. 비밀 키는 쓰지 마." 실행한 뒤 대시보드 Security Advisor에서 경고가 없는지 확인한다.

### task-03 퀴즈 풀기와 점수 표시

```yaml
id: phase-01-task-03
status: pending
depends_on: [phase-01-task-01]
acceptance_criteria:
  - 시작 → 보기 고르기(정답 초록·오답 빨강·해설) → 다음 문제 → 10문제 뒤 "10문제 중 N개 맞혔어요!"가 보인다
  - 보기를 고르기 전에는 다음 문제로 넘어갈 수 없고, 고른 뒤에는 다시 고를 수 없다
verification: [손 검증]
```

### task-04 로그인·저장·랭킹

```yaml
id: phase-01-task-04
status: pending
depends_on: [phase-01-task-02, phase-01-task-03]
acceptance_criteria:
  - 로그인하면 "이름님"과 로그아웃 버튼이 보이고, 로그인하지 않아도 랭킹이 보인다
  - 로그인 상태로 끝내면 Network에 quiz_scores POST가 정확히 1개, 랭킹에 내 최고 점수가 보인다
  - 로그인하지 않고 끝내면 저장 요청 없이 "로그인하면 기록이 저장됩니다"가 보인다
verification: [손 검증]
```

Claude Code 요청 예: "3일차 두더지 랭킹처럼 퀴즈가 끝나는 순간(ended로 바뀔 때) 한 번만 quiz_scores에 저장하고 랭킹을 다시 불러와 줘. 로그인하지 않았으면 저장하지 말고 안내만 보여 줘."

### task-05 디자인과 휴대폰 화면

```yaml
id: phase-01-task-05
status: pending
depends_on: [phase-01-task-04]
acceptance_criteria:
  - 시안 A 색(YU Blue 제목·버튼, 위쪽 Sky Blue 띠)이 적용됐다
  - 개발자 도구 390px 폭에서 문제·결과·랭킹 화면 모두 가로 스크롤이 없다
verification: [손 검증]
```

### task-06 배포와 발표 점검

```yaml
id: phase-01-task-06
status: pending
depends_on: [phase-01-task-05]
acceptance_criteria:
  - 배포 URL을 휴대폰으로 열어 로그인 → 퀴즈 끝 → 랭킹에 내 이름이 보인다
  - 발표 체크리스트 필수 항목(자물쇠 잠금 포함)이 모두 체크됐고, 점수 조작 한계를 발표 대본에 넣었다
verification: [손 검증]
```
