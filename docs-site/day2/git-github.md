---
title: "Git/GitHub"
---

# Git/GitHub

**2일차 · 코드 읽기, 게임 만들기, 배포** · 배정 시간 45분

## 학습 목표

- 작업을 커밋으로 저장하고 GitHub에 올릴 수 있다
- 망가졌을 때 이전 커밋으로 되돌리는 법을 안다

## 목표와 시간

방금 만든 두더지 잡기(`my-mole` 폴더)를 **커밋**으로 저장하고 GitHub에 올립니다. 다음 차시 [배포](/day2/deploy)가 이 저장소에서 바로 이어집니다.

| 순서 | 시간(대략) | 할 일 |
|---|---|---|
| 준비 | 5분 | GitHub 계정 만들기(없는 사람만) |
| STEP 1 | 15분 | 내 폴더를 Git 저장소로 만들고 첫 커밋 |
| STEP 2 | 15분 | GitHub에 `mole-game` 저장소를 만들고 올리기 |
| STEP 3 | 10분 | 망가뜨렸다가 되돌려 보기 |

## Git과 GitHub는 무엇이 다른가

| | Git | GitHub |
|---|---|---|
| 무엇 | 내 컴퓨터의 **저장 버튼 + 기록장** | 그 기록장을 올려 두는 **인터넷 창고** |
| 비유 | 게임 세이브 포인트 | 세이브 파일을 클라우드에 보관 |
| 핵심 단어 | **커밋**: 지금 상태를 사진 찍듯 저장 | **push**: 내 커밋을 GitHub에 올리기 |

커밋을 자주 해 두면 응용 과제를 하다 망가져도 언제든 그 시점으로 돌아올 수 있습니다.

## 준비. GitHub 계정

[github.com](https://github.com)에서 **Sign up**으로 가입합니다. 이미 있으면 로그인만 해 둡니다. 아이디는 배포 주소(`https://<아이디>.github.io/…`)에 들어가니 짧은 영어로 짓는 게 좋습니다.

## STEP 1. 첫 커밋

`my-mole` 폴더에서 Claude Code를 열고 입력합니다.

**Claude Code에 이렇게 입력**

```text
이 폴더를 Git 저장소로 만들고 지금 상태를 "두더지 잡기 완성"이라는 메시지로 커밋해 줘. 그다음 GitHub에 mole-game 공개 저장소를 만들어 올리는 방법을 한 단계씩 알려 줘.
```

Claude Code가 명령을 실행해도 되는지 물으면, 무엇을 하는 명령인지 보고 허용합니다. 외울 필요는 없습니다.

```bash
# 처음 한 번: 이 폴더를 Git 저장소로
git init
# 바뀐 파일 모두 담고 → 사진 찍기(커밋)
git add .
git commit -m "두더지 잡기 완성"
# GitHub 저장소와 연결하고 올리기
git branch -M main
git remote add origin https://github.com/<아이디>/mole-game.git
git push -u origin main
```

**기대 결과:** Claude Code가 커밋을 만들었다고 알려 줍니다. 터미널에서 아래 명령으로 확인하면 `두더지 잡기 완성` 한 줄이 보입니다.

```powershell
git log --oneline
```

## STEP 2. GitHub에 올리기

1. GitHub 오른쪽 위 **+** → **New repository**를 누릅니다.
2. **Repository name**에 `mole-game`, 공개 범위는 **Public**을 고릅니다.
3. **Add a README file** 같은 체크 칸은 **모두 비워 둡니다**(빈 저장소여야 처음 올릴 때 충돌이 없습니다).
4. **Create repository**를 누릅니다.
5. Claude Code에 `저장소를 만들었어. 주소는 https://github.com/<아이디>/mole-game 이야. 올려 줘.`라고 말합니다.
6. 처음 push할 때 브라우저에 GitHub 로그인 창이 뜨면 로그인하고 승인합니다.

**기대 결과:** GitHub의 `mole-game` 저장소 화면을 새로고침하면 `index.html`, `style.css`, `script.js`, `images/`가 보이고, 커밋 메시지 "두더지 잡기 완성"이 표시됩니다.

이제부터는 잘 될 때마다 이렇게만 말하면 됩니다(`add` → `commit` → `push` 반복).

```text
지금 상태를 "속도 올리기 응용"이라는 메시지로 커밋하고 GitHub에 올려 줘.
```

## STEP 3. 망가졌을 때 되돌리기

일부러 망가뜨려 보고 되돌립니다. 예: `style.css`의 아무 줄이나 지우고 저장해 화면이 이상해지는 것을 확인합니다.

**Claude Code에 이렇게 입력**

```text
마지막 커밋 이후에 바뀐 것을 모두 취소하고 마지막 커밋 상태로 되돌려 줘.
```

**기대 결과:** 새로고침하면 화면이 커밋했던 상태로 돌아옵니다.

더 예전 커밋으로 돌아가고 싶을 때는 기록을 지우지 말고 새 커밋으로 되돌리게 합니다.

```text
커밋 기록을 보여 주고, "두더지 잡기 완성" 커밋 상태로 파일을 되돌려 줘. 기록은 지우지 말고 되돌린 내용을 새 커밋으로 만들어 줘.
```

::: warning 되돌리면 커밋하지 않은 변경은 사라져요
그래서 **잘 될 때마다 커밋**합니다. 커밋이 많을수록 돌아갈 곳이 많아집니다.
:::

## 체크포인트 폴더

이 차시는 따로 체크포인트가 없습니다. **내 `my-mole` 폴더**를 씁니다. 게임이 완성되지 않았다면 강의 예제 저장소의 `examples/03-mole/final/` 폴더 내용(`images/` 포함)을 `my-mole`에 복사한 뒤 STEP 1부터 합니다.

## 막혔을 때

::: tip 막혔나요? 커밋할 때 "Please tell me who you are"가 나와요
Git에 내 이름과 이메일을 처음 한 번 알려 줘야 합니다. 그 문장을 그대로 Claude Code에 넘기거나 아래 두 줄을 직접 실행합니다(GitHub에 가입한 이메일 권장).

```powershell
git config --global user.name "내 이름"
git config --global user.email "github-가입-이메일@example.com"
```
:::

::: tip 막혔나요? push할 때 로그인 창이 안 뜨거나 거부돼요(403, Authentication failed)
- 다른 GitHub 계정이 저장돼 있을 수 있습니다. Windows **자격 증명 관리자** → **Windows 자격 증명**에서 `git:https://github.com` 항목을 지우고 다시 push합니다.
- 저장소 주소의 `<아이디>`가 내 아이디와 같은지 확인합니다.
- 그래도 안 되면 오류 문장 전체를 Claude Code에 붙여 넣고 원인을 물어봅니다.
:::

::: tip 막혔나요? push가 "rejected" / "fetch first"로 거부돼요
GitHub 저장소를 만들 때 README 등을 추가해서 GitHub 쪽에 내 컴퓨터에 없는 커밋이 생긴 경우입니다.

```text
push가 rejected로 거부됐어. GitHub 쪽 변경을 먼저 받아서 합친 다음 다시 올려 줘.
```
:::

::: tip 막혔나요? "nothing to commit"이 나와요
마지막 커밋 뒤로 바뀐 파일이 없다는 뜻입니다. 오류가 아닙니다. 파일을 저장(`Ctrl+S`)했는지만 확인합니다.
:::

## 다 했는지 확인

- [ ] `git log --oneline`에 내 커밋이 보인다
- [ ] GitHub `mole-game` 저장소에 내 파일이 보인다
- [ ] 일부러 망가뜨린 뒤 마지막 커밋 상태로 되돌려 봤다
