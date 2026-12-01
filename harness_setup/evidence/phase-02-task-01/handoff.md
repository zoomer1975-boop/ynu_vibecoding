너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture
(다른 워커가 examples/02-todo, examples/03-mole을 동시에 만들고 있다. 이 검증 대상이 아니다.)

## 태스크
- id: phase-02-task-01 (로또 추첨기 예제)
- 대상: 커밋 1e0f9cc 의 examples/01-lotto/**, tests/unit/lotto.test.mjs, tests/e2e/lotto.ego.mjs

## 수용 기준 (원문)
1. 1,000회 추첨에서 중복 0건, 1~45 범위 밖 0건, 항상 6개, 오름차순 (unit)
2. 모든 체크포인트를 로컬 서버로 열었을 때 콘솔 오류 0개이고 버튼을 누르면 숫자 6개가 보인다 (e2e)
3. style.css의 :root 토큰이 examples/_tokens.css와 같다 (lint)

## 관련 요구 (원문 발췌)
- FR-002: 모든 실습은 수강생이 입력할 프롬프트 예시와 단계별 기대 결과, 단계별 체크포인트 코드(step-1…final, 각 체크포인트는 그 자체로 실행), "막혔을 때" 항목(흔한 오류 2개 이상과 해결법, 체크포인트로 합류하는 방법)을 갖는다.
- FR-010: 버튼을 누르면 1~45 중 중복 없는 6개 숫자를 오름차순으로 보여 준다. (step-1은 중복 허용 단계로 설계됨 — README에 설명되어 있어야 함)
- NFR-002: 빌드 없이 열리고 핵심 줄에 한국어 주석. NFR-007: 한국어 산출물, 식별자 영어.
- 설계: docs/ARCHITECTURE/overview.md §3, 시각 기준 docs/DESIGN.md 시안 A(docs/design/preview/shot-a.png)

## 실행 방법
- unit: `node --test tests/unit/lotto.test.mjs` — 테스트가 기준을 실제로 검사하는지 테스트 코드도 읽어라. 필요하면 별도 임시 스크립트(저장소 밖 또는 커밋하지 않는 위치)로 drawLotto를 직접 1,000회 돌려 봐도 된다.
- e2e: `node tests/e2e/run-e2e.mjs local lotto` (ego lite 브라우저 탭이 열렸다 닫힌다. 다른 e2e와 동시에 돌리지 마라 — 지금은 너만 실행한다). 결과 폴더의 스크린샷도 확인.
- 화면을 직접 보고 싶으면 `node tests/support/static-server.mjs 4180`을 띄우고 ego-browser로 http://127.0.0.1:4180/examples/01-lotto/<cp>/ 를 열어 확인해도 된다(끝나면 서버 종료).
- lint: `npm run lint -- examples/01-lotto tests/unit/lotto.test.mjs tests/e2e/lotto.ego.mjs`
- README.md가 FR-002 요소를 갖췄는지도 확인해 참고 사항으로 적어라.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거`
FR-002 관련 관찰은 "참고"로 별도 줄.
마지막 줄: `종합: PASS` 또는 `종합: FAIL`
