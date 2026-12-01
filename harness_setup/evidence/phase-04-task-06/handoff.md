너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라(시연 리셋 스크립트로 상태를 바꿨다면 끝날 때 반드시 결함 상태로 되돌려라). 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라.

## 태스크
- id: phase-04-task-06 (하네스·Loop 시연 앱과 대본, FR-022)
- 대상: 커밋 a2815fe 의 demo/harness-demo/**, instructor/harness-demo-script.md, instructor/harness-demo-captures/**

## 수용 기준 (원문)
1. 대본대로 실행하면 unit 게이트 실패 → 수정 → lint·unit·e2e 통과가 재현된다
2. 리허설 실행 시간이 15분 이하다(측정값 기록)
3. 대체용 캡처가 instructor/에 있다

## 관련 요구 (원문 발췌)
- FR-022: 스킬·하네스·SDD·TDD 개념, 강사용 하네스·Loop 시연 시나리오(작은 앱 하나를 미리 준비해 게이트 lint → unit → e2e가 실패 → 수정 → 통과하는 장면을 10~15분 안에), 실시간 실행이 실패할 때 쓸 녹화본 또는 캡처. 수용 기준: 시연 시나리오를 강사 PC에서 리허설해 15분 안에 끝난다.
- FR-021: 하네스·Loop는 사용량 한도를 빨리 소진하므로 팀 실습에서 실행하지 말라는 경고.

## 확인 방법
- demo/harness-demo에서 `npm install`(필요 시) 후 대본 순서대로: `npm run gates`(결함 상태 → unit FAIL 확인) → **AI 대신 네가 직접** 최소 수정(또는 `npm run solution` 같은 비상용 스크립트)으로 고친 뒤 `npm run gates` → 전부 PASS 확인 → `npm run reset`으로 결함 상태 복귀 후 다시 FAIL 확인. (claude -p는 실행하지 마라 — 사용량 절약. AI 수정 시간은 리허설 기록의 측정값과 캡처 02-ai-fix.txt로 판단)
- 게이트가 결함을 실제로 잡는지(테스트가 의미 있는지), 테스트 0건이면 실패하는지, e2e가 실제 HTTP 서버로 앱을 띄우는지 코드도 읽어라.
- 대본의 시간 배정 합계, 한도 소진 경고, 실시간 실패 시 대체 진행, 독립 검증 개념 설명이 있는지.
- 루트 `npm run lint` PASS인지.
- 끝나면 `git status --short demo`가 비어 있어야 한다(결함 상태로 되돌림).

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
