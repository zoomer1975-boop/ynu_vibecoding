---
id: phase-07-task-04
status: in_progress
phase: "07"
depends_on: [phase-05-task-05]
acceptance_criteria:
  - "가이드 홈(/, 1일차 오리엔테이션 차시)에 준비 중 문구 없이 바이브코딩 개념·3단계·5일 로드맵·체크포인트 안내가 있고 day1 슬라이드 2~6장과 내용이 맞는다"
  - "가이드 사이트 전체 md에 stub 표시와 준비 중 문구가 남으면 unit이 실패한다(음성 확인)"
verification: [lint, unit, e2e, task_validation]
---

# phase-07-task-04 가이드 홈 오리엔테이션 본문 (07-02에서 발견한 계획 누락)

- 관련 요구: FR-030, FR-001
- 배경: 07-02 워커가 가이드 홈(/)이 아직 stub인 것을 발견했다. 기존 stub 검사가 /를 건너뛰었고, 이 페이지를 채우는 태스크가 계획에 없었다. 완료된 phase-05를 다시 열지 않으려고 phase-07에 추가한다.
- 범위: docs-site/index.md, tests/unit/docs-site.test.mjs(전역 stub 검사). 구현은 조정자가 했다.
