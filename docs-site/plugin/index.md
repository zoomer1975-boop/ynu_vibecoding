---
title: "플러그인 설치"
---

# 플러그인 설치

**4일차 · AI 디자인, 스킬, 팀 기획** · 배정 시간 30분

## 학습 목표

- harness-loop-fullstack-kor 플러그인을 설치하고 설치됐는지 확인한다
- 설치가 실패했을 때 대처하는 법을 안다

**harness-loop-fullstack-kor**는 "이런 앱을 만들고 싶어"에서 출발해 아이디어(IDEA) → 요구(PRD) → 기술 결정(TRD) → 작업 계획(Plan)을 AI와 대화로 정리해 주는 한국어 스킬 묶음입니다. 팀 프로젝트 기획(4일차 오후)에 씁니다.

::: danger 하네스·Loop는 팀 실습에서 실행하지 마세요
이 플러그인의 **하네스(`harness-setup`)와 Loop(`loop-setup`)** 는 검사를 실제로 여러 번 돌리고 AI가 스스로 구현을 반복하기 때문에 **사용량 한도를 매우 빨리 씁니다.** Pro 계정은 한 번 돌리면 그날 실습을 이어 가지 못할 수 있습니다.

- 팀 실습에서는 **IDEA → PRD → TRD → Plan까지만** 씁니다.
- AI가 "하네스를 준비할까요?", "루프로 진행할까요?"라고 물으면 **"아니, 여기서 멈춰"** 라고 답합니다.
- 하네스와 Loop는 강사 시연으로만 봅니다.
:::

## 준비물

- [환경 세팅](/setup/)을 마쳐 `git --version`과 `claude --version`이 나와야 합니다. **Git이 없으면 플러그인 등록이 실패합니다.**
- 팀 프로젝트 폴더. 플러그인은 Git 저장소 폴더에서 쓰는 것을 전제로 하므로, 빈 폴더라면 `git init`을 한 번 실행합니다.

```powershell
mkdir C:\vibe\team
cd C:\vibe\team
git init
```

## 1. 마켓플레이스 등록

1. 팀 프로젝트 폴더에서 Claude Code를 엽니다.

```powershell
claude
```

2. Claude Code 입력 칸에 아래 명령을 붙여 넣고 `Enter`. 플러그인을 내려받을 "가게(마켓플레이스)"를 등록하는 단계입니다.

```text
/plugin marketplace add GangJaeYu/harness_loop_full_korean
```

3. 등록됐다는 문구가 나오면 다음 단계로 갑니다.

<!-- 캡처: 마켓플레이스 등록 성공 문구 -->

## 2. 플러그인 설치

1. 이어서 아래 명령을 입력합니다.

```text
/plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor
```

2. 바로 설치되지 않고 **설치 범위를 고르는 화면**이 열립니다. 화살표 키로 고르고 `Enter`.
   - **사용자(user) 범위**를 권장합니다. 내 노트북의 모든 폴더에서 쓸 수 있습니다.
   - 프로젝트 범위는 지금 폴더에서만 쓰입니다. 팀 저장소를 같이 쓰는 경우가 아니면 고르지 않습니다.
3. 설치가 끝나면 `/exit`로 Claude Code를 닫고 `claude`로 다시 엽니다. 다시 열어야 새 스킬이 확실히 불러와집니다.

<!-- 캡처: /plugin install 후 열리는 설치 범위 선택 화면 -->

::: tip 터미널에서 설치하는 방법
Claude Code 밖, PowerShell에서도 같은 일을 할 수 있습니다.

```powershell
claude plugin marketplace add GangJaeYu/harness_loop_full_korean
claude plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor
```
:::

## 3. 설치 확인

PowerShell에서 실행합니다.

```powershell
claude plugin list
```

목록에 아래처럼 보이면 성공입니다(버전 숫자는 달라도 됩니다).

```text
❯ harness-loop-fullstack-kor@harness-loop-fullstack-kor
  Version: 2.2.4
  Scope: user
  Status: ✔ enabled
```

Claude Code 안에서는 `/harness-loop-fullstack-kor:`까지 입력하면 쓸 수 있는 스킬 목록이 자동 완성으로 보입니다.

<!-- 캡처: /harness-loop-fullstack-kor: 자동 완성 목록 -->

## 4. 팀이 쓰는 흐름

스킬 이름을 직접 불러 쓰는 것이 가장 확실합니다. 스킬마다 문서 하나를 만들고, **단계가 끝날 때마다 결과를 보고하고 다음으로 갈지 묻습니다.** 내용을 읽고 고칠 점을 말하거나, 괜찮으면 "좋아, 다음 단계로 진행해"라고 답합니다.

