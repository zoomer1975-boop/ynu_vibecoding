너는 독립 검증자다. 아래 3개 태스크의 수용 기준을 직접 실행·관찰해 태스크별·기준별로 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture
대상 커밋: e742153. (다른 워커가 docs-site/를 동시에 작업 중이다. 이 검증 대상이 아니다.) ego 브라우저를 쓰기 전에 `ego-browser skill` 출력(사용 안내)을 읽어라. e2e는 지금 너만 실행한다.

## 공통 관련 요구 (원문 발췌)
- FR-002: 모든 실습은 프롬프트 예시와 단계별 기대 결과, 단계별 체크포인트 코드(step-1…final, 각각 그 자체로 실행), "막혔을 때" 항목(흔한 오류 2개 이상과 해결법, 체크포인트로 합류하는 방법)을 갖는다. 수용 기준: 어느 체크포인트 폴더를 열어도 해당 단계 화면이 오류 없이 나온다(브라우저 콘솔 오류 0개).
- NFR-002: 빌드 없이 열리고 핵심 줄에 한국어 주석. NFR-004: 이미지 등은 직접 제작·자유 라이선스, 상용 게임 복제 금지. NFR-007: 한국어 산출물, 식별자 영어.
- 시각 기준: docs/DESIGN.md 시안 A(docs/design/preview/shot-a.png), 390px 폭 가로 스크롤 없음.
- 설계: docs/ARCHITECTURE/overview.md §3(실습별 상태와 경계 표)

## 태스크 A: phase-02-task-01 로또 (이전 검증에서 favicon 404 콘솔 오류로 FAIL → 수정됨. 다시 판정)
대상: examples/01-lotto/**, tests/unit/lotto.test.mjs, tests/e2e/lotto.ego.mjs
1. 1,000회 추첨에서 중복 0건, 1~45 범위 밖 0건, 항상 6개, 오름차순 (unit)
2. 모든 체크포인트를 로컬 서버로 열었을 때 콘솔 오류 0개이고 버튼을 누르면 숫자 6개가 보인다 (e2e)
3. style.css의 :root 토큰이 examples/_tokens.css와 같다 (lint)
(FR-010: step-2부터 중복 없는 6개 오름차순. step-1은 의도적으로 중복 허용 단계 — README 설명)

## 태스크 B: phase-02-task-02 To-Do(정적)
대상: examples/02-todo/**, tests/unit/todo.test.mjs, tests/e2e/todo.ego.mjs
1. 빈 문자열과 공백만 입력하면 목록에 추가되지 않는다 (unit + e2e)
2. 추가 → 완료 체크 → 삭제가 화면에 반영된다 (e2e)
3. 모든 체크포인트 콘솔 오류 0개, 390px 폭에서 가로 스크롤 없음 (e2e)
(FR-011: 새로고침 후 유지는 이 단계 요구 아님)

## 태스크 C: phase-02-task-03 두더지 잡기
대상: examples/03-mole/**, tests/unit/mole.test.mjs, tests/e2e/mole.ego.mjs, assets/generated/prompts.md
1. 30초 뒤 게임이 멈추고 최종 점수가 보인다 (e2e, 시간 가속 허용 — ?seconds=N)
2. ended 상태에서 클릭해도 점수가 오르지 않고, 다시 시작하면 점수·시간이 초기화된다 (e2e)
3. 같은 칸이 연속으로 나오지 않는다 (unit) — step-3·final 대상(step-1·2는 의도적 무작위, README 설명)
4. 캐릭터 이미지 파일과 생성 프롬프트가 저장소에 있고 상용 게임 이름·캐릭터가 프롬프트에 없다
(FR-012: 시작 버튼·남은 시간·점수·종료 화면, 응용 과제 2개 이상)

## 실행 방법
- lint: `npm run lint -- examples/01-lotto examples/02-todo examples/03-mole tests/unit tests/e2e`
- unit: `node --test tests/unit/lotto.test.mjs tests/unit/todo.test.mjs tests/unit/mole.test.mjs` — 테스트가 기준을 실제로 검사하는지 코드도 읽어라.
- e2e: `node tests/e2e/run-e2e.mjs local lotto todo mole` (ego lite). 결과 폴더의 스크린샷도 열어 봐라.
- e2e 수집기를 그대로 믿지 말고, 이전 검증처럼 체크포인트를 직접 열어 브라우저 로그(CDP Log.entryAdded error, 확장 프로그램 chrome-extension:// 로그는 페이지 오류 아님)를 따로 확인하라. 새 포트(예: 4181~)의 정적 서버 `node tests/support/static-server.mjs <port>`를 쓰고 끝나면 네가 띄운 서버만 종료.
- README 3개가 FR-002 요소를 갖췄는지 참고로 적어라.

## 돌려줄 형식
태스크별로: `A-1 | PASS / FAIL / 판정 불가 | 근거` 식으로 기준마다 한 줄, 태스크마다 `A 종합: PASS/FAIL`.
참고 사항은 별도 줄.
