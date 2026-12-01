너는 독립 검증자다(이 태스크의 이전 판정은 FAIL이었고 수정됐다 — 이전 검증자와 다른 새 세션이다). 아래 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. 대상 커밋: 04c4c9c.
ego 브라우저를 쓰기 전에 `ego-browser skill` 출력을 읽어라. run-e2e가 "포트 사용 중"이면 E2E_PORT를 4191 등으로.

## 태스크
- id: phase-05-task-02 (환경 세팅·opencode·플러그인 설치 가이드; FR-031, FR-021)
- 대상: docs-site/setup/**, docs-site/opencode/**, docs-site/plugin/**, docs-site/.vitepress/config.mjs, tests/e2e/docs-site.ego.mjs(사이드바 검사 변경), harness_setup/evidence/phase-05-task-02/plugin-check.md

## 수용 기준 (원문)
1. 설치 실패 대표 사례가 5개 이상 있다
2. 플러그인 가이드에 한도 소진 경고와 설치 실패 대처(재등록, 플러그인 없이 쓰기)가 있다
3. 이 PC의 Claude Code CLI에서 가이드 명령으로 플러그인 설치 후 idea-brainstorm이 호출된다(기록)

## 이전 FAIL 사유와 수정 내용 (확인 대상)
- docs-site e2e "사이드바 순서" 실패 → 테스트가 일차 그룹 순서를 그대로 비교하고 뒤의 "참고" 그룹만 허용하도록 변경. 이 변경이 검사를 약화하지 않았는지(일차 순서가 틀리면 여전히 실패하는지) 판단하라.
- 한글 앵커 링크가 대상 절로 이동하지 않음 → 제목에 {#install-trouble}·{#usage-limit}·{#plugin-trouble} 지정, 링크 교체. 브라우저에서 링크를 눌러 해당 제목으로 이동하는지 직접 확인.
- 기준 3 판정 불가 → plugin-check.md에 임시 CLAUDE_CONFIG_DIR에서 가이드 명령으로 새로 설치한 기록 추가. 필요하면 너도 임시 CLAUDE_CONFIG_DIR(저장소 밖 임시 폴더)로 `claude plugin marketplace add GangJaeYu/harness_loop_full_korean` → `claude plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor` → `claude plugin list`를 재현하고 임시 폴더를 지워라(기본 설정의 기존 설치는 건드리지 마라, claude -p 호출은 하지 마라).

## 실행 방법
- `npm run lint -- docs-site`, `node --test tests/unit/docs-site.test.mjs`
- PowerShell `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site` 후 `node tests/e2e/run-e2e.mjs local docs-site`
- 정적 서버(예: 4192)로 /setup/·/opencode/·/plugin/ 을 ego로 열어 앵커 링크 이동 확인(끝나면 네 서버만 종료)

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 이전 FAIL 사유별 해소 여부 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
