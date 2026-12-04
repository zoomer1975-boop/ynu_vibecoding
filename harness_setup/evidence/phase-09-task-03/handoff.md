# phase-09-task-03 handoff — 정합성 맞추기와 전체 게이트 (워커, 2026-12-04)

## 변경 파일

| 파일 | 한 줄 요약 |
|---|---|
| instructor/checklist.md | §8 리허설 항목 3개 추가("1일차 대화 끊기 시연이 5분 안에 된다", "`CLAUDE.md` 규칙이 새 대화에서도 지켜진다", "1일차 오리엔테이션·프롬프트·To-Do 시간 리허설"), §9 1일차 준비물 제목·항목에 LLM 기초와 두 습관 반영(가이드 홈 추가, 2항목 추가), 리허설 기록 표에 5행 추가 |
| docs/UNVERIFIED.md | 새 절 "5-2. PRD 추가 2 이후 확인할 것"에 #29~#32 추가, 머리말 갱신(2026-12-04 phase-09-task-03, 기준 커밋 488761d, 근거에 추가 2), 게이트 문단에 이번 재통과 한 줄 |
| harness_setup/evidence/phase-09-task-03/ | 이 파일, `gates.log`(게이트 전체 출력) |

## 옛 값 찾기 결과

- grep 대상: docs/TRD.md, docs/ARCHITECTURE/*, instructor/*, docs/UNVERIFIED.md, docs-site/**/*.md(dist 제외)
- 찾은 패턴: `0.5시간`·`1.5시간`·`30분`·`90분`과 프롬프트/To-Do/1일차 조합, 옛 장 범위 `2-6`·`7-15`·`16-20`·`21-24`·`25-32`·`33-40`·`41-44`, `44장`
- **고친 옛 값: 없음.** 남아 있는 곳이 없었습니다.
  - TRD: 1일차 시간·목표를 쓴 곳이 없음(14줄 "1일차 비전공자"는 일반 서술, 35줄 "3일차 OAuth 1.5시간"은 다른 차시로 맞는 값)
  - ARCHITECTURE: 시간·장 범위 서술 없음
  - docs-site: 홈 시간표 프롬프트 1시간·To-Do 1시간, `/prompting/`·`/day1/todo` 배정 시간 1시간(09-01에서 이미 고침). `capstone/*`의 1.5시간은 5일차 드라이버 교대로 무관
  - instructor/student-notice.md: 1일차 시간 서술 없음
- 고치지 않은 것(기록 문서): PRD 본문 §2 옛 배분 줄(추가 2가 대체를 선언), IDEA, plan_setup, 이전 evidence
- 지시서 작업 3의 "`docs-site/day1/wrap-up.md` 두 습관 한 줄씩"은 09-01에서 이미 들어가 있음(수정 안 함)

## UNVERIFIED 새 항목 (총 32항목, 이전 28)

| # | 내용 | 체크리스트 연결 |
|---|---|---|
| 29 | 프롬프트 1시간·To-Do 1시간(STEP 15분×4) 실제 시간 | §8 "1일차 오리엔테이션·프롬프트·To-Do 시간 리허설" |
| 30 | 대화 끊기 선택 시연 5분, 규칙 어기는 모습이 나오는지 | §8 "1일차 대화 끊기 시연이 5분 안에 된다" |
| 31 | `CLAUDE.md` 규칙이 새 대화에서도 지켜지는지 | §8 "`CLAUDE.md` 규칙이 새 대화에서도 지켜진다" |
| 32 | 오리엔테이션 0.5시간 안에 LLM 기초(슬라이드 3장)까지 소화되는지 | §8 시간 리허설, §9 1일차 |

## 게이트 출력 (전체는 gates.log)

| 게이트 | 결과 |
|---|---|
| `npm run lint` | `[lint] PASS`, exit 0 |
| `npm run unit` | tests 227 / pass 227 / fail 0, exit 0 |
| `npm run unit:slides` | `[slides] PASS — 파일 5개: day1.pptx … day5.pptx`, exit 0 |
| `npm run unit:slides:test` | `Ran 17 tests … OK`, exit 0 |
| `npx vitepress build docs-site` | `build complete`, exit 0 |
| `MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site` | `build complete`, exit 0 (마지막 실행이라 dist는 로컬 base 상태) |
| e2e | 지시대로 실행 안 함(조정자 담당) |

## 하지 않은 것과 이유

- 1일차 Git·되돌리기·백업 안전망은 넣지 않음(지시서 제약)
- PRD·tests·plan_setup·curriculum·slides·package.json 수정 안 함(범위 밖). 슬라이드는 다시 빌드하지 않음
- 태스크 수용 기준 4의 "e2e local"은 조정자 실행 몫으로 남김
- git 커밋·push 안 함
