너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 확인해 판정한다. 제품·문서·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라.

## 태스크
- id: phase-04-task-02 (스킬 예시 2종, FR-020, NFR-008)
- 대상: 커밋 e980244 의 examples/07-skill-sample/** (SKILL.md 2개, README.md, experiment/)

## 수용 기준 (원문)
1. 두 SKILL.md 모두 1행부터 YAML 머리말(name, description)이 있다 (lint)
2. Claude Code CLI에서 스킬이 호출되고, 스킬 유무에 따라 결과가 달라지는 것을 캡처로 남긴다(예: rls-guard가 있을 때 생성 SQL에 enable row level security 포함)

## 관련 요구 (원문 발췌)
- FR-020: 스킬의 개념(마크다운으로 쓴 지시서), 폴더 위치, 작성법, 예시 스킬 1개 이상. 수용 기준: 가이드대로 만든 예시 스킬이 Claude Code CLI에서 호출되어 지시 내용이 결과에 반영되는 것을 확인할 수 있다.
- NFR-008/FR-014: 모든 테이블 RLS + 정책, 자물쇠 점검 SQL.
- 공식 형식: https://code.claude.com/docs/en/skills (머리말 1행 시작, name·description)

## 확인 방법
- 
> lint
> node tests/lint/run-lint.mjs examples/07-skill-sample

[lint] 범위: examples/07-skill-sample
[lint] 대상 수: {"eslint":0,"html":0,"tokens":0,"sql":0,"skills":2,"secretScan":7}
[lint] PASS
- experiment/ 결과물을 읽고 "스킬이 호출됐다는 증거"와 "결과 차이"가 기록에서 실제로 확인되는지 판단하라. 기준 2의 괄호 예시(RLS 포함 여부 차이)는 재현되지 않았다고 워커가 보고했다 — 예시가 재현되지 않은 것이 기준 미충족인지, 기준의 핵심(호출 + 지시 반영으로 인한 차이)을 충족하는지 근거를 들어 판단하라.
- 필요하면 직접 재현해도 된다: examples/07-skill-sample 폴더에서 `claude -p "할 일(todos) 테이블을 만드는 Supabase SQL을 써 줘. 설명 없이 SQL만." --model sonnet --no-session-persistence --output-format stream-json --verbose` 1회(사용량 절약 — 최대 1회). 출력에서 Skill 도구 호출을 찾아라. 개인 경로·계정 정보는 결과에 옮기지 마라.
- README가 FR-020 요소(개념·위치·작성법·호출법)를 갖췄는지 참고로 적어라.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
