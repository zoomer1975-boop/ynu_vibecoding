<!-- 자동 생성 파일: curriculum/curriculum.yaml을 고친 뒤 `node curriculum/gen-curriculum.mjs`로 다시 만든다. 직접 고치지 않는다. -->

# 바이브코딩 5일 강의 시간표

하루 6시간, 5일 총 30시간. 시각 배치는 강사가 정한다.

## 1일차 — 시작과 첫 웹앱 (합계 6시간)

| 차시 | 시간 | 학습 목표 | 연결 산출물 |
|---|---|---|---|
| 1. 오리엔테이션·바이브코딩이란 | 0.5시간 | • 바이브코딩이 무엇이고 5일 동안 무엇을 만드는지 말할 수 있다<br>• AI에게 말로 요청해 프로그램을 만드는 흐름을 이해한다<br>• AI(LLM)가 다음 말을 예측하는 방식으로 동작한다는 것과 짧은 역사를 말할 수 있다 | 슬라이드 `day1.pptx` 2-9장<br>가이드 `/` |
| 2. 환경 세팅(VS Code, Git, Node.js, Claude Code CLI 설치·로그인, 터미널 기초) | 1.5시간 | • 내 노트북에 VS Code, Git, Node.js, Claude Code CLI를 설치하고 로그인한다<br>• 터미널에서 폴더를 이동하고 프로그램을 실행하고 멈출 수 있다 | 슬라이드 `day1.pptx` 10-18장<br>가이드 `/setup/` |
| 3. 프롬프트·AI 디버깅 | 1시간 | • 원하는 결과가 잘 나오도록 구체적으로, 기능 하나씩 나눠 요청할 수 있다<br>• 오류 메시지나 화면 캡처를 AI에게 넘겨 고치고, 사용량 한도와 되돌리기를 안다<br>• 대화가 길어지면 AI가 앞 내용을 잊는다는 것을 알고, 작업 단위로 대화를 새로 시작할 수 있다 | 슬라이드 `day1.pptx` 19-27장<br>가이드 `/prompting/` |
| 4. 웹 기초 | 0.5시간 | • 웹페이지가 HTML(내용), CSS(모양), JS(동작)로 이루어진다는 것을 안다<br>• 내가 만든 파일을 브라우저로 열어 볼 수 있다 | 슬라이드 `day1.pptx` 28-31장<br>가이드 `/day1/web-basics` |
| 5. 로또 | 1시간 | • Claude Code에 요청해 버튼을 누르면 번호 6개를 뽑는 로또 추첨기를 만든다<br>• 번호가 겹치지 않고 1~45 안에서 나오는지 직접 확인한다 | 슬라이드 `day1.pptx` 32-39장<br>가이드 `/day1/lotto`<br>예제 `examples/01-lotto` |
| 6. To-Do | 1시간 | • 할 일을 추가하고 완료 표시하고 지우는 To-Do 앱을 만든다<br>• 빈 칸을 입력하면 추가되지 않도록 AI에게 고쳐 달라고 요청할 수 있다 | 슬라이드 `day1.pptx` 40-47장<br>가이드 `/day1/todo`<br>예제 `examples/02-todo` |
| 7. 정리 | 0.5시간 | • 오늘 만든 두 앱과 막혔던 점을 돌아보고 체크포인트로 합류하는 법을 안다 | 슬라이드 `day1.pptx` 48-51장<br>가이드 `/day1/wrap-up` |

## 2일차 — 웹의 재료, 게임 만들기, 배포 (합계 6시간)

