# lint 게이트

- **대상:** `examples/**`·`demo/**`의 JS·HTML, 예제 `style.css`의 디자인 토큰, 저장소의 모든 `.sql`, `examples/**/SKILL.md`, 저장소 텍스트 파일 전체(비밀 키 검사). 도구 코드(`tests/`, `supabase/*.mjs`, `slides/*.mjs`)도 ESLint 대상이다.
- **근거:** NFR-002·003·008, FR-020, DESIGN 시안 A 토큰
- **명령:** `npm run lint` (저장소 전체) · `npm run lint -- examples/01-lotto supabase` (지정 경로만)
- **검사 정의:** `tests/lint/run-lint.mjs`, 규칙 `tests/lint/checks/*.mjs`, `eslint.config.js`, `.htmlvalidate.json`

| 검사 | 통과 조건 |
|---|---|
| ESLint | 오류(severity 2) 0건 |
| html-validate | 오류 0건 |
| 디자인 토큰 | 모든 예제 `style.css`의 `:root` 블록이 `examples/_tokens.css`와 같음 |
| RLS 자물쇠 | 모든 `create table`에 같은 파일 안 `enable row level security`가 있음. 예외는 첫 줄이 `-- DEMO-ONLY: RLS-UNLOCKED`인 시연 파일뿐 |
| SKILL.md | 1행부터 YAML 머리말, `name`·`description` 있음 |
| 비밀 키 | service_role JWT, `sb_secret_…`, service_role 값을 코드에 넣은 경우 0건 |

**종료 코드**
- 0 = PASS
- 1 = FAIL
- 3 = `NO_PRODUCT_TARGETS`. 검사할 제품 파일이 없다는 뜻이며 **통과가 아니다**.

**금지:** `--fix`나 포매터 쓰기 같은 자동 수정. 고칠 것이 있으면 구현 단계에서 고치고 다시 판정한다.
**자체 검사:** 규칙이 실제로 잡아야 할 것을 잡는지 `tests/unit/harness-selftest.test.mjs`(fixtures)로 확인한다. 2026-12-01에 PASS를 확인했다.
