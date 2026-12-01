---
name: team-design-rules
description: 우리 팀 웹앱의 디자인 규칙(색, 서체, 모서리, 버튼 상태, 휴대폰 폭). 화면·버튼·CSS를 새로 만들거나 고칠 때, "디자인 바꿔 줘", "예쁘게 해 줘", "스타일 입혀 줘" 같은 요청을 받았을 때 사용한다.
---

# 우리 팀 디자인 규칙

화면을 만들거나 CSS를 고칠 때는 아래 규칙을 지킨다. 규칙과 다르게 해야 할 이유가 있으면 바꾸기 전에 먼저 물어본다.

## 색

| 쓰임 | 색 |
|---|---|
| 기본 버튼 배경, 제목 | YU Blue `#153974` (글자는 흰색) |
| 강조(링크, 선택 표시, 진행 막대) | YU Sky Blue `#00AACA` |
| 페이지 배경 | 흰색 `#FFFFFF` |
| 카드·구역 배경 | 베이지 `#EAE3D2` |
| 본문 글자 | `#1B2433` |
| 비활성 버튼 | 회색 `#9D9D9C` |

- 색은 CSS 맨 위 `:root`에 변수로 모아 두고(`--yu-blue` 등) 본문에서는 변수만 쓴다.
- 위 표에 없는 새 색을 마음대로 추가하지 않는다.

## 서체

- 본문과 제목 모두 **Pretendard**. 없으면 `"Malgun Gothic", sans-serif`로 대신한다.
- Pretendard는 CDN으로 불러온다.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css">
```

## 모양

- 버튼, 입력창, 카드의 모서리는 **6px** (`border-radius: 6px`).
- 그림자는 쓰지 않거나 아주 옅게만 쓴다.

## 버튼 상태

- 기본: YU Blue 배경, 흰 글자.
- 마우스를 올렸을 때(hover): 조금 밝게 (`filter: brightness(1.25)`).
- 누를 수 없을 때(disabled): 회색 배경, `cursor: not-allowed`. hover 효과도 주지 않는다.

```css
.primary:hover:not(:disabled) { filter: brightness(1.25); }
.primary:disabled { background: var(--yu-gray); cursor: not-allowed; }
```

## 휴대폰 폭

- 폭 **390px**(휴대폰)에서 가로 스크롤이 생기면 안 된다.
- 고정 폭(`width: 600px` 같은 것) 대신 `max-width`와 `width: 100%`를 쓴다.
- 다 만들면 브라우저 개발자 도구에서 390px로 줄여 가로 스크롤이 없는지 확인했다고 알려 준다.