| 차시 | 시간 | 학습 목표 | 연결 산출물 |
|---|---|---|---|
| 1. 웹의 세 가지 재료(HTML·CSS·JS) | 2시간 | • 웹페이지가 HTML(뼈대), CSS(옷), JS(동작) 세 가지 재료로 만들어진다는 것을 비유로 설명할 수 있다<br>• 글자, 색, 버튼 동작을 바꿔 달라고 AI에게 요청하고 결과를 화면에서 확인할 수 있다 | 슬라이드 `day2.pptx` 2-13장<br>가이드 `/day2/html-css-js`<br>예제 `examples/01-lotto`<br>예제 `examples/02-todo` |
| 2. 두더지 잡기 | 2시간 | • 30초 동안 두더지를 클릭해 점수를 얻는 게임을 만든다<br>• 캐릭터 바꾸기, 속도 올리기 같은 응용을 AI에게 요청해 적용한다 | 슬라이드 `day2.pptx` 14-24장<br>가이드 `/day2/mole`<br>예제 `examples/03-mole` |
| 3. Git/GitHub | 0.75시간 | • 작업을 커밋으로 저장하고 GitHub에 올릴 수 있다<br>• 망가졌을 때 이전 커밋으로 되돌리는 법을 안다 | 슬라이드 `day2.pptx` 25-29장<br>가이드 `/day2/git-github` |
| 4. 배포 | 1시간 | • 내가 만든 앱을 배포해 인터넷 주소로 열 수 있다<br>• 배포 주소를 휴대폰 브라우저에서 열어 확인한다 | 슬라이드 `day2.pptx` 30-36장<br>가이드 `/day2/deploy` |
| 5. 정리 | 0.25시간 | • 오늘 만든 게임과 배포 주소를 확인하고 막힌 점을 정리한다 | 슬라이드 `day2.pptx` 37-39장<br>가이드 `/day2/wrap-up` |

## 3일차 — 데이터베이스, 로그인, 보안 (합계 6시간)

| 차시 | 시간 | 학습 목표 | 연결 산출물 |
|---|---|---|---|
| 1. Supabase·DB 개념·보안 | 1.25시간 | • 데이터베이스와 테이블이 무엇인지, 공개 키와 비밀 키가 어떻게 다른지 안다<br>• RLS(자물쇠)가 꺼진 테이블은 공개 키만 있으면 누구나 읽고 지울 수 있다는 것을 시연으로 확인한다<br>• 사람이 챙길 보안 3가지(비밀 키 붙여 넣지 않기, AI에게 RLS 켜 달라고 말하기, 대시보드 경고 확인)를 말할 수 있다 | 슬라이드 `day3.pptx` 2-18장<br>가이드 `/day3/supabase-security` |
| 2. Google OAuth | 1.5시간 | • Google 계정으로 로그인하고 로그아웃하는 기능을 붙인다<br>• 로그인한 사람의 이름을 화면에 보여 준다 | 슬라이드 `day3.pptx` 19-28장<br>가이드 `/day3/google-oauth` |
| 3. 게임 랭킹 저장 | 1.25시간 | • 로그인한 사용자의 두더지 잡기 점수를 저장하고 상위 10명 랭킹을 보여 준다<br>• 다른 사람의 기록은 고치거나 지울 수 없는지 자물쇠 점검으로 확인한다 | 슬라이드 `day3.pptx` 29-38장<br>가이드 `/day3/mole-ranking`<br>예제 `examples/05-mole-ranking` |
| 4. To-Do DB | 1.5시간 | • 할 일을 DB에 저장해 새로고침하거나 다시 로그인해도 남게 한다<br>• 내 할 일이 다른 사람에게 보이지 않는지 자물쇠 점검으로 확인한다 | 슬라이드 `day3.pptx` 39-47장<br>가이드 `/day3/todo-db`<br>예제 `examples/04-todo-db` |
| 5. "어떻게 검증할까?" 연결 | 0.5시간 | • AI가 만든 코드가 맞는지 어떻게 확인할지 스스로 질문해 본다 | 슬라이드 `day3.pptx` 48-52장<br>가이드 `/day3/verification` |

## 4일차 — AI 디자인, 스킬, 팀 기획 (합계 6시간)

