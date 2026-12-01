너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행하고 관찰해서 판정한다.
제품 코드, 수용 기준, 테스트 파일은 수정하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture

## 태스크
- id: <phase-NN-task-MM>
- 대상 코드: <경로 목록> (커밋 <해시> 또는 작업 트리)

## 수용 기준 (원문)
1. <기준>
2. <기준>

## 관련 요구 (원문 발췌)
- <FR/NFR 원문>
- 설계: docs/ARCHITECTURE/overview.md <절>

## 실행 방법
- lint: `npm run lint -- <경로>`
- unit: `node --test <파일>`
- e2e: `node tests/e2e/run-e2e.mjs local <스펙 이름 일부>` (ego lite 사용, 정적 서버는 실행기가 직접 띄움, http://127.0.0.1:4173)
- 필요하면 브라우저로 직접 열어 확인: `node tests/support/static-server.mjs 4180` 후 해당 주소

## 허용 데이터·제약
- <로컬 fixtures / 요청 가로채기 / .env.local 테스트 사용자(값 출력 금지)>
- 제한 시간: <분>

## 돌려줄 형식
기준마다 한 줄씩: `기준 번호 | PASS / FAIL / 판정 불가 | 근거(명령·출력 발췌·캡처 경로)`
마지막 줄: `종합: PASS` 또는 `종합: FAIL`
