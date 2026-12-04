# phase-09-task-02 handoff — day1 슬라이드 (LLM 기초 + 두 습관)

## 변경 파일
- `slides/content/day1.yaml`: 새 장 7장 추가. d1-s1 section 노트("학습 목표 두 개" → "세 개"), d1-s3 section 노트(1시간·두 습관 언급) 수정
- `slides/out/day1.pptx`: 다시 빌드(44장 → 51장). 09-01에서 남은 section 시간 불일치(16장 0.5·33장 1.5)도 함께 풀림
- `curriculum/curriculum.yaml`: day1 `links.slides` 7개 범위만 수정(시간·목표 그대로)
- `curriculum/curriculum.md`: `node curriculum/gen-curriculum.mjs`로 다시 생성(슬라이드 범위 7줄만 바뀜)
- `harness_setup/evidence/phase-09-task-02/`: 이 파일, `render/` 캡처
- 가이드 표: docs-site에 슬라이드 장 범위가 적힌 곳이 없어 수정 없음(grep 확인, consistency 통과)

## day1 장 수 변화와 새 장 목록
44장 → 51장(+7). 모두 `bullets` 레이아웃(글머리 3개, 24pt 이상), 모두 발표자 노트 있음. 새 code 장 없음.

| 새 장 | 차시 | 제목 | 큰 글씨(message) |
|---|---|---|---|
| 4 | d1-s1 | AI(LLM)는 어떻게 동작할까요 | "다음에 올 말"을 맞히는 기계예요. 휴대폰 자동완성처럼요 — 토큰 / 컨텍스트(책상 위 종이 양) / 환각→직접 눌러 확인 |
| 5 | d1-s1 | LLM의 짧은 역사 ① | 규칙으로 흉내 내던 챗봇 → 예를 보고 익히는 딥러닝 — 1966 ELIZA / 2012 딥러닝 / 2017.6 Transformer, 2018 GPT·BERT |
| 6 | d1-s1 | LLM의 짧은 역사 ② | 대화하는 ChatGPT → 직접 일하는 코딩 에이전트 — 2020.5 GPT-3, 2022.3 InstructGPT / 2022.11.30 ChatGPT, 2023.3.14 GPT-4·Claude / 2025.2 Claude Code 미리보기, 5.22 정식 |
| 22 | d1-s3 | 요청은 한 번에 하나씩 (원칙) | "이걸 어떻게 확인할지"를 한 줄로 쓸 수 없는 요청은 너무 커요 |
| 23 | d1-s3 | To-Do를 4단계로 나누면 | ① 추가만 → ② 완료 표시·삭제 → ③ 빈 칸 막기·중복 방지 → ④ 디자인 |
| 24 | d1-s3 | 대화가 길어지면 생기는 일 (증상) | AI가 나빠진 게 아니라 대화가 길어진 거예요 — 지시를 잊음 / 같은 곳 되돌림 / 요청 안 한 파일 수정 |
| 25 | d1-s3 | 작업 하나 = 대화 하나: 세 규칙 | 대화에만 있던 지시는 새 대화에서 사라져요. 그래서 파일로 남겨요 — /clear·새로 실행 / 상태 3줄 / CLAUDE.md |

- 연표는 가이드 홈 표에 있는 사실만 썼습니다(새 사실 없음). 소속·인물·매개변수 수는 노트에만, 가이드 문구 그대로.
- 원칙 장 큰 글씨는 한 줄에 맞추려고 가이드 문장 앞의 "보내기 전에"를 뺐습니다. 노트에 가이드 원문 전체("보내기 전에 '이걸 어떻게 확인할지'를 한 줄로 쓸 수 없는 요청은 너무 큽니다.")를 넣고 소리 내어 읽게 했습니다.
- 사람 피드백으로 다듬기는 작동 원리 장 노트와 연표 ②의 InstructGPT 줄로 다룹니다(글머리 3개 제한).
- 선택 시연(5분)은 25장 노트에 가이드 `::: details` 3단계 그대로 넣었습니다. 상태 3줄 예와 CLAUDE.md 규칙 예도 25장 노트에 있습니다.
- To-Do 실습 페이지와 ②③ 순서가 다르다는 안내는 23장 노트에 있습니다.
- 오리엔테이션 추가 장 수: 태스크 파일 수용 기준은 "1~2장", 조정자 지시는 "2~3장, 연표가 길면 두 장"이라 3장(원리 1 + 연표 2)으로 했습니다. 검증 때 이 차이를 판단해 주세요.

## 새 장 범위 표 (curriculum.yaml links.slides)
| 차시 | 전 | 후 |
|---|---|---|
| d1-s1 오리엔테이션 | 2-6 | 2-9 |
| d1-s2 환경 세팅 | 7-15 | 10-18 |
| d1-s3 프롬프트·AI 디버깅 | 16-20 | 19-27 |
| d1-s4 웹 기초 | 21-24 | 28-31 |
| d1-s5 로또 | 25-32 | 32-39 |
| d1-s6 To-Do | 33-40 | 40-47 |
| d1-s7 정리 | 41-44 | 48-51 |

## 검사 출력
- `.venv\Scripts\python.exe slides\build_slides.py day1` → `[build] day1: 51장 → slides/out/day1.pptx` (validate·넘침 어림 오류 0)
- `npm run lint` → `[lint] PASS`
- `npm run unit` → exit 0, `tests 227 / pass 227 / fail 0` (09-01 때 실패하던 consistency 1건 해결)
- `npm run unit:slides` → `[slides] PASS — 파일 5개: day1.pptx … day5.pptx`
- `npm run unit:slides:test` → `Ran 17 tests … OK`
- `MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site` → exit 0, `build complete`
- e2e: 지시대로 실행 안 함. git 커밋·push 안 함.

## 렌더
- 방식: `powershell -File slides/render.ps1 -Deck slides/out/day1.pptx`(전체 51장 → `slides/out/render/day1/`, gitignore) 후 바뀐 장만 복사
- 경로: `harness_setup/evidence/phase-09-task-02/render/`
  - `slide-02.png`(d1-s1 section), `slide-04~06.png`(LLM 3장), `slide-19.png`(d1-s3 section, 1시간), `slide-22~25.png`(두 습관 4장), `slide-40.png`(d1-s6 section, 1시간)
- 직접 본 결과: 새 7장 모두 글자 넘침 없음. 첫 렌더에서 22장 큰 글씨 끝 "요"가 둘째 줄로 넘어가고, 23·25장에서 번호 동그라미와 ①②가 겹쳐 보여 고친 뒤 다시 렌더했습니다.
- 참고(수정 안 함): 2장 section의 세 번째 목표 끝 "다", 19장 세 번째 목표 끝 "시작할 수 있다"가 둘째 줄로 넘어갑니다. 상자 안이라 넘침은 아니고, 목표 문구는 이 태스크에서 바꾸지 않기로 되어 있어 그대로 두었습니다.

## 하지 않은 것
- "오늘 배운 것"(정리 차시) 슬라이드에 두 습관을 넣지 않았습니다. 이번 수용 기준에 없고 글머리 3개가 이미 차 있습니다. 가이드 wrap-up에는 09-01에서 들어갔습니다.
- tests/*, plan_setup/*, 다른 덱 yaml은 수정하지 않았습니다.
