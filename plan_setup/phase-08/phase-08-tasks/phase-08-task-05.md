---
id: phase-08-task-05
status: in_progress
phase: "08"
depends_on: [phase-08-task-02, phase-08-task-03]
acceptance_criteria:
  - "curriculum.yaml의 2일차 1차시 이름·학습 목표와 3일차 1차시 학습 목표가 PRD 추가 1대로 바뀌고, curriculum.md를 생성기로 다시 만들었으며, 일차별 합계 6시간이 그대로다"
  - "slides/content/day1~5.yaml의 code 장에는 프롬프트와 터미널 명령만 있고, day2 코드 설명 장과 day3 SQL·정책 장이 개념·결과 장으로 바뀌었다. 모든 장에 발표자 노트가 있다"
  - "day3 RLS 경고 장 2장 이상(보안 파트 1 + DB 실습 마무리 1)이 보안 3가지 문구로 유지된다"
  - "slides 5덱을 다시 빌드하고 unit:slides·unit:slides:test가 통과하며, 바뀐 장의 렌더 캡처를 증거로 남긴다"
  - "가이드 차시 표의 슬라이드 장 범위가 새 덱과 일치한다(consistency 검사 통과)"
verification: [lint, unit, e2e, task_validation]
---

# phase-08-task-05 커리큘럼·슬라이드 반영

- 관련 요구: FR-001, FR-040, NFR-009, NFR-010
- 범위: curriculum/curriculum.yaml(+생성 md), slides/content/*.yaml, slides/out/*.pptx, docs-site 차시 연결 표
- 조정자 결정(2026-12-02): day3 10~14장 강사 위험 시연도 code 장 예외 없음. 시연 코드는 발표자 노트와 instructor 대본으로 옮기고, 장은 결과(화면·말)로 바꾼다. 대상 장 목록은 [08-01 handoff](../../../harness_setup/evidence/phase-08-task-01/handoff.md).
- 08-03 검증 참고: 2일차 일차 제목 "코드 읽기, 게임 만들기, 배포"의 "코드 읽기"를 새 방향에 맞게 바꾼다(curriculum.yaml days[1].title → 2일차 가이드 5쪽 머리 줄·슬라이드 표지·curriculum.md 함께).
- 메모: 장 수가 바뀌면 curriculum의 슬라이드 장 범위와 가이드 연결이 같이 바뀐다. 한 태스크에서 맞춘다.
