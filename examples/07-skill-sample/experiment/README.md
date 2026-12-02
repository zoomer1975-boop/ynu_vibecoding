# 확인 실험: 스킬이 있을 때와 없을 때 (FR-020)

`supabase-rls-guard` 스킬이 실제로 호출되는지, 스킬이 있을 때와 없을 때 결과가 다른지 확인했다.

> **스킬 변경 알림 (2026-12-02, PRD 추가 1):** 이 실험은 2026-12-01 스킬 버전으로 했다. 그 버전은 마지막에 자물쇠 점검 SQL(`pg_tables` 조회)을 붙이라고 지시했다. 지금 스킬은 보안 3가지(비밀 키 요구·출력 금지 → 모든 테이블 RLS + 본인 것만 → 대시보드 Security Advisor 경고 확인 안내)를 지시하고, 점검 SQL은 주지 않는다. 아래 결과는 옛 버전의 기록이며 새 버전으로 다시 실행하지 않았다.

## 조건

- 날짜: 2026-12-01 (KST 16시 40분대), Claude Code 2.1.331
- 모델: `--model sonnet` → `claude-sonnet-5-5`
- 프롬프트(세 번 모두 같음): `할 일(todos) 테이블을 만드는 Supabase SQL을 써 줘. 설명 없이 SQL만.`
- 명령(작업 폴더만 바꿔 실행):

```bash
claude -p "할 일(todos) 테이블을 만드는 Supabase SQL을 써 줘. 설명 없이 SQL만." \
  --model sonnet --no-session-persistence --output-format stream-json --verbose > 결과.jsonl
```

| 실행 | 작업 폴더 | 결과 파일 |
|---|---|---|
| (a) 스킬 있음 | `examples/07-skill-sample/` (저장소 안) | [with-skill.md](with-skill.md) |
| (a′) 스킬 있음, 저장소 밖 | `%TEMP%/skill-exp-copy/` (`.claude/skills/`만 복사) | [with-skill-outside-repo.md](with-skill-outside-repo.md) |
| (b) 스킬 없음 | `%TEMP%/skill-exp-empty/` (빈 폴더) | [without-skill.md](without-skill.md) |

(a′)를 더한 이유: 저장소 안에서 실행하면 저장소 루트의 `CLAUDE.md`도 함께 읽힌다. 거기에 "모든 Supabase 테이블은 RLS 필수"라는 문장이 있어서, (a)만으로는 스킬의 효과인지 `CLAUDE.md`의 효과인지 가를 수 없다.
세 실행 모두 실행한 사람의 개인 설정(`~/.claude`)은 같은 조건으로 읽혔다.

## 스킬이 실제로 쓰였는지 확인한 방법

`--output-format stream-json --verbose`로 실행하면 진행 과정이 한 줄씩 JSON으로 나온다. 여기서 두 가지를 봤다.

1. 시작 줄(`"subtype":"init"`)의 `skills` 목록에 `supabase-rls-guard`, `team-design-rules`가 있는가 → (a)·(a′)에는 있고 (b)에는 없다.
2. Claude가 `Skill` 도구를 불렀는가 → (a)·(a′) 모두 `Skill {"skill":"supabase-rls-guard"}`를 호출했다. 도구 결과는 `Launching skill: supabase-rls-guard`였다. (b)는 도구를 쓰지 않고 바로 답했다.

사용자가 스킬 이름을 말하지 않았는데도, 머리말 `description`("테이블을 만들거나 SQL을 쓸 때마다 반드시 사용")을 보고 Claude가 스스로 스킬을 골랐다.

## 차이

| 항목 | (a)·(a′) 스킬 있음 | (b) 스킬 없음 |
|---|---|---|
| `Skill` 도구 호출 | 있음 | 없음 |
| `enable row level security` | 있음 (`create table` 바로 다음 줄) | 있음 (중간에 인덱스 생성 줄이 끼어 있음) |
| 본인 행 조회·추가·수정·삭제 정책 4개 | 있음 | 있음 |
| `grant ... to authenticated` | 있음 | 있음 |
| **자물쇠 점검 SQL** `select tablename, rowsecurity from pg_tables ...` | **있음** | **없음** |
| 정책 이름 | 스킬 예시와 같은 한국어 이름 (`"todos: 본인 조회"` 등) | 영어 이름 (`todos_select_own` 등) |
| 열 이름 | 스킬 예시와 같음 (`content`, `done`) | 다름 (`title`, `is_complete`) |

(a)와 (a′)의 결과는 사실상 같다. 차이는 줄바꿈과 점검 주석 문구 정도다. 그러니 위 차이는 `CLAUDE.md`가 아니라 스킬에서 나온 것이다.

## 해석

- **스킬이 호출되고 결과에 반영됐다.** 스킬이 있을 때만 마지막 자물쇠 점검 SQL이 붙었고, 정책·열 이름이 스킬 본문의 예시를 그대로 따랐다.
- **예상과 다른 점:** 스킬이 없어도 이번 모델(Sonnet)은 RLS를 켜고 정책까지 만들었다. 그래서 "스킬이 없으면 RLS가 빠진다"는 장면은 이번 실험에서 나오지 않았다. 강의에서는 이렇게 설명하는 편이 정확하다.
  - 요즘 모델은 RLS를 알아서 넣는 경우가 많다. 하지만 **항상**은 아니고, 모델이나 질문 방식이 바뀌면 빠질 수 있다.
  - 스킬은 "매번 같은 규칙"을 따르도록 돕는 장치다. 이번에도 점검 단계와 스킬 예시의 이름(정책·열 이름)은 스킬이 있을 때만 지켜졌다.
- **한계:** 조건마다 한 번씩만 실행했다. 모델 응답은 확률적이라 같은 명령을 다시 돌리면 결과가 달라질 수 있다. 사용량을 아끼려고 반복 실행은 하지 않았다. 실행 환경(개인 플러그인·스킬이 많이 깔린 PC)도 수강생의 깨끗한 환경과 다르다.
- 원본 JSON 로그는 개인 설정 목록이 담겨 있어 저장소에 넣지 않았다. 위 표의 근거(init의 `skills` 목록, `Skill` 도구 호출)만 결과 파일에 옮겨 적었다.

## 수업에서 다시 해 보기

차이를 더 뚜렷하게 보여 주려면 `team-design-rules`로 같은 실험을 하면 된다. 예: "로그인 버튼 하나 있는 페이지를 만들어 줘". 스킬이 없으면 YU Blue `#153974`, 모서리 6px, Pretendard 같은 팀 고유 값이 나올 수 없다. (이번에는 실행하지 않았다.)
