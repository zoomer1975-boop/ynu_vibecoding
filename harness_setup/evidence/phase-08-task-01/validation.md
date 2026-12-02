# phase-08-task-01 독립 검증 (2026-12-02)

검증 방법: 저장소 파일은 건드리지 않았다. `tests/unit/beginner.test.mjs`를 임시 폴더(`$TEMP` 아래 `tmp.*`)의 `tests/unit/`에 복사하고, 그 옆 `docs-site/`에 일부러 만든 md를 넣어 실행했다(검사기는 파일 위치 기준으로 `docs-site`를 읽는다). 검증 후 `git status`에 새 변경 없음(작업 전 목록과 동일).

기준 1 | PASS | `node --test tests/unit/beginner.test.mjs`: 페이지마다 "NFR-009 코드 블록 없음: <쪽>" 검사가 있다. 임시 폴더 실험에서 bash·powershell·text 블록 + 강사용 details 안의 sql·`<<<`만 있는 cases/ok.md는 통과. js, javascript, html, css, sql, 언어 없는 펜스, `<<< @/../examples/a.js` 줄, 강사용이 아닌 `::: details 정답 보기` 안의 sql은 모두 실패. 강사용 details 안에 중첩 `:::` 컨테이너가 있어도 강사용 영역은 계속 예외로 처리되고, 닫힌 뒤의 ```js는 실패.

기준 2 | PASS | "NFR-009 함수·API 이름 없음: <쪽>" 검사가 있다. 금지 목록(isPlaceholderConfig, isValidTodo, onAuthStateChange, signInWithOAuth, redirectTo, auth.uid(), security_invoker 등)이 파일 상단에 있다. 임시 실험: text 블록 안 `onAuthStateChange`는 실패(cases/prompt-name.md), 같은 이름이 강사용 details 안이면 통과(ok.md의 `auth.uid()`). 슬라이드는 `check_slides.code_text_problems`로 확인: `onAuthStateChange 써 줘`는 '금지 이름', `const a = 1;`·`select * from todos`·`<div class='a'>`는 '코드 모양', `git clone …`·`irm … | iex`·한국어 프롬프트는 []. 실제 덱도 `npm run unit:slides`에서 code-block 장이 걸려 FAIL(day4 58장, day5 30장 등, 파일 5개).

기준 3 | PASS | 보안 4쪽(day3/supabase-security, _partials/lock-check, capstone/build, capstone/presentation)에 "NFR-010 보안 3가지(순서)·pg_tables 없음" 검사가 있다. 임시 실험: 세 문구를 ①②③ 순서로 둔 쪽은 통과. 순서를 바꾼 쪽(③ 먼저)은 "③ 대시보드 경고: 앞 단계보다 먼저 나옴(순서)"로 실패. 수강생 단계 text 블록에 `pg_tables`를 넣은 presentation은 실패(NFR-009 이름 검사·NFR-010 둘 다). 강사용 details 안의 pg_tables·rowsecurity는 통과(검사기 자체 테스트).

기준 4 | PASS | 새 검사 실패 확인: `node --test tests/unit/beginner.test.mjs` → tests 66, pass 35, fail 31(검사기 자체 테스트 4건은 PASS, 실제 쪽 검사 31건 실패: NFR-009 코드 블록 11쪽, 이름 17쪽 가량, NFR-010 보안 4쪽 전부). 기존 검사: beginner.test.mjs를 뺀 `tests/unit/*.test.mjs` → tests 161, pass 161, fail 0. `npm run unit`은 227건 중 196 pass·31 fail(= 새 검사 31건만 실패). `npm run lint` PASS. `.venv\Scripts\python.exe -m unittest discover -s tests/slides` → 17건 OK(새 규칙 테스트 4건 포함). `npm run unit:slides`는 현재 덱 5개가 새 규칙으로 FAIL(음성 확인).

참고(판정에 영향 없음): 보안 4쪽의 새 검사는 현재 저장소에서 모두 실패하며, 이는 이 태스크의 의도대로다. `npm run unit`과 `npm run unit:slides`는 08-02·03·04 완료 전까지 빨간색이 정상이다.

종합: PASS
