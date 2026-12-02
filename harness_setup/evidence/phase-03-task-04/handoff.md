# phase-03-task-04 handoff: 수용 기준 2 (실제 DB 유지) e2e:db

작성: phase-03-task-04-worker, 2026-12-02. 커밋하지 않음.

## 변경 파일

| 파일 | 종류 | 내용 |
|---|---|---|
| `tests/e2e/todo-db.db.ego.mjs` | 신규 | 04 final, 실제 DB. A 추가→새로고침→완료→새로고침→로그아웃→재로그인 유지, B 격리(RLS), 정리 |
| `tests/e2e/mole-ranking.db.ego.mjs` | 신규 | 05 final, 실제 DB. A 로그인 저장 1회→새로고침 랭킹 반영, 비로그인은 랭킹만 보이고 저장 없음 |
| `tests/support/static-server.mjs` | 하네스 공유(최소) | `/__mode?config=real` 추가: config.js 응답을 환경 변수 `E2E_SUPABASE_URL`·`E2E_SUPABASE_PUBLISHABLE_KEY` 값으로 교체. 값이 없으면 500 |
| `tests/e2e/run-e2e.mjs` | 하네스 공유(최소) | ① `.env.local` 주소·공개 키를 서버 자식 프로세스 env로만 전달 ② `.env.local` 값(6자 이상)을 스펙 로그·결과에서 `<redacted>`로 가림 ③ 값이 담긴 `run-<spec>` 실행 파일을 실행 뒤 삭제 |
| `harness_setup/quality_gates/e2e.md` | 문서 | 실제 Supabase 모드 한 줄 추가, db 상태를 "활성"으로 |

- 앱 코드(examples)는 바꾸지 않았다. 결함은 발견되지 않았다.
- run-e2e.mjs ③ 참고: 기존 실행기는 `env`(비밀번호 포함)를 증거 폴더의 `run-<spec>` 파일에 평문으로 썼다. 이전 db 실행은 NO_TESTS로 끝나 이 파일이 생기지 않았으므로 노출은 없었다. local 프로젝트는 env가 비어 있어 동작이 같다.

### 로그인·이름 처리
- 로그인: `POST /auth/v1/token?grant_type=password`(공개 키)로 실제 세션을 받는다. 그 JSON을 supabase-js v2 저장 키 `sb-<URL 첫 마디>-auth-token`에 심는다.
- 이메일 사용자는 `full_name`이 없어 앱이 이메일 앞부분을 이름으로 쓴다. 화면·캡처·랭킹에 이메일이 드러나지 않도록, 심는 세션의 `user.user_metadata.full_name`만 `e2e-A`·`e2e-B`·`e2e-db`로 바꿨다.
  - 이 변경은 브라우저 안에서만 일어난다. DB의 사용자 메타데이터는 바꾸지 않는다.
  - 토큰과 `user_id(auth.uid())`는 실제 값이다.
- 요청 관찰: 페이지에 fetch 기록 훅(`window.__e2eFetches`, 메서드·경로·상태)을 심어 불러오기 완료와 저장 요청 수를 확인한다. 같은 상태는 REST(본인 토큰 또는 공개 키)로 DB에서 따로 교차 확인한다.

## 게이트 결과

| 명령 | 결과 |
|---|---|
| `npm run lint` | PASS |
| `npm run unit` | 227/227 PASS |
| `npm run e2e:db` | **pass 4 · fail 0 · skip 0**, exit 0 |
| `npm run e2e`(local, `E2E_PORT=4175`) | **pass 99 · fail 0 · skip 0** |

### e2e:db 항목별
1. ✔ `[todo-db.db] A: 추가한 할 일이 새로고침·완료 체크·로그아웃 후 재로그인 뒤에도 실제 DB에 남는다`
   - 고유 문구 추가 → 화면 표시 → DB 1행(done=false)
   - 새로고침 뒤 표시
   - 완료 체크 → DB done=true → 새로고침 뒤 완료 유지
   - 로그아웃 → 목록 숨김·세션 키 삭제
   - 새 세션으로 재로그인 → 완료 상태로 표시
   - 페이지 오류 0
2. ✔ `[todo-db.db] B: 다른 사용자(A)의 할 일은 보이지 않고, B의 할 일도 A에게 보이지 않는다(RLS)`
   - A 행 준비(REST) → B 화면에 없음
   - B가 추가 → 새로고침 뒤 B 것만 표시
   - 교차 조회: B로 A 행 0건, A로 B 행 0건
   - B가 A 행 삭제를 시도하면 0건이고, A 행은 그대로 남음
3. ✔ `[mole-ranking.db] 로그인(A): 게임이 끝나면 점수를 실제 DB에 한 번 저장하고, 새로고침 뒤 랭킹에 반영된다`
   - `?seconds=3` 게임 종료 → "기록을 저장했어요"
   - 1.5초 더 기다려도 scores POST는 정확히 1번(201)
   - DB의 A `e2e-db` 행이 +1이고, 점수는 화면 최종 점수와 같음
   - 새로고침 뒤 화면 랭킹이 DB leaderboard 상위 10과 같고, `e2e-db <최고점>점`을 포함
4. ✔ `[mole-ranking.db] 비로그인: 랭킹은 보이지만 게임이 끝나도 저장하지 않는다`
   - 랭킹이 DB와 같고 1줄 이상 보임
   - 게임 종료 → "로그인하면 기록이 저장됩니다"
   - scores POST 0건, DB scores 전체 행 수 변화 없음
   - 페이지 오류 0

## 캡처·증거 경로
- 채택본: `harness_setup/evidence/phase-03-task-04/e2e-db/`
  - `e2e-report.json`, `todo-db.db.ego.mjs.log`, `mole-ranking.db.ego.mjs.log`
  - `todo-db-db-A-relogin.png`: 재로그인 뒤 완료 상태 유지
  - `todo-db-db-B-isolated.png`: B 화면에 B 것만 보임
  - `mole-ranking-db-A-after-reload.png`: 새로고침 뒤 랭킹 1위 e2e-db 1점
  - `mole-ranking-db-anon.png`: 비로그인 랭킹·안내 문구
- 원본: `harness_setup/evidence/tmp/e2e-db-2026-12-02T04-06-02-686Z/`
- local 원본: `harness_setup/evidence/tmp/e2e-local-2026-12-02T04-01-31-346Z/`
- 값 노출 점검: 채택본 7개 파일에서 `.env.local`의 모든 값과 프로젝트 ref를 검색했다. 결과는 0건이다. 캡처에는 이메일이 나오지 않는다(이름은 e2e-A·e2e-B·e2e-db).

## 남은 테스트 데이터
- **todos:** A·B의 `e2e-db-*` 행은 **0건**이다. 각 테스트의 finally에서 본인 토큰으로 지웠고, 끝난 뒤 다시 조회해 확인했다.
- **scores:** 삭제 정책이 없어 정리할 수 없다. 현재 `player_name = 'e2e-db'`(user_id = 테스트 사용자 A) 행은 **2건**이다.
  - id 3, score 1 (2026-12-02T04:01:16Z, 스펙 단독 실행)
  - id 4, score 1 (2026-12-02T04:06:12Z, 전체 e2e:db 실행)
  - `e2e:db`를 실행할 때마다 1건씩 늘어난다.
  - scores 전체는 4행이다. 기존 2행은 rls-check(`rls-check` 0점 등)가 남긴 것이다.
  - 랭킹 화면에 `e2e-db`가 보이므로, 수업 전에는 강사가 SQL Editor(관리자 권한)에서 `delete from public.scores where player_name = 'e2e-db';`로 지우는 것을 권한다.
