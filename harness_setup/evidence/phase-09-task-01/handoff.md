# phase-09-task-01 handoff (워커, 2026-12-04)

## 변경 파일

| 파일 | 한 줄 요약 |
|---|---|
| curriculum/curriculum.yaml | d1-s3 1.0시간·목표 3개(PRD 추가 2 문구 그대로), d1-s6 1.0시간, d1-s1 목표 1개 추가. links.slides는 그대로 |
| curriculum/curriculum.md | `node curriculum/gen-curriculum.mjs`로 다시 생성 |
| docs-site/index.md | 학습 목표 3개, 5일 시간표(프롬프트 1시간·To-Do 1시간), 오리엔테이션에 "AI(LLM)는 어떻게 동작할까요 {#how-llm-works}"(다음 말 예측·자동완성 비유 표·토큰·컨텍스트·환각·사람 피드백)와 "LLM의 짧은 역사" 연표(10행), 페이지 끝 "출처" 절 |
| docs-site/prompting/index.md | 시간 줄 1시간·목표 3개. 새 3절 "요청은 한 번에 하나씩 {#one-request-at-a-time}", 4절 "작업 하나 = 대화 하나 {#one-task-one-chat}", 뒤 절 5~8로 밀림. 7절 "아끼는 요령"의 "요청을 묶습니다"를 쪼개기와 어긋나지 않게 고치고 `/clear` 요령 1줄 추가 |
| docs-site/day1/todo.md | 시간 줄 1시간, 단계 표 15·15·15·15분(=60분), 4단계 쪼개기 연결 1줄, `::: info` "STEP 하나가 끝나면 대화를 새로" 상자. STEP 프롬프트·기대 결과·캡처·체크포인트·막혔나요 4개 그대로 |
| docs-site/day1/wrap-up.md | "오늘 배운 것" 표에 두 습관 1행씩(요청은 한 번에 하나씩 / 작업 하나 = 대화 하나) |

## 1일차 합계표

| 차시 | 전 | 후 |
|---|---|---|
| d1-s1 오리엔테이션·바이브코딩이란 | 0.5 | 0.5 |
| d1-s2 환경 세팅 | 1.5 | 1.5 |
| d1-s3 프롬프트·AI 디버깅 | 0.5 | **1.0** |
| d1-s4 웹 기초 | 0.5 | 0.5 |
| d1-s5 로또 | 1 | 1 |
| d1-s6 To-Do | 1.5 | **1.0** |
| d1-s7 정리 | 0.5 | 0.5 |
| 합계 | 6 | **6** |

## 사실 확인 출처 (2026-12-04, 페이지를 직접 열어 확인)

| 사실 | 출처 | 확인 내용 |
|---|---|---|
| ELIZA 1966 | doi.org/10.1145/365153.365168 (ACM DL은 403), courses.cs.umbc.edu/331/papers/eliza.html | CACM 9(1), 1966-01 서지. ACM 페이지 본문은 자동 조회 불가(403) → 서지 레코드·논문 사본으로 확인 |
| 2012 딥러닝 이미지 인식 | papers.nips.cc …c399862d… | Krizhevsky·Sutskever·Hinton, NIPS 2012 |
| 2017 Transformer | arxiv.org/abs/1706.03762 | 2017-06-12 첫 제출, "the Transformer" 제안 |
| 2018 GPT | openai.com/index/language-unsupervised/ | 2018-06-11 |
| 2018 BERT | arxiv.org/abs/1810.04805 | 2018-10-11 첫 제출 |
| 2020 GPT-3 | arxiv.org/abs/2005.14165 | 2020-05-28, 175 billion parameters |
| 2022 InstructGPT | arxiv.org/abs/2203.02155 | 2022-03-04, human feedback |
| 2022 ChatGPT | openai.com/index/chatgpt/ | 2022-11-30, RLHF, "plausible-sounding but incorrect" |
| 2023 GPT-4 | openai.com/index/gpt-4-research/ | 2023-03-14 |
| 2023 Claude | anthropic.com/news/introducing-claude | 2023-03-14 |
| 2025 Claude Code 미리보기 | anthropic.com/news/claude-3-7-sonnet | 2025-02-24, limited research preview, terminal |
| 2025 Claude Code 정식 | anthropic.com/news/claude-4 | 2025-05-22 "generally available" |
| 토큰·컨텍스트·RLHF | platform.claude.com glossary, context-windows | 정의 확인 |
| `/clear` 작업 사이 | code.claude.com/docs/en/costs | "Clear between tasks" |
| CLAUDE.md 매 세션 읽음 | code.claude.com/docs/en/memory | "reads them at the start of every session" |

뺀 것(확인 못 함·불필요): Transformer·BERT의 소속(구글) — arXiv 페이지에 소속이 안 보여 뺐음. "AlexNet" 이름 — 논문 페이지에 없어 저자명으로 씀. GitHub Copilot 2021 — 공식 블로그가 다른 도메인으로 리다이렉트돼 확인하지 않아 연표에서 뺐음. 토큰당 글자 수 같은 숫자는 모델마다 달라 쓰지 않음.

## 검사 출력

- `node curriculum/gen-curriculum.mjs` → `생성: …\curriculum\curriculum.md`
- `npm run lint` → `[lint] PASS`
- `npm run unit` → tests 227, pass 226, **fail 1**
  - 실패: `consistency.test.mjs` "슬라이드: … section 장 … 시간" — `day1 16장 시간 '0.5시간' !== '1시간'`
