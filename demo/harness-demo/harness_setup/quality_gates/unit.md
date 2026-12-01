# unit 게이트

- 대상: `app/script.js`의 순수 함수 `drawLotto()` (FR-001)
- 방법: `tests/support/load-script.mjs`가 스크립트를 Node `vm`에 불러와 함수만 호출한다. 화면 연결 코드는 `DOMContentLoaded` 안에 있어서 실행되지 않는다.
- 명령: `npm run unit` (`node --test tests/unit/`)
- 통과: 1건 이상 실행되고 fail 0건. 무작위 결과라 1,000번 반복해 드물게 생기는 결함도 잡는다.
