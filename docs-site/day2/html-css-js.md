---
title: "HTML/CSS/JS 설명"
---

# HTML/CSS/JS 설명

**2일차 · 코드 읽기, 게임 만들기, 배포** · 배정 시간 2시간

## 학습 목표

- 1일차에 만든 코드에서 HTML, CSS, JS가 각각 어디인지 찾을 수 있다
- 글자, 색, 버튼 동작을 바꾸려면 어느 부분을 고쳐야 하는지 말할 수 있다

외우는 시간이 아닙니다. **어디를 고치면 되는지 찾는 눈**을 기르는 시간입니다. 어제 만든 `my-lotto` 폴더를 VS Code로 여세요. 폴더가 없거나 꼬였으면 강의 예제 저장소의 `examples/01-lotto/final/`을 엽니다. 아래 코드는 모두 그 완성본 파일 그대로입니다.

## 한눈에 보기

| 바꾸고 싶은 것 | 고칠 파일 | 찾을 것 |
|---|---|---|
| 화면 글자(제목, 버튼 글자) | `index.html` | 태그 사이의 글자 `<h1>…</h1>` |
| 색·크기·간격 | `style.css` | 선택자 `{ 속성: 값; }`, 맨 위 `:root`의 색 목록 |
| 버튼을 누르면 일어나는 일 | `script.js` | `addEventListener('click', …)`와 그 안에서 부르는 함수 |

## 1. HTML: 화면의 뼈대

<<< @/../examples/01-lotto/final/index.html

- 여는 태그와 닫는 태그(`<h1>` … `</h1>`) 사이에 화면에 보이는 글자가 들어갑니다.
- **id와 class는 이름표**입니다. `id="draw-button"`은 JS가 이 버튼을 찾을 때, `class="btn"`은 CSS가 모양을 입힐 때 씁니다.
- 어제 `Cannot read properties of null` 오류가 났다면 HTML의 id와 JS에서 찾는 id가 서로 달랐던 것입니다.

## 2. CSS: 모양 입히기

`선택자 { 속성: 값; }` 모양으로 씁니다. `.btn`은 "class가 btn인 것"이라는 뜻입니다.

- 맨 위 `:root { … }`에 색이 모여 있습니다. `--yu-blue` 값을 바꾸면 그 색을 쓰는 제목과 버튼이 **한꺼번에** 바뀝니다.
- `.btn { … }`에서 `background`는 바탕색, `color`는 글자색, `padding`은 안쪽 여백입니다.

::: details style.css 전체 펼쳐 보기
<<< @/../examples/01-lotto/final/style.css
:::

## 3. JS: 버튼을 누르면?

`script.js`는 위아래 두 부분으로 나뉩니다.

- **위쪽**: 화면과 상관없는 함수. `drawLotto()`가 겹치지 않는 숫자 6개를 만듭니다.
- **아래쪽** `DOMContentLoaded` 안: 화면 연결. 버튼을 **찾고**(`getElementById`) → 클릭을 **기다리고**(`addEventListener`) → 뽑아서 화면에 **그립니다**.

::: details script.js 전체 펼쳐 보기
<<< @/../examples/01-lotto/final/script.js
:::

읽는 요령:

- `while (picked.size < 6)` — "6개가 될 때까지 반복"
- `sort((a, b) => a - b)` — "숫자 크기순 정렬"
- `addEventListener('click', …)` — "클릭이 생기면 이걸 해 줘"라는 약속

## 4. To-Do에서 찾아보기: 빈 칸을 막는 한 줄

To-Do 완성본(`examples/02-todo/final/script.js`)에서 `isValidTodo`와 `keydown`을 찾아보세요.

::: details To-Do script.js 전체 펼쳐 보기
<<< @/../examples/02-todo/final/script.js
:::

- `text.trim().length > 0` — 앞뒤 공백을 뗀 뒤 글자가 남아 있는지. `&&`는 "그리고", `!`는 "아니다"로 읽습니다.
- `!event.isComposing` — 한글 조합 중이 아닐 때만 엔터를 받아들입니다.

## 5. 개발자 도구로 들여다보기

1. 로또 페이지에서 `F12` → **Elements** 탭을 엽니다.
2. 왼쪽 위 화살표 아이콘을 누르고 화면의 버튼을 클릭합니다.
3. 오른쪽 **Styles**에 그 버튼의 CSS가 보입니다. 값을 바꿔 보면 화면이 바로 바뀝니다.
4. 여기서 바꾼 값은 새로고침하면 사라집니다(연습용). 마음에 드는 값을 찾으면 `style.css`에 옮기거나 AI에게 알려 줍니다.

## 직접 해 봐요 — 코드 고치기

먼저 10분 동안 **AI 없이** VS Code에서 직접 찾아 고쳐 봅니다. 그다음 아래 요청을 넣어 AI가 고친 곳과 비교합니다.

```text
로또 추첨기의 "번호 뽑기" 버튼 글자를 "행운 번호 뽑기"로, 버튼 색을 하늘색(#00AACA)으로 바꿔 줘. 어느 파일의 몇 번째 줄을 고쳤는지도 알려 줘.
```

AI가 알려 준 줄 번호를 VS Code에서 따라가 보는 것이 핵심입니다(`Ctrl+G`로 줄 번호 이동).

## 확인 질문

1. 버튼 글자를 바꾸려면 어느 파일을 고치나요? 공 색은요? 6개 대신 7개를 뽑으려면요?
2. `id`와 `class`는 각각 누가(CSS·JS) 주로 쓰나요?
3. `sort((a, b) => a - b)`에서 `(a, b) => a - b`를 지우면 어떤 일이 생길까요?

::: details 답 보기
1. 글자는 `index.html`, 공 색은 `style.css`, 7개는 `script.js`의 `drawLotto()`(`picked.size < 6`).
2. `id`는 주로 JS가 요소를 찾을 때, `class`는 주로 CSS가 모양을 입힐 때 씁니다.
3. 숫자를 글자 순서로 정렬해서 `10`이 `9`보다 앞에 오는 일이 생깁니다.
:::
