# phase-07-task-03 handoff (worker, 2026-12-02)

## 변경 파일
- `docs/TRD.md` — TD-009 재작성 ("잠정" 유지)
- `docs-site/opencode/index.md` — 설치·무료 모델 절 축소, 확인 날짜 표시

## 중간 방향 전환 반영 (사용자 결정, 2026-12-02)
처음에는 `/connect` 로그인 단계와 Claude Agent 경고를 가이드에 넣었다. 조정자 지시로 둘 다 뺐다. 가이드 흐름은 아래 하나뿐이다.
설치 → 실행(`opencode`) → `/models`에서 Free 모델 고르기 → 이어서 작업.
- 가이드 분량: 72줄 → 64줄. `/connect`·`Claude Agent`는 0건.
- TRD에는 결정 문구를 적었다. "사용자 결정(2026-12-02): opencode는 한도 소진 시 대안이며, 가이드는 로그인 없이 무료 모델로 이어 가는 것만 보여 준다."
- `/connect`와 Claude Agent 사실은 TRD에 "사실 기록"으로만 남겼다.
- 로그인 없이 무료 모델을 쓸 수 있는지는 미확인이다. 확인 방법은 강의 전 새 PC에서 OpenCode 계정 없이 설치하고 `/models`로 Free 모델을 고른 뒤 요청 한 번을 보내 보는 것이다.

## 사실표(opencode-facts.md) 대응
| # | 사실 | TRD TD-009 | 가이드 |
|---|---|---|---|
| 1 | anomalyco/opencode로 이전(301) | 현재 상태 | 1절 zip 대안의 저장소 이름 |
| 2 | "Windows package managers are not supported.", zip 3종, npm `@opencode/cli` 실기 미확인, `opencode-ai` 미사용 | 설치(Windows) | zip(x64)만 대안으로 둠. npm은 넣지 않음 |
| 3 | opencode-desktop-win-x64.exe, Desktop app (BETA) | 설치(Windows) | 1절 기본 설치(베타) |
| 4 | 무료 11개 전부 기간 한정 | 무료 모델 | 2절 "목록은 자주 바뀌니 Free가 붙은 것" (이름 고정 안 함) |
| 5 | 일부는 학습에 씀 | 무료 모델 | danger 경고 유지 |
| 6 | 카드 필요 여부 미확인 | 미확인 + 확인 방법(실기 시험) | info "카드나 결제를 요구하면 입력하지 말고 강사에게" |
| 7 | `/models` | 로그인·모델 선택 | 2절 2단계 |
| 8 | `/connect` 로그인 | 사실 기록만 | 넣지 않음(사용자 결정) |
| 9 | Claude Agent는 같은 한도 | 사실 기록만 | 넣지 않음(사용자 결정) |
| - | 실행 명령 `opencode` | 설치(Windows) | 1절 zip 대안 |

- 확인 날짜: TRD에는 "확인 날짜" 줄, 가이드에는 상단 warning과 출처 절에 2026-12-02를 적었다.
- 출처 URL은 TRD에 7개를 적었다(docs, download, zen, models, providers, cli, GitHub).
- 사실표에 없는 사실은 추가하지 않았다. 무료 모델 이름도 나열하지 않았다.

## 검사 출력
- `npm run lint`
  - 첫 실행: PASS.
  - 최종 실행: FAIL 1건. `tests/e2e/todo-db.db.ego.mjs:8:21 'localStorage' is already defined (no-redeclare)`. 이 파일은 다른 워커가 새로 만든 미추적 파일이고, 이번 변경과 관계없다.
- `node --test tests/unit/beginner.test.mjs tests/unit/docs-site.test.mjs`: tests 87, pass 87, fail 0
- `MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site`: build complete
- e2e는 지시에 따라 돌리지 않았다.

## 슬라이드(수정 안 함)
day1·day5의 서술은 "한도 때 보조 도구" 수준이고, 가이드에서도 Claude 선택 경고를 뺐다. 그래서 변경안은 **없음**이다.
