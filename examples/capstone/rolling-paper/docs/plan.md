# Plan: 우리 반 롤링페이퍼

> `plan-generator` 스킬로 만든 예시 문서다. 스킬은 원래 `plan_setup/` 폴더에 여러 파일을 만들지만,
> 3시간짜리 팀 프로젝트라 phase 하나·파일 하나로 줄였다. **팀 결정(예시)**
> 근거: [PRD](PRD.md), [TRD](TRD.md). 태스크는 위에서부터 순서대로 하고, 끝날 때마다 status를 `completed`로 바꾼다.

## phase-01 롤링페이퍼 완성 (5일차 3시간)

| 태스크 | 목표 | 요구 | 예상 시간 | 담당 |
|---|---|---|---|---|
| task-01 | 테이블과 자물쇠 | NFR-001, TD-002·003 | 20분 | 드라이버 + 기획 |
| task-02 | 로그인과 쪽지 벽 | FR-001·003 | 50분 | 드라이버 |
| task-03 | 쪽지 쓰기와 지우기 | FR-002·004·005 | 50분 | 드라이버 |
| task-04 | 디자인과 휴대폰 화면 | NFR-003 | 30분 | 디자인 |
| task-05 | 배포와 발표 점검 | NFR-001·002·004, TD-005 | 30분 | 테스트 + 발표 |

드라이버는 태스크가 끝날 때마다 교대한다.

### task-01 테이블과 자물쇠

```yaml
id: phase-01-task-01
status: pending
depends_on: []
acceptance_criteria:
  - SQL 편집기에서 messages 테이블을 만들고 Table Editor에 열 6개가 보인다
  - 대시보드 Security Advisor에 RLS 꺼짐 경고가 없다(Table Editor에도 자물쇠가 열렸다는 표시가 없다)
verification: [손 검증]
```

Claude Code 요청 예: "TRD의 TD-002·003대로 messages 테이블 SQL을 만들어 줘. **모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘.** 정책은 TD-003 표 3개만 만들어 줘. 비밀 키는 쓰지 마." 실행한 뒤 대시보드 Security Advisor에서 경고가 없는지 확인한다.

### task-02 로그인과 쪽지 벽

```yaml
id: phase-01-task-02
status: pending
depends_on: [phase-01-task-01]
acceptance_criteria:
  - 로그인하면 "이름님"과 로그아웃 버튼이 보이고, 로그아웃하면 로그인 안내만 보인다
  - 대시보드에서 넣은 쪽지가 벽에 최신 순으로 보이고, 없으면 빈 안내가 보인다
verification: [손 검증]
```

### task-03 쪽지 쓰기와 지우기

```yaml
id: phase-01-task-03
status: pending
depends_on: [phase-01-task-02]
acceptance_criteria:
  - 이름·내용·색을 넣고 붙이면 벽 맨 앞에 붙고, 새로고침해도 남는다
  - 공백만 있는 내용은 저장 요청 없이 안내 문구가 보인다
  - 내 쪽지에만 지우기가 보이고 누르면 사라진다. 다른 계정으로는 지울 수 없다
verification: [손 검증]
```

### task-04 디자인과 휴대폰 화면

```yaml
id: phase-01-task-04
status: pending
depends_on: [phase-01-task-03]
acceptance_criteria:
  - 쪽지 색 4개가 벽에 그대로 보인다
  - 개발자 도구 390px 폭에서 가로 스크롤이 없고, 띄어쓰기 없는 긴 쪽지도 칸 안에서 줄이 바뀐다
verification: [손 검증]
```

### task-05 배포와 발표 점검

```yaml
id: phase-01-task-05
status: pending
depends_on: [phase-01-task-04]
acceptance_criteria:
  - 배포 URL을 휴대폰으로 열어 로그인 → 쪽지 붙이기가 된다
  - 발표 체크리스트 필수 항목(자물쇠 잠금 포함)이 모두 체크됐다
verification: [손 검증]
```
