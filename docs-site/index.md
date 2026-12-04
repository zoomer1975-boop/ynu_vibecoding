---
title: "바이브코딩 실습 가이드"
---

# 바이브코딩 실습 가이드

영남대학교 바이브코딩 5일 과정의 실습 가이드입니다. 왼쪽 목록이나 위의 일차 탭에서 차시를 고르세요.

## 오리엔테이션·바이브코딩이란

**1일차 · 시작과 첫 웹앱** · 배정 시간 30분

### 학습 목표

- 바이브코딩이 무엇이고 5일 동안 무엇을 만드는지 말할 수 있다
- AI에게 말로 요청해 프로그램을 만드는 흐름을 이해한다
- AI(LLM)가 다음 말을 예측하는 방식으로 동작한다는 것과 짧은 역사를 말할 수 있다

### 바이브코딩이란?

코드를 직접 쓰는 대신, **만들고 싶은 것을 말로 설명**해요. AI(Claude Code)가 내 말을 듣고 코드를 써 주고, 우리는 결과를 보고 고쳐 달라고 다시 말해요. 코딩을 몰라도 오늘 바로 시작할 수 있어요.

결과를 확인하는 사람은 **우리**예요. 5일 내내 "만들었으면 직접 눌러 확인"이 기본이에요.

### AI(LLM)는 어떻게 동작할까요 {#how-llm-works}

우리가 5일 동안 함께 일할 Claude는 **LLM(대규모 언어 모델)** 이에요. 이름은 어렵지만 하는 일은 생각보다 단순해요. 원리를 조금 알면 "AI가 왜 이렇게 답하지?"가 훨씬 덜 답답해져요.

#### 1. "다음에 올 말"을 맞히는 기계예요

휴대폰 자판의 **자동완성**을 떠올려 보세요. "오늘 저녁"까지 치면 "뭐 먹지"를 추천해 주죠. LLM도 같은 일을 아주 크게 해요.

- 사람이 쓴 엄청나게 많은 글을 읽으며 "이 말 다음에는 보통 어떤 말이 오더라"를 익혀요.
- 답을 쓸 때는 **다음에 올 말을 하나 고르고, 그 말을 붙인 뒤 또 다음 말을 고르기**를 계속 되풀이해요.
- 그래서 같은 질문에도 답이 매번 조금씩 달라요. 가장 그럴듯한 말이 하나만 있는 게 아니니까요.

| 휴대폰 자동완성 | LLM |
|---|---|
| 내 문자 습관을 보고 배워요 | 세상의 아주 많은 글을 보고 배워요 |
| 다음 낱말 하나를 추천해요 | 다음 말을 고르고 또 고르며 긴 글을 써요 |
| 짧은 문장을 도와줘요 | 설명·요약·번역, 그리고 코드까지 써요 |

#### 2. 글을 "토큰" 조각으로 읽어요

LLM은 글을 글자 그대로 읽지 않고 **토큰**이라는 작은 조각으로 잘라서 읽어요. 낱말 하나가 토큰 하나일 때도 있고, 여러 조각으로 나뉠 때도 있어요. 사용량 한도나 "기억할 수 있는 길이"도 이 토큰 수로 세요. 지금은 "AI는 글을 조각 단위로 센다" 정도만 기억하면 돼요.

#### 3. 한 번에 기억하는 대화 길이에 한계가 있어요

LLM이 답을 쓸 때 볼 수 있는 글의 양을 **컨텍스트**라고 해요. 사람으로 치면 **책상 위에 펼쳐 둘 수 있는 종이의 양**이에요. 책상은 넓지만 끝이 있어요.

