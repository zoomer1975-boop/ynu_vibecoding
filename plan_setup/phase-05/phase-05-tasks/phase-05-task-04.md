---
id: phase-05-task-04
status: pending
phase: "05"
depends_on: [phase-05-task-01, phase-02-task-01, phase-02-task-02, phase-02-task-03, phase-03-task-02, phase-03-task-03]
acceptance_criteria:
  - "실습 페이지마다 '막혔을 때' 항목이 2개 이상 있다"
  - "04·05 실습 페이지 끝에 자물쇠 점검 블록이 있다"
  - "페이지의 코드가 examples/ 파일과 일치한다(포함 방식 사용)"
  - "기대 결과 캡처 이미지가 깨지지 않는다 (e2e)"
verification: [lint, unit, e2e, task_validation]
---

# phase-05-task-04 1~3일차 실습 페이지

- 관련 요구·결정: FR-002, FR-010~017
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §6·§6-1
- 범위: day1~day3 페이지: 실습 공통 형식(목표·시간, STEP 프롬프트, 기대 결과 캡처, 체크포인트, 막혔을 때 2개 이상), 예제 코드는 examples/에서 포함, 3일차 위험 시연 설명과 자물쇠 점검 블록, OAuth 대표 오류 4개.
