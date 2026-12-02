# unit 게이트

- **대상:** 예제 `script.js`의 순수 함수(로또, 할 일 검증, 두더지 위치 등), `curriculum.yaml` 무결성, 슬라이드 파일 구조
- **근거:** FR-001, FR-010~012, FR-016·017의 판정 로직, FR-040
- **명령**
  - `npm run unit`: `node --test "tests/unit/**/*.test.mjs"`
  - 특정 파일만: `node --test tests/unit/lotto.test.mjs`
  - 슬라이드: `npm run unit:slides` (`.venv` Python, `tests/slides/check_slides.py`, 견본은 `-- --deck sample`), 검사기 음성 확인: `npm run unit:slides:test`
- **방법:** `tests/support/load-script.mjs`가 빌드 없는 `script.js`를 Node `vm`에 불러와 순수 함수만 호출한다. 화면 연결 코드는 `DOMContentLoaded` 안에 있어야 한다(ARCHITECTURE §3).
- **통과 조건:** 해당 태스크의 테스트 파일이 있고, 1건 이상 실행되고, fail 0건이다. 테스트 0건, 전부 skip, 슬라이드 `NO_TARGETS`(종료 코드 3)는 **통과가 아니다**.
- **초보자 눈높이 검사(NFR-009·010, phase-08):** `tests/unit/beginner.test.mjs`가 `docs-site/**/*.md`(`_partials` 포함) 페이지마다 ① 허용 언어(text·터미널·markdown·yaml) 밖의 코드 블록과 `<<<` 코드 포함 ② 함수·API·SQL 금지 이름을 찾고, 보안 4쪽에서 ③ 보안 3가지 문구 순서와 `pg_tables`·`rowsecurity` 부재를 본다. 강사용 `::: details 강사…` 영역은 예외. 금지 목록·허용 언어·표준 문구는 파일 상단 한곳에 있다. 슬라이드는 `check_slides.py`가 `code-*` 도형에서 같은 금지 이름과 SQL·JS·HTML·CSS 코드 모양을 찾는다.
- **태스크별 추가 위치:** 예제마다 `tests/unit/<예제>.test.mjs`를 만든다. 예: `lotto.test.mjs`는 1,000회 추첨 조건을 검사한다. 커리큘럼은 `curriculum.test.mjs`(일차별 6시간)에서 검사한다.
- **현재 상태(2026-12-01):** 하네스 자체 검사 7건이 PASS다. 제품 테스트는 아직 없어서 **미활성**이다. 각 태스크 구현 때 활성화한다.
