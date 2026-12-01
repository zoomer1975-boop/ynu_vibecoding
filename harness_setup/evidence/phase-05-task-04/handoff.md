너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: debd0b3.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. run-e2e가 "포트 사용 중"이면 E2E_PORT를 4194 등으로. (다른 워커가 docs-site/day4·day5·skills·capstone을 작성할 수 있다 — 이 검증 대상이 아니다.)

## 태스크
- id: phase-05-task-04 (1~3일차 실습 페이지; FR-002, FR-010~017, FR-014)
- 대상: docs-site/day1/**, day2/**, day3/**, docs-site/public/captures/**, tests/unit/docs-site.test.mjs, tests/e2e/docs-site.ego.mjs

## 수용 기준 (원문)
1. 실습 페이지마다 '막혔을 때' 항목이 2개 이상 있다
2. 04·05 실습 페이지 끝에 자물쇠 점검 블록이 있다
3. 페이지의 코드가 examples/ 파일과 일치한다(포함 방식 사용)
4. 기대 결과 캡처 이미지가 깨지지 않는다 (e2e)

## 관련 요구 (원문 발췌)
- FR-002: 프롬프트 예시와 단계별 기대 결과(화면 캡처 또는 설명), 체크포인트 코드, "막혔을 때"(흔한 오류 2개 이상과 해결법, 체크포인트 합류 방법).
- FR-014: 3일차 보안 — 위험 시연, AI SQL에 RLS가 빠질 수 있다는 경고와 요청법, 자물쇠 점검 단계. FR-015: OAuth 대표 오류(3개 이상) 해결법.
- 정본 대조: 가이드의 프롬프트가 examples/*/README.md 원문과 같은지(일부 샘플), 체크포인트 경로가 실제 폴더와 맞는지.

## 실행 방법
- `npx vitepress build docs-site`, `npm run lint -- docs-site`, `node --test tests/unit/docs-site.test.mjs` — unit 검사 코드가 기준을 실제로 검사하는지도 읽어라.
- PowerShell `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site` 후 `node tests/e2e/run-e2e.mjs local docs-site`
- 정적 서버(예: 4195)로 1~3일차 14페이지를 ego로 1366·390px에서 모두 열어 이미지 깨짐(naturalWidth 0)·콘솔 오류·가로 스크롤·복사 버튼을 확인(끝나면 네 서버만 종료). 캡처 3~4장은 눈으로 봐서 내용이 설명과 맞는지.
- 포함된 코드(<<<)가 빌드 HTML에 실제 파일 내용으로 들어갔는지 1~2곳 대조.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고(내용 정확성) 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