- 대화가 길어지면 책상이 꽉 차서, 앞에서 한 말을 놓치기 시작해요.
- "아까 한국어 주석 달라고 했잖아!" 같은 일이 생기는 이유예요. AI가 나빠진 게 아니라 **대화가 길어진 거예요.**
- 그래서 이 강의에서는 **작업 하나 = 대화 하나**로 일해요. 기능 하나가 끝나면 대화를 새로 시작해요([프롬프트·AI 디버깅 4절](/prompting/#one-task-one-chat)).

#### 4. 그럴듯하게 틀릴 수 있어요 (환각)

LLM은 "그럴듯한 다음 말"을 고르는 기계라서, **사실이 아닌 내용도 아주 자신 있게** 말할 때가 있어요. 이것을 **환각**이라고 불러요. 없는 기능을 있다고 하거나, 다 됐다고 했는데 실제로는 안 되는 경우가 생겨요.

::: warning 그래서 우리는 직접 확인해요
AI가 "완성했습니다"라고 해도 믿지 말고 **브라우저에서 직접 눌러 봐요.** 5일 내내 "만들었으면 직접 눌러 확인"을 기본으로 하는 이유예요.
:::

#### 5. 사람의 피드백으로 대화하듯 다듬었어요

글을 많이 읽기만 한 모델은 질문에 대답하기보다 "글을 이어 쓰기"를 해요. 그래서 만든 회사들은 **사람이 답을 보고 더 좋은 쪽을 골라 주는 훈련**을 더해서, 질문을 알아듣고 대화하듯 답하도록 다듬었어요. 오늘의 ChatGPT나 Claude가 친절하게 대답하는 건 이 과정 덕분이에요.

### LLM의 짧은 역사

컴퓨터와 말로 대화하려는 시도는 60년이 넘었어요. 큰 흐름만 표로 보면 이래요.

| 때 | 일어난 일 | 쉽게 말하면 |
|---|---|---|
| 1966년 | MIT의 요제프 바이첸바움이 대화 프로그램 **ELIZA**를 논문으로 발표 | 정해 둔 규칙대로 말을 돌려주는 초기 챗봇. 이해는 못 해도 사람들은 대화한다고 느꼈어요 |
| 2012년 | 딥러닝으로 사진 속 물체를 알아보는 논문(크리젭스키·수츠케버·힌턴)이 큰 성과 | 사람이 규칙을 짜는 대신, 컴퓨터가 많은 예를 보고 스스로 익히는 **딥러닝** 시대가 열렸어요 |
| 2017년 6월 | 논문 "**Attention Is All You Need**"가 **Transformer** 구조를 제안 | 문장 속 낱말들이 서로 어떤 관계인지 한꺼번에 살피는 방법. 오늘날 LLM의 뼈대예요 |
| 2018년 | OpenAI의 첫 **GPT**(6월), **BERT**(10월) | "먼저 많은 글을 읽히고, 그다음 일을 가르친다"는 방식이 자리 잡았어요 |
| 2020년 5월 | **GPT-3** 논문 발표(매개변수 1,750억 개) | 모델을 크게 키우자 예시 몇 개만 보여 줘도 새 일을 해내기 시작했어요 |
| 2022년 3월 | 사람 피드백으로 지시를 따르게 훈련한 **InstructGPT** 논문 | 위 5번 "사람의 피드백으로 다듬기"예요 |
| 2022년 11월 30일 | **ChatGPT** 공개 | 누구나 웹에서 AI와 대화하는 시대가 시작됐어요 |
| 2023년 3월 14일 | OpenAI **GPT-4**, Anthropic **Claude** 공개 | 같은 날 두 회사가 새 모델을 내놓았어요. 우리가 쓰는 Claude의 시작이에요 |
| 2025년 2월 24일 | **Claude Code** 연구용 미리보기 공개 | 대화창이 아니라 **터미널에서 직접 파일을 만들고 고치는** 코딩 에이전트예요 |
| 2025년 5월 22일 | **Claude Code** 정식 출시 | 이번 강의에서 5일 동안 쓰는 바로 그 도구예요 |

정리하면 이래요. **규칙으로 흉내 내던 챗봇 → 예를 보고 익히는 딥러닝 → Transformer와 GPT → 대화하는 ChatGPT → 직접 일하는 코딩 에이전트.** 우리는 이 흐름의 맨 끝에서, 말로 프로그램을 만드는 방법을 배워요.

### 5일 내내 반복할 3단계

1. **말하기** — 원하는 것을 구체적으로 말해요([좋은 요청 쓰는 법](/prompting/))
2. **확인하기** — 브라우저에서 직접 눌러 보고 확인해요
3. **다시 말하기** — 이상하면 무엇이 이상한지 다시 말해요. 실패가 아니라 정상 흐름이에요

### 5일 로드맵

| 일차 | 하는 일 |
|---|---|
| 1~2일차 | 로또·To-Do·두더지 잡기를 만들고 인터넷에 올려요 |
| 3일차 | 로그인과 데이터베이스로 랭킹과 저장을 붙이고, 🔒 자물쇠(RLS)를 배워요 |
| 4~5일차 | AI 디자인과 스킬을 배우고, 팀 서비스를 기획해 만들고 발표해요 |

### 막혀도 괜찮아요

- 이 가이드 사이트 하나에 5일치 실습이 모두 있어요. 왼쪽 목록이나 위의 일차 탭에서 차시를 고르세요.
- 실습마다 단계별 완성 코드(**체크포인트** 폴더)가 있어요. 막히면 체크포인트 폴더를 복사해 다음 단계로 합류해요.
- 이상하면 바로 손을 들어 알려 주세요. 다음 차시는 [환경 세팅](/setup/)이에요.

## 5일 전체 시간표

### 1일차 · 시작과 첫 웹앱 (6시간)

| 차시 | 시간 |
|---|---|
| [오리엔테이션·바이브코딩이란](/) | 30분 |
| [환경 세팅(VS Code, Git, Node.js, Claude Code CLI 설치·로그인, 터미널 기초)](/setup/) | 1시간 30분 |
| [프롬프트·AI 디버깅](/prompting/) | 1시간 |
| [웹 기초](/day1/web-basics) | 30분 |
| [로또](/day1/lotto) | 1시간 |
| [To-Do](/day1/todo) | 1시간 |
| [정리](/day1/wrap-up) | 30분 |

### 2일차 · 웹의 재료, 게임 만들기, 배포 (6시간)

| 차시 | 시간 |
|---|---|
| [웹의 세 가지 재료(HTML·CSS·JS)](/day2/html-css-js) | 2시간 |
| [두더지 잡기](/day2/mole) | 2시간 |
| [Git/GitHub](/day2/git-github) | 45분 |
| [배포](/day2/deploy) | 1시간 |
| [정리](/day2/wrap-up) | 15분 |

### 3일차 · 데이터베이스, 로그인, 보안 (6시간)

| 차시 | 시간 |
|---|---|
| [Supabase·DB 개념·보안](/day3/supabase-security) | 1시간 15분 |
| [Google OAuth](/day3/google-oauth) | 1시간 30분 |
| [게임 랭킹 저장](/day3/mole-ranking) | 1시간 15분 |
| [To-Do DB](/day3/todo-db) | 1시간 30분 |
| ["어떻게 검증할까?" 연결](/day3/verification) | 30분 |

### 4일차 · AI 디자인, 스킬, 팀 기획 (6시간)

| 차시 | 시간 |
|---|---|
| [AI 디자인](/day4/ai-design) | 1시간 30분 |
| [스킬·하네스·SDD/TDD 개념 + 하네스·Loop 시연](/day4/harness-concepts) | 1시간 |
| [플러그인 설치](/plugin/) | 30분 |
| [나만의 스킬 만들기](/skills/) | 45분 |
| [팀 구성 + IDEA](/capstone/idea) | 1시간 |
| [PRD](/capstone/prd) | 1시간 15분 |

### 5일차 · 설계, 구현, 발표 (6시간)

| 차시 | 시간 |
|---|---|
| [개발 언어 소개 + TRD](/capstone/trd) | 1시간 |
| [Plan](/capstone/plan) | 30분 |
| [구현](/capstone/build) | 3시간 |
| [발표](/capstone/presentation) | 1시간 30분 |

## 출처

이 페이지의 LLM 원리와 연표는 아래 공식 문서와 원 논문·발표문에서 확인했어요(2026-12-04 확인).

- 작동 원리
  - 토큰·컨텍스트 창·RLHF: Anthropic 문서 [Glossary](https://platform.claude.com/docs/en/about-claude/glossary), [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
  - 그럴듯하지만 틀린 답(환각)과 사람 피드백 훈련: OpenAI [Introducing ChatGPT](https://openai.com/index/chatgpt/)
- 연표
  - 1966 ELIZA: J. Weizenbaum, "ELIZA — A Computer Program for the Study of Natural Language Communication Between Man and Machine", *Communications of the ACM* 9(1), 1966. [DOI 10.1145/365153.365168](https://doi.org/10.1145/365153.365168), [논문 사본(UMBC)](https://courses.cs.umbc.edu/331/papers/eliza.html)
  - 2012 딥러닝 이미지 인식: Krizhevsky·Sutskever·Hinton, [ImageNet Classification with Deep Convolutional Neural Networks](https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html), NIPS 2012
  - 2017 Transformer: Vaswani 외, [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (arXiv 첫 제출 2017-06-12)
  - 2018 GPT: OpenAI [Improving language understanding with unsupervised learning](https://openai.com/index/language-unsupervised/) (2018-06-11)
  - 2018 BERT: Devlin 외, [BERT](https://arxiv.org/abs/1810.04805) (arXiv 첫 제출 2018-10-11)
  - 2020 GPT-3: Brown 외, [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (arXiv 첫 제출 2020-05-28)
  - 2022 InstructGPT: Ouyang 외, [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) (arXiv 2022-03-04)
  - 2022 ChatGPT: OpenAI [Introducing ChatGPT](https://openai.com/index/chatgpt/) (2022-11-30)
  - 2023 GPT-4: OpenAI [GPT-4](https://openai.com/index/gpt-4-research/) (2023-03-14)
  - 2023 Claude: Anthropic [Introducing Claude](https://www.anthropic.com/news/introducing-claude) (2023-03-14)
  - 2025 Claude Code 미리보기: Anthropic [Claude 3.7 Sonnet and Claude Code](https://www.anthropic.com/news/claude-3-7-sonnet) (2025-02-24)
  - 2025 Claude Code 정식 출시: Anthropic [Introducing Claude 4](https://www.anthropic.com/news/claude-4) (2025-05-22)
