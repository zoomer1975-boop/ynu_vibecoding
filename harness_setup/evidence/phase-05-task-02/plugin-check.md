# phase-05-task-02 플러그인 설치·호출 확인 (2026-12-01)

환경: Windows 11, Claude Code CLI 2.1.331, Git Bash에서 실행. 개인 경로·계정 정보는 지웠다.

## 1. 설치 상태 (재설치하지 않음)

이 PC에는 가이드와 같은 명령으로 이미 설치되어 있어 다시 설치하지 않았다. 등록·설치 상태만 확인했다.

```text
$ claude plugin marketplace list
  ❯ harness-loop-fullstack-kor
    Source: GitHub (GangJaeYu/harness_loop_full_korean)

$ claude plugin list
  ❯ harness-loop-fullstack-kor@harness-loop-fullstack-kor
    Version: 2.2.4
    Scope: user
    Status: ✔ enabled
```

- 마켓플레이스 출처 `GangJaeYu/harness_loop_full_korean`, 플러그인 ID `harness-loop-fullstack-kor@harness-loop-fullstack-kor`가 가이드(/plugin/)의 명령과 같다.
- `claude plugin --help`: `install|i <plugin>`, `enable`, `disable`, `details`, `marketplace add|list|remove|update` 등이 있다. 터미널에서 `claude plugin install …`·`claude plugin marketplace add …`로도 같은 일을 할 수 있음을 확인했다(가이드는 세션 안의 `/plugin` 명령을 기준으로 쓴다).

## 2. 스킬 호출 (1회, haiku)

빈 임시 폴더에서 실행:

```text
$ claude -p "/harness-loop-fullstack-kor:idea-brainstorm 테스트용: 할 일 앱. 파일은 만들지 말고, 이 스킬의 이름과 첫 단계에서 할 일을 한 문장으로만 답해." --model haiku --no-session-persistence --max-turns 2 --output-format json
```

결과(요약): `"is_error": false`, `"subtype": "success"`, `"num_turns": 1`, 모델 `claude-haiku-5-5`, 비용 약 $0.007

```text
스킬 이름은 `harness-loop-fullstack-kor:idea-brainstorm`이고, 첫 단계는 README·기존 IDEA/PRD·코드를 먼저 조사해 이미 정해진 내용과 확인할 사실을 파악하는 것입니다.
```

답의 "README·기존 IDEA/PRD·코드를 먼저 조사"는 `skills/idea-brainstorm/SKILL.md`의 `## 진행` 첫 항목("README·기존 IDEA/PRD·코드를 먼저 조사한다")과 같다. 슬래시 명령으로 스킬 본문이 로드된 것으로 판단한다.

## 3. 확인하지 못한 것 (강사 리허설에서 확인)

- 새 PC에서 `/plugin marketplace add` → `/plugin install`을 처음부터 실행하는 과정. 특히 `/plugin install` 뒤에 열리는 **설치 범위 선택 화면**의 실제 문구와 캡처(TD-008).
- Git이 없는 PC에서 마켓플레이스 등록이 실패할 때의 실제 오류 문구.

## 가이드 명령으로 새로 설치하기 (조정자, 2026-12-01, 묶음 검증 C-3 "판정 불가" 보완)
- 기존 설치를 건드리지 않기 위해 임시 폴더를 CLAUDE_CONFIG_DIR로 지정한 빈 설정에서, 가이드(/plugin/)의 명령 두 줄을 터미널 형식으로 실행했다.
  - `claude plugin marketplace add GangJaeYu/harness_loop_full_korean` → `✔ Successfully added marketplace: harness-loop-fullstack-kor`
  - `claude plugin install harness-loop-fullstack-kor@harness-loop-fullstack-kor` → `✔ Successfully installed plugin: harness-loop-fullstack-kor@harness-loop-fullstack-kor (scope: user)`
  - `claude plugin list` → `Version: 2.2.4, Scope: user, Status: ✔ enabled`, 캐시에 skills/ 아래 스킬 폴더 13개 확인(architecture-generator, bug-fix, code-to-docs …)
- 빈 설정에는 로그인 정보가 없어 스킬 호출(claude -p)은 하지 않았다. 호출은 위 기록(기존 설치, haiku 1회)으로 확인했다. 임시 설정 폴더는 확인 뒤 삭제했다.
- 세션 안의 `/plugin install`(설치 범위를 고르는 화면)은 대화형이라 자동 확인할 수 없다. 리허설에서 캡처한다(강사 체크리스트).
