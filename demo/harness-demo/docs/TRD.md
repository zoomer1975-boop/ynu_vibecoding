# TRD: 로또 추첨기 (하네스 시연용)

> 작성: `trd-generator` 형식의 시연용 축약본. 사람에게 질문하지 않고 썼다. 기반: [PRD](PRD.md)

| ID | 결정 | 근거 | 검증 수단 |
|---|---|---|---|
| TD-001 | 빌드 없는 HTML/CSS/JS(`app/`) | NFR-001. 1일차 실습과 같은 형태 | lint(ESLint) |
| TD-002 | 추첨 로직은 순수 함수 `drawLotto()`로 분리하고, 화면 연결은 `DOMContentLoaded` 안에 둔다 | 화면 없이 Node에서 함수만 불러 검사할 수 있다 | unit(`node:test` + `vm`) |
| TD-003 | 화면 흐름 검사는 Node만으로: 실제 http 서버로 파일을 내주고, 받은 HTML의 요소로 만든 가짜 DOM에서 스크립트를 실행·클릭한다 | 설치할 브라우저·포트 충돌·창 조작이 없어 시연 PC에서 2초 안에 끝난다. 실제 렌더링은 사람이 `npm start`로 본다 | e2e(`node:test`) |
| TD-004 | 게이트 실행기 `npm run gates`: lint → unit → e2e 순서, 앞이 실패하면 멈춤, 테스트 0건은 실패 | 플러그인 하네스 규칙과 같다 | 게이트 실행기 자체 |

- 의존성: eslint, @eslint/js, globals (개발용). 제품 코드는 의존성이 없다.
