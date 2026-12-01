너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. e2e는 지금 너만 실행한다. (다른 워커가 examples/04-todo-db, tests/support/static-server.mjs, slides를 작업 중이다. 이 검증 대상이 아니다.)

## 태스크
- id: phase-05-task-01 (VitePress 골격과 시안 A 테마, FR-030, TD-005)
- 대상: 커밋 0c1353f 의 docs-site/**, .github/workflows/docs.yml, tests/unit/docs-site.test.mjs, tests/e2e/docs-site.ego.mjs

## 수용 기준 (원문)
1. 빌드가 성공한다
2. 1366px·390px 폭에서 가로 스크롤이 없다 (e2e)
3. 모든 코드 블록에 복사 버튼이 있다 (e2e)
4. 사이드바 순서가 curriculum.yaml과 같다 (unit)

## 관련 요구 (원문 발췌)
- FR-030: 일차별 가이드를 하나의 사이트로 묶어 GitHub Pages로 배포. 코드 블록에 복사 버튼. 링크 하나로 5일치 가이드에 접근, 모든 코드 블록 복사 가능, 노트북과 휴대폰 화면에서 읽힌다.
- DESIGN 시안 A(docs/design/preview/shot-a.png의 가이드 화면): 상단 YU Blue 바, 흰 칩 위 시그니처 로고, 일차 탭, 왼쪽 사이드바, 짙은 남색 코드 블록, 연한 하늘 '막혔나요?' 상자. 대비 4.5:1 이상.
- overview §6(경로 체계), §6-1(자물쇠 점검 공통 블록)
- 이 태스크는 골격이다. 각 페이지 본문은 "준비 중" 자리 페이지가 정상(05-02~05에서 채움).

## 실행 방법
- 기본 빌드: `npx vitepress build docs-site` (base /ynu_vibecoding/)
- 로컬 검증 빌드: PowerShell에서 `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site` (Git Bash에서는 경로 변환 때문에 `MSYS_NO_PATHCONV=1` 필요)
- unit: `node --test tests/unit/docs-site.test.mjs` — 테스트가 실제로 yaml 순서와 비교하는지 코드도 읽어라.
- e2e: `node tests/e2e/run-e2e.mjs local docs-site` (로컬 빌드 후). 결과 캡처를 열어 시안과 비교.
- e2e만 믿지 말고, 정적 서버(`node tests/support/static-server.mjs 4181`)로 http://127.0.0.1:4181/docs-site/.vitepress/dist/ 를 ego로 직접 열어 페이지 여러 개(홈, 1일차, 3일차 보안, 4·5일차, /setup/ 등)를 1366·390px에서 보고, 코드 블록 복사 버튼 클릭 시 동작(클립보드 확인이 어려우면 버튼 상태 변화)도 확인하라. 끝나면 네가 띄운 서버만 종료.
- 링크 하나로 5일치 접근 가능한지(상단 일차 탭·사이드바), GitHub Actions 워크플로가 Pages 배포 구성인지(실행·push는 하지 마라)도 참고로.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
