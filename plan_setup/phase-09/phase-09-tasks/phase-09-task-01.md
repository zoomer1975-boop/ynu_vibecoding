---
id: phase-09-task-01
status: in_progress
phase: "09"
depends_on: []
acceptance_criteria:
  - "curriculum.yaml의 d1-s3 1.0시간, d1-s6 1.0시간, 1일차 합계 6시간이다. d1-s3 목표 3개와 d1-s1 목표 3개가 PRD 추가 2와 같고, curriculum.md는 생성기로 다시 만들었다"
  - "가이드 홈 오리엔테이션 절에 LLM 작동 원리(다음 말 예측, 컨텍스트 한계, 환각과 확인)와 역사 연표가 있다(분량 제한 없음, 사용자 추가 지시). 연표 사실에는 출처가 있고, 코드·수식은 없다"
  - "/prompting/의 2절 다음에 '요청은 한 번에 하나씩' 절, 그다음에 '작업 하나 = 대화 하나' 절이 PRD 추가 2의 수용 기준 1·2 내용으로 있다. 뒤 절 번호는 밀렸다"
  - "day1/todo 페이지의 단계 시간 합이 60분이고 기능 수용 기준은 그대로다. day1/wrap-up에 두 습관이 한 줄씩 있다"
  - "1일차에 Git·되돌리기·백업 안전망을 새로 넣지 않았다(지시서 제약)"
  - "lint, unit(beginner·docs-site·curriculum·consistency 포함), 로컬 빌드, e2e docs-site가 통과한다"
verification: [lint, unit, e2e, task_validation]
---

# phase-09-task-01 커리큘럼과 가이드 반영

- 관련 요구: PRD 추가 2 (FR-033, FR-032 확장, FR-011 시간), FR-001
- 범위: curriculum/curriculum.yaml(+md), docs-site/index.md, docs-site/prompting/index.md, docs-site/day1/todo.md, docs-site/day1/wrap-up.md
- 메모: 1일차 슬라이드 장 범위는 09-02에서 맞춘다. 이 태스크에서는 장 범위를 그대로 둔다. 장 수가 바뀌지 않았으므로 consistency 검사는 통과해야 한다.
