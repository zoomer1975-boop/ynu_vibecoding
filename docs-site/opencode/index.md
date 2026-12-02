---
title: "opencode(한도 소진 시 보조 도구)"
---

# opencode(한도 소진 시 보조 도구)

Claude Pro 사용량 한도에 걸렸을 때 실습을 이어 가는 **보조 도구**입니다. 기본 도구는 언제나 Claude Code이고, opencode는 한도가 풀릴 때까지만 씁니다.

::: warning 이 페이지는 자주 바뀝니다
opencode의 설치 방법과 무료 모델 목록은 자주 바뀝니다. 이 안내는 **2026-12-02**에 공식 문서로 확인한 내용입니다. 화면이 이 안내와 다르면 강사에게 알려 주세요.
:::

::: danger 개인정보와 비밀 키를 넣지 마세요
opencode의 무료 모델 중 일부는 **입력한 내용을 학습에 쓸 수 있습니다.** 아래 내용은 opencode에 붙여 넣거나 파일로 열어 주지 마세요.

- 이름, 전화번호, 학번, 이메일 같은 개인정보
- 비밀번호, 로그인 코드, `service_role` 같은 **비밀 키**와 `.env` 파일
- 남에게 보여 주면 안 되는 과제·회사 자료

연습용 앱 코드(로또, To-Do, 두더지 게임)만 다룹니다.
:::

## opencode로 하는 것, 하지 않는 것

| 한다 | 하지 않는다 |
|---|---|
| 한도가 풀릴 때까지 실습 코드 만들기·고치기 | 스킬, 하네스, Loop, 플러그인(4일차 내용은 Claude Code에서만) |
| 오류 문구를 넘겨 고치기 | 개인정보·비밀 키가 들어간 작업 |

## 1. 설치 (Windows)

1. [opencode.ai/download](https://opencode.ai/download)에서 Windows 데스크톱 앱 `opencode-desktop-win-x64.exe`(베타)를 내려받아 실행합니다.
2. 데스크톱 앱이 안 맞으면 GitHub 릴리스(`anomalyco/opencode`)의 `opencode-windows-x64.zip`을 풀고, 그 폴더의 터미널에서 `opencode`를 실행합니다.

설치가 막히면 강사에게 알려 주세요.

## 2. 무료 모델 고르기

1. opencode에서 실습 폴더(예: `C:\vibe\lotto`)를 엽니다.
2. 입력 칸에 `/models`를 입력하고, 이름에 **Free**가 붙은 모델을 고릅니다. 목록은 자주 바뀌니 이름이 달라도 Free가 붙은 것을 고르면 됩니다.

::: info 미확인
카드나 결제 정보를 요구하면 **입력하지 말고** 강사에게 알려 주세요. 그 경우에는 체크포인트 폴더로 이어 갑니다([환경 세팅 → 한도에 걸렸을 때](/setup/#usage-limit)).
:::

## 3. 이어 쓰는 법

Claude Code에서 하던 요청을 그대로 이어서 보냅니다. opencode는 앞의 대화를 모르므로 처음 한 번은 상황을 알려 줍니다.

```text
이 폴더는 로또 번호 추첨 웹페이지야. index.html, style.css, script.js가 있어.
지금까지 번호 6개 뽑기까지 만들었고, 다음으로 뽑은 번호를 크기순으로 정렬해서 보여 주고 싶어.
파일을 읽고 필요한 부분만 고쳐 줘.
```

- 결과는 Live Server(`127.0.0.1:5500`)로 확인합니다.
- 한도가 풀리면 Claude Code로 돌아갑니다. 같은 폴더에서 `claude`를 실행하고 "지금 폴더의 파일을 읽고 이어서 하자"라고 시작하면 됩니다.

## 출처

확인 날짜: 2026-12-02

- opencode 문서: [opencode.ai/docs](https://opencode.ai/docs/)
- OpenCode Zen(무료 모델 안내): [opencode.ai/docs/zen](https://opencode.ai/docs/zen/)