| 순서 | 스킬 | 만들어지는 것 | 하는 일 |
|---|---|---|---|
| 1 | `idea-brainstorm` | `docs/IDEA.md` | 막연한 아이디어를 질문·선택지로 좁힘 |
| 2 | `prd-generator` | `docs/PRD.md` | 기능 목록과 완료 기준 정리 |
| 3 | `trd-generator` | `docs/TRD.md` | 어떤 기술로 만들지 결정 |
| 4 | `plan-generator` | `plan_setup/` | 작업을 작게 나눈 계획 |
| ✋ | `harness-setup`, `loop-setup` | — | **팀 실습에서는 실행하지 않음**(한도 소진) |

### 호출 예시

1단계 아이디어:

```text
/harness-loop-fullstack-kor:idea-brainstorm 우리 과 학생들이 쓰는 스터디 모임 출석 체크 웹앱을 만들고 싶어
```

AI가 후보 기능을 펼쳐 보이고 질문을 몇 개씩 합니다. 팀원과 상의해서 답합니다. 끝나면 `docs/IDEA.md`를 보여 주고 PRD로 넘어갈지 묻습니다.

2단계 요구:

```text
/harness-loop-fullstack-kor:prd-generator docs/IDEA.md를 바탕으로 PRD를 써 줘
```

3단계 기술 결정:

```text
/harness-loop-fullstack-kor:trd-generator docs/PRD.md 기준으로 기술 결정을 정리해 줘. HTML/CSS/JS와 Supabase로 만들고 싶어
```

4단계 계획:

```text
/harness-loop-fullstack-kor:plan-generator PRD와 TRD로 작업 계획을 세워 줘. 하네스와 루프는 만들지 말고 계획까지만 해 줘
```

::: tip 보고받고 확인하는 방식
- AI는 단계마다 멈춰서 "이 내용으로 다음 단계로 갈까요?"라고 묻습니다. 그냥 넘기지 말고 문서를 열어 팀원과 함께 읽습니다.
- "단계별 확인 없이 진행해"라고 말하면 확인을 건너뛰고 끝까지 가려고 합니다. **팀 실습에서는 이렇게 말하지 않습니다.**
:::

## 설치가 안 될 때 {#plugin-trouble}

| 이런 증상 | 해결 |
|---|---|
| `/plugin marketplace add`가 실패함 | `git --version`부터 확인합니다. Git이 없으면 [환경 세팅](/setup/) 1번을 설치하고 PowerShell·Claude Code를 다시 엽니다 |
| 등록은 됐는데 `/plugin install`이 플러그인을 못 찾음 | 마켓플레이스를 지웠다가 다시 등록합니다(아래 명령) |
| 설치했는데 `/harness-loop-fullstack-kor:` 자동 완성이 안 나옴 | Claude Code를 `/exit`로 닫고 다시 엽니다. `claude plugin list`에서 `Status`가 `disabled`면 `claude plugin enable harness-loop-fullstack-kor@harness-loop-fullstack-kor` |
| 학교 네트워크에서 GitHub 접속이 막힘 | 휴대폰 테더링 등 다른 네트워크로 다시 시도합니다. 그래도 안 되면 강사에게 |
| 위 방법이 모두 안 됨 | 아래 "플러그인 없이 쓰기"로 진행합니다 |

### 마켓플레이스 다시 등록

Claude Code 안에서 차례로 입력합니다.

```text
/plugin marketplace remove harness-loop-fullstack-kor
/plugin marketplace add GangJaeYu/harness_loop_full_korean
/plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor
```

### 플러그인 없이 쓰기

스킬 파일을 프로젝트 폴더 안에 직접 받아 두고, Claude Code가 읽도록 알려 주는 방법입니다.

1. 팀 프로젝트 폴더(이미 `git init`한 폴더)의 PowerShell에서 실행합니다.

```powershell
git submodule add https://github.com/GangJaeYu/harness_loop_full_korean .agent-skills
```

2. 프로젝트 폴더의 `CLAUDE.md` 파일(없으면 새로 만듦)에 아래 한 줄을 넣고 저장합니다.

```markdown
스킬 색인: .agent-skills/AGENTS.md 를 읽고, 해당하는 스킬의 SKILL.md 를 읽어 따른다.
```

3. `claude`를 다시 열고 스킬 이름을 말로 부릅니다. 이 방식에서는 `/harness-loop-fullstack-kor:…` 명령이 없으므로 이렇게 요청합니다.

```text
idea-brainstorm 스킬로 스터디 모임 출석 체크 웹앱 아이디어를 정리해 줘
```

::: info 미검증
설치 범위 선택 화면의 정확한 문구와 Git이 없을 때의 오류 문구는 강의 전 리허설(깨끗한 Windows 계정)에서 캡처해 채웁니다. 표에 없는 오류는 **오류 문구 전체를 캡처해 강사에게** 보여 주세요.
:::

## 다 했는지 확인

- [ ] `claude plugin list`에 `harness-loop-fullstack-kor`가 `enabled`로 보인다
- [ ] `/harness-loop-fullstack-kor:idea-brainstorm`을 불러 AI가 질문을 시작했다
- [ ] 하네스·Loop를 팀 실습에서 실행하지 않는 이유를 말할 수 있다
