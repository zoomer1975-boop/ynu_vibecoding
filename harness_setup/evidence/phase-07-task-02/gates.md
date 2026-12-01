# phase-07-task-02 전체 게이트 재실행 기록

- 일시: 2026-12-02 · 기준 커밋 78e9fa7 + 작업 트리 변경(아래 "변경 파일") · PC: Windows 11, Node 26.13, Python 3.15(.venv), PowerPoint Office16, ego lite
- 로그 원본: `logs/` (명령 출력 그대로)

## 결과

| 게이트 | 명령 | 결과 | 증거 |
|---|---|---|---|
| lint | `npm run lint` | PASS (종료 0) — eslint 77, html 25, tokens 24, sql 4, skills 2, secretScan 303, 시연 전용 SQL 예외 1 | `logs/lint.txt` |
| unit | `npm run unit` | PASS 160/160, fail 0, skip 0 (기존 154 + 일치 점검 6) | `logs/unit.txt` |
| unit:slides | `npm run unit:slides` | PASS — day1~5.pptx 5개 | `logs/unit-slides.txt` |
| unit:slides:test | `npm run unit:slides:test` | OK 14건 | `logs/unit-slides-test.txt` |
| 가이드 로컬 빌드 | `$env:DOCS_BASE='/docs-site/.vitepress/dist/'; npx vitepress build docs-site` | 성공 (종료 0) | `logs/docs-build-local.txt` |
| e2e local (전체 스펙) | `node tests/e2e/run-e2e.mjs local` (포트 4173 비어 있음) | pass 99 · fail 0 · skip 0 — docs-site 27, harness-smoke 6, lotto 5, mole 6, mole-ranking 13, quiz-ranking 5, rolling-paper 5, todo 7, todo-db 15, todo-redesign 10 | `logs/e2e-local.txt`, 스크린샷 `harness_setup/evidence/tmp/e2e-local-2026-12-01T22-56-09-075Z/`(git 제외 임시) |
| 하네스 시연 데모 | `cd demo/harness-demo; npm run gates` | **FAIL(정상)** — lint PASS → unit 3/4(“겹치는 숫자가 없다” 실패, 심어 둔 drawLotto 결함) → e2e 열지 않음. 데모 파일은 그대로 둠 | `logs/demo-gates.txt` |
| 가이드 기본 base 빌드 | `npx vitepress build docs-site` | 성공 (종료 0). dist/index.html 자산 경로가 `/ynu_vibecoding/` | `logs/docs-build-default.txt` |
| e2e db | `npm run e2e:db` | 실행 안 함 — `.env.local` 없음(03-04 차단). 통과가 아님 | `docs/UNVERIFIED.md` 1절 |

순서 메모: 로컬 base 빌드 → e2e → 기본 base 빌드 순으로 돌렸다. 마지막 dist는 배포용 base 상태다(git 제외 폴더).

## 일치 점검 (`tests/unit/consistency.test.mjs`)

curriculum.yaml(정본) 기준으로 6개 검사 모두 PASS.

1. 5일, 일차별 합계 6시간, 차시 id `dN-sK` 순서
2. 슬라이드 day1~5: section 장 차시 순서·차시명·시간, `links.slides` 장 범위(시작 = section 장, 끝 = 다음 section 앞 또는 덱 끝), 첫 section은 2장 — `check_slides.py --dump` JSON을 child_process로 받아 비교
3. 사이드바: `buildSidebar(days)`의 그룹 이름·차시 순서·이름·경로, `config.mjs`가 그것을 그대로 사이드바 앞에 씀
4. 가이드 페이지 29개: 제목(`# 차시명`, 홈은 `## 차시명`)과 `**N일차 · 일차명** · 배정 시간 X` 줄
5. 가이드 홈 "5일 전체 시간표" 표의 행 순서·이름·경로·시간
6. `curriculum/curriculum.md`(생성본)의 차시 순서·시간·슬라이드 장 범위·가이드 경로

실제 덱: day1 44장(7차시), day2 39장(5), day3 52장(5), day4 60장(6), day5 33장(4).

### 음성 확인 (임시 사본 `harness_setup/evidence/tmp/neg-consistency`, git 제외, LF 유지 — 확인 뒤 삭제)

| 변형 | 실패한 검사 |
|---|---|
| 변경 없음(기준) | 없음 — 6/6 PASS |
| lotto.md 시간 줄 1시간 → 45분 | 4 |
| lotto.md 제목 `# 로또 추첨기` | 4 |
| yaml d3-s2 links.slides `19-28` → `19-27` | 2, 6 |
| yaml d3-s1 hours 1.25 → 1.5 | 1, 2, 4, 5, 6 |
| yaml d3-s2 차시명 변경 | 2, 4, 5, 6 |
| 홈 시간표 2일차 행 순서 바꿈 | 5 |
| curriculum.md 장 범위 `25-29` → `25-30` | 6 |
| config.mjs가 buildSidebar를 쓰지 않음 | 3 |
| day3.pptx 자리에 day4 덱 | 2 |
| .venv 없음 | 2 (skip이 아니라 실패) |

(첫 시도에서 사본의 git checkout이 줄 끝을 CRLF로 바꿔 무관한 실패가 섞였다. `core.autocrlf false`로 사본을 다시 만들어 위 표를 얻었다.)

## 경미 수정과 재빌드

- day3 24·25·41·42·43장: 가이드 원문을 줄인 프롬프트라 `prompt_label: "프롬프트 요지 — 원문은 가이드에서 복사해 Claude Code에 입력"` 추가(가이드 원문과 대조해 다섯 장 모두 축약본임을 확인). 32~35장과 같은 라벨.
- day5 8장(Swift): "알려진 사례: Apple이 2014년에 발표한…"(발표 사실) → "Lyft가 2015년에 아이폰 앱을 Swift로 새로 만들었다고 공개". 근거: Lyft 발표를 다룬 The Next Web 2015-07-16 보도(https://thenextweb.com/news/the-lyft-ios-app-is-now-written-entirely-in-swift). 노트에 출처 한 줄 추가. `docs-site/capstone/trd.md` Swift 문단도 같은 사례로 맞춤.
- 재빌드: `python slides/build_slides.py day3` → check PASS → render 52장, 이어서 day5 → check PASS → render 33장(한 번에 하나).
- 수정 장 렌더 확인(넘침·겹침·잘림 없음): `render/day3-slide-24.png`, `-25`, `-41`, `-42`, `-43`, `render/day5-slide-08.png`

## 변경 파일

`tests/unit/consistency.test.mjs`(새 파일), `tests/slides/check_slides.py`(`--dump`), `docs/UNVERIFIED.md`(새 파일), `slides/content/day3.yaml`, `slides/content/day5.yaml`, `slides/out/day3.pptx`, `slides/out/day5.pptx`, `docs-site/capstone/trd.md`, 이 폴더

## 범위 밖 발견

- 가이드 홈(`/`, 오리엔테이션 차시)의 본문이 아직 자리 표시(`::: info 준비 중`, `<!-- stub -->`)다. stub 검사가 `/`를 건너뛰어 게이트가 잡지 못했다. → `docs/UNVERIFIED.md` 8절, 조정자 판단 필요.