| 차시 | 시간 | 학습 목표 | 연결 산출물 |
|---|---|---|---|
| 1. AI 디자인 | 1.5시간 | • Claude Design으로 To-Do 앱의 새 디자인을 만들고 Claude Code로 적용한다<br>• 디자인을 바꾼 뒤에도 기존 기능이 그대로 되는지 확인한다 | 슬라이드 `day4.pptx` 2-15장<br>가이드 `/day4/ai-design`<br>예제 `examples/06-todo-redesign` |
| 2. 스킬·하네스·SDD/TDD 개념 + 하네스·Loop 시연 | 1시간 | • 스킬, 하네스, 스펙 주도 개발(SDD), 테스트 주도 개발(TDD)이 무엇이고 서로 어떻게 이어지는지 말할 수 있다<br>• 검사가 실패했다가 고쳐서 통과하는 시연을 보고 검증의 쓸모를 이해한다<br>• 하네스와 Loop가 사용량 한도를 빨리 쓴다는 점을 안다 | 슬라이드 `day4.pptx` 16-27장<br>가이드 `/day4/harness-concepts` |
| 3. 플러그인 설치 | 0.5시간 | • harness-loop-fullstack-kor 플러그인을 설치하고 설치됐는지 확인한다<br>• 설치가 실패했을 때 대처하는 법을 안다 | 슬라이드 `day4.pptx` 28-35장<br>가이드 `/plugin/` |
| 4. 나만의 스킬 만들기 | 0.75시간 | • 우리 팀 규칙을 담은 스킬을 하나 만들고 Claude Code에서 불러 쓴다<br>• 스킬이 있을 때와 없을 때 결과가 어떻게 다른지 비교한다 | 슬라이드 `day4.pptx` 36-44장<br>가이드 `/skills/`<br>예제 `examples/07-skill-sample` |
| 5. 팀 구성 + IDEA | 1시간 | • 팀을 짜고 드라이버·기획·디자인·테스트·발표 역할을 나눈다<br>• 크기 제한 규칙 안에서 주제를 골라 IDEA 문서를 만든다 | 슬라이드 `day4.pptx` 45-53장<br>가이드 `/capstone/idea`<br>예제 `examples/capstone/rolling-paper`<br>예제 `examples/capstone/quiz-ranking` |
| 6. PRD | 1.25시간 | • 우리 앱이 해야 할 일과 완료 기준을 PRD 문서로 정리한다<br>• 모든 테이블 자물쇠 잠금(RLS)을 수용 기준에 넣는다 | 슬라이드 `day4.pptx` 54-60장<br>가이드 `/capstone/prd`<br>예제 `examples/capstone/rolling-paper`<br>예제 `examples/capstone/quiz-ranking` |

## 5일차 — 설계, 구현, 발표 (합계 6시간)

| 차시 | 시간 | 학습 목표 | 연결 산출물 |
|---|---|---|---|
| 1. 개발 언어 소개 + TRD | 1시간 | • 대표 개발 언어가 각각 어디에 쓰이는지 안다<br>• 우리 프로젝트에 맞는 기술을 골라 TRD 문서로 정리한다 | 슬라이드 `day5.pptx` 2-13장<br>가이드 `/capstone/trd`<br>예제 `examples/capstone/rolling-paper`<br>예제 `examples/capstone/quiz-ranking` |
| 2. Plan | 0.5시간 | • 만들 일을 작은 단계로 나눠 Plan 문서를 만든다 | 슬라이드 `day5.pptx` 14-17장<br>가이드 `/capstone/plan`<br>예제 `examples/capstone/rolling-paper`<br>예제 `examples/capstone/quiz-ranking` |
| 3. 구현 | 3시간 | • 문서를 보며 바이브코딩으로 팀 앱을 만들고 배포한다<br>• 드라이버를 교대하며 역할대로 함께 작업한다<br>• 발표 전에 모든 테이블의 자물쇠가 잠겼는지 점검한다 | 슬라이드 `day5.pptx` 18-26장<br>가이드 `/capstone/build`<br>예제 `examples/capstone/rolling-paper`<br>예제 `examples/capstone/quiz-ranking` |
| 4. 발표 | 1.5시간 | • 배포 주소로 팀 앱을 정해진 발표 시간 안에 시연하고 설명한다<br>• 다른 팀의 발표를 보고 배운 점을 나눈다 | 슬라이드 `day5.pptx` 27-33장<br>가이드 `/capstone/presentation` |
