---
id: phase-08-task-01
status: completed
phase: "08"
depends_on: []
acceptance_criteria:
  - "unit에 NFR-009 검사가 있다: 수강생용 가이드 md에 html·css·js·javascript·sql 코드 블록과 <<< 코드 포함이 있으면 실패한다(터미널 명령 블록 bash·powershell, text 프롬프트 블록, 강사용 details 영역은 예외)"
  - "unit에 프롬프트 함수 이름 검사가 있다: 가이드·슬라이드의 프롬프트(text 블록, 슬라이드 code 장)에 isPlaceholderConfig·onAuthStateChange·signInWithOAuth·redirectTo·auth.uid()·security_invoker·isValidTodo 등 금지 목록이 있으면 실패한다"
  - "unit에 NFR-010 검사가 있다: 3일차 보안 페이지·자물쇠 점검 블록·capstone/build·capstone/presentation에 보안 3가지 문구가 있고, 수강생 단계에 pg_tables·rowsecurity가 없다"
  - "현재 저장소에서 새 검사들이 실패한다(음성 확인 기록). 기존 검사 161개는 그대로 통과한다"
verification: [lint, unit, task_validation]
---

# phase-08-task-01 코드 비노출·보안 3가지 자동 검사

- 관련 요구: NFR-009, NFR-010 (PRD 추가 1)
- 범위: tests/unit/ (docs-site.test.mjs 확장 또는 beginner.test.mjs 신설), tests/slides/check_slides.py(code 장 금지어)
- 메모: 검사는 이후 태스크의 완료 조건이다. 이 태스크에서는 콘텐츠를 고치지 않는다. 금지 목록은 테스트 파일 상단 한곳에 둔다.