- `npm run unit:slides` → **FAIL**: `day1.pptx 16장: d1-s3 '0.5시간' ≠ 1.0시간`, `33장: d1-s6 '1.5시간' ≠ 1.0시간`
- `npm run unit:slides:test` → 17 tests OK
- 로컬 빌드(`MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site`) → exit 0, dead link 0. dist에 `id="how-llm-works"`, `id="one-request-at-a-time"`, `id="one-task-one-chat"` 확인. 렌더된 HTML에 깨진 `**` 0개(표 안 굵게 1곳 고침)
- e2e: 지시대로 실행 안 함(조정자 담당)

### 두 실패의 원인과 해결안 (조정자 판단 필요)

section 장의 "N시간" 글자는 빌드할 때 curriculum.yaml에서 읽어 pptx에 굽습니다. yaml 시간을 바꿨으니 `slides/out/day1.pptx`를 다시 빌드해야 맞습니다. 장 범위는 그대로이므로 내용 변경 없이 다시 빌드만 해도 풀립니다.
- 임시 폴더에 day1을 빌드해 확인: section 장 시간 2장 0.5, 7장 1.5, **16장 1시간**, 21장 0.5, 25장 1시간, **33장 1시간**, 41장 0.5. validate 오류 0
- 해결: `.venv\Scripts\python.exe slides\build_slides.py day1` (slides/* 수정 금지라 하지 않음). 09-02에서 슬라이드를 고치며 다시 빌드하면 함께 풀립니다.
- 참고: `slides/out/~$day1.pptx`(PowerPoint 잠금 파일)가 미추적으로 있습니다. day1.pptx가 PowerPoint에 열려 있으면 다시 빌드가 실패할 수 있습니다.

## 하지 않은 것과 이유

- 1일차에 Git·되돌리기·백업 안전망을 새로 넣지 않음(지시서 제약). prompting의 기존 6절 "되돌리기"는 그대로 두고 번호만 밀었음
- To-Do 실습의 STEP 순서는 바꾸지 않음: 체크포인트 폴더(`examples/02-todo/step-1~3`)와 캡처가 지금 순서(빈 칸 막기 → 완료·삭제)에 묶여 있음. 대신 prompting 3절 표는 PRD 순서(추가 → 완료·삭제 → 빈 칸·중복 → 디자인)를 따르고, 두 페이지에 "순서는 달라도 원칙은 같다"는 한 줄을 넣음
- "중복 방지"는 To-Do 앱 기능에 맞춰 "한글 엔터로 같은 줄이 두 번 들어가지 않기"로 풀어 씀(앱에 같은 글자 중복 금지 기능은 없음, 기능 수용 기준 유지)
- slides/*, tests/*, instructor/checklist.md, docs/PRD·TRD 수정 안 함(범위 밖). 강사 체크리스트의 리허설 2항목("대화 끊기 시연 5분", "CLAUDE.md 규칙이 새 대화에서도 지켜짐")은 아직 없음 → 조정자/다른 태스크
- 선택 시연(5분)은 prompting 4절 안 `::: details 강사용 선택 시연(5분)`에 넣음(강사 표시라 NFR-009 검사 제외 영역)
- git 커밋·push, e2e 실행 안 함

## 슬라이드(09-02)가 따라야 할 문구 요점

- 시간: d1-s3 section 장 "1시간", d1-s6 "1시간"(yaml에서 자동)
- 오리엔테이션(2~6장 범위): "다음에 올 말을 맞히는 기계(휴대폰 자동완성)", "토큰 조각으로 읽음", "컨텍스트 = 책상 위 종이 양, 끝이 있음", "그럴듯하게 틀릴 수 있다(환각) → 직접 눌러 확인", "사람 피드백으로 대화하듯 다듬음". 연표: 1966 ELIZA → 2012 딥러닝 → 2017.6 Transformer("Attention Is All You Need") → 2018 GPT·BERT → 2020.5 GPT-3 → 2022.11.30 ChatGPT → 2023.3.14 GPT-4·Claude → 2025.2.24 Claude Code 미리보기 → 2025.5.22 정식. 소속·숫자는 위 표에 확인된 것만
- 원칙 장: "요청은 한 번에 하나씩" + 판단 기준 "보내기 전에 '이걸 어떻게 확인할지'를 한 줄로 쓸 수 없는 요청은 너무 크다"
- To-Do 4단계 장: ① 추가만 ② 완료 표시·삭제 ③ 빈 칸 막기·중복 방지 ④ 디자인, 단계마다 화면 확인
- 증상 장: 이미 한 지시를 잊는다 / 같은 곳을 계속 되돌린다 / 요청하지 않은 파일을 고친다 → "AI가 나빠진 게 아니라 대화가 길어진 것"
- 세 규칙 장: ① 기능 하나 확인 뒤 `/clear` 또는 새 세션 ② 새 대화 첫 줄 상태 3줄(만든 것 / 하려는 것 / 지금 파일) ③ 지킬 규칙은 `CLAUDE.md`. 주의 "대화에만 있던 지시는 새 대화에서 사라진다 → 그래서 파일로 남긴다", 4일차 스킬·하네스로 이어짐
- 가이드 앵커: `/#how-llm-works`, `/prompting/#one-request-at-a-time`, `/prompting/#one-task-one-chat`. 슬라이드 노트의 "/prompting/ 2절"(day1.yaml 220줄)은 번호가 그대로라 유효
