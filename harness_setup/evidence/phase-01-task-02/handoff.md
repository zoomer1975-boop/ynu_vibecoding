너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·문서·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture
(다른 워커가 examples/01-lotto, examples/02-todo 등을 동시에 만들고 있다. 그 폴더는 이 검증 대상이 아니다.)

## 태스크
- id: phase-01-task-02 (커리큘럼 원본과 시간표 문서, FR-001)
- 대상: 커밋 aa3c725의 curriculum/curriculum.yaml, curriculum/gen-curriculum.mjs, curriculum/curriculum.md, tests/unit/curriculum.test.mjs

## 수용 기준 (원문)
1. 일차별 배정 시간 합계가 각각 6시간이다(unit 검사)
2. 모든 차시에 학습 목표가 1~3개 있고 연결 산출물(슬라이드 장 범위·가이드 경로·예제 폴더) 필드가 있다
3. 생성된 curriculum.md에 PRD §2 표의 모든 차시가 같은 순서·시간으로 나온다
4. 시작·종료 시각과 쉬는 시간이 문서에 없다

## 관련 요구
- PRD FR-001: "5일 × 차시 표에 차시마다 학습 목표 1~3개, 배정 시간, 연결 산출물(슬라이드 장 범위, 가이드 페이지, 예제 폴더)이 있고 일차별 합계가 6시간이다. 시작·종료 시각과 쉬는 시간은 넣지 않는다(강사 관리)."
- 기준표: docs/PRD.md §2 "커리큘럼과 시간 배분" 표. 3일차 보안 차시는 RLS 자물쇠 강조(PRD FR-014).
- 참고: 슬라이드 파일이 아직 없어 links.slides는 덱 이름(day1~day5)만 있고 장 범위는 슬라이드 태스크(phase-06-task-01)에서 채우기로 계획에 기록되어 있다. 이 점이 기준 2를 충족하는지 너의 판단을 근거와 함께 적어라.

## 실행 방법
- `node --test tests/unit/curriculum.test.mjs`
- `npm run lint -- curriculum tests/unit/curriculum.test.mjs` (제품 대상이 없어 종료 코드 3 NO_PRODUCT_TARGETS가 정상, ESLint 오류 0이어야 함)
- `node curriculum/gen-curriculum.mjs` 후 `git status --short curriculum`(재생성 결과가 커밋본과 같아야 함)
- PRD §2 표와 curriculum.md를 직접 눈으로 대조하라(테스트의 기대값 표도 PRD와 같은지 확인).

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거`
마지막 줄: `종합: PASS` 또는 `종합: FAIL`
