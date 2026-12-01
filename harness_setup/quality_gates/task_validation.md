# task_validation 게이트 (독립 검증)

- **목적:** 태스크의 수용 기준을, 그 변경을 구현하지 않은 별도 세션이 직접 실행·관찰해 기준별로 PASS·FAIL을 판정한다.
- **선행 조건:** 해당 태스크의 `verification`에 든 lint·unit·e2e가 이미 PASS여야 한다. 앞 게이트가 실패하면 이 게이트를 열지 않는다.

## 실행 수단 (확인함, 2026-12-01)
- **기본:** 새 Claude Code CLI 세션 `claude -p`. `--resume`·`--continue` 없이 `--no-session-persistence`를 붙여 구현 대화를 이어받지 않게 한다.
  ```powershell
  claude -p (Get-Content harness_setup/evidence/<id>/handoff.md -Raw) --no-session-persistence --model opus `
    --allowedTools "Read,Glob,Grep,Bash(npm run *),Bash(ego-browser *),Bash(node *),Bash(git diff *),Bash(git log *)" `
    --output-format text > harness_setup/evidence/<id>/validation.md
  ```
- **대안:** Agent 도구의 새 `general-purpose` 에이전트. 부모 대화를 상속하는 `fork`는 쓰지 않는다.
- **연결 확인:** `claude -p --no-session-persistence --model haiku`로 새 세션이 저장소 파일을 읽고 결과를 돌려주는 것을 확인했다(`plan_setup` 파일 수 38개를 정확히 보고함).

## 검증자에게 넘기는 것 (`handoff-template.md`를 채워 `harness_setup/evidence/<id>/handoff.md`로 저장)
- 태스크 id, 수용 기준 원문, 관련 PRD 요구·NFR 원문, 필요한 설계 절(ARCHITECTURE 해당 절)
- 대상 코드 위치와 커밋 해시(또는 변경 파일 목록), 실행 방법(`npm run …`, 정적 서버 주소)
- 허용 데이터: 로컬 fixtures, 요청 가로채기. DB 태스크는 `.env.local`의 테스트 사용자만 쓰고 값은 출력하지 않는다.
- 잔여 예산과 제한 시간

**넘기지 않는 것:** 구현자의 추론, 자체 판정, STATE·LOG 전체.

## 검증자 규칙
- 제품 코드, 수용 기준, 테스트 단언을 고치지 않는다. 필요하면 별도 임시 확인 스크립트는 쓸 수 있다.
- 수용 기준마다 다음 중 하나와 재현 증거(실행한 명령, 출력 발췌, 캡처 경로)를 돌려준다.
  - `PASS`
  - `FAIL`
  - `판정 불가(환경 문제)`
- 테스트가 통과했다는 사실만으로 PASS를 주지 않는다. 기준이 말하는 화면·값·파일을 직접 관찰한다.

## 판정
- 모든 기준이 PASS일 때만 태스크를 `completed`로 바꾼다.
- 하나라도 FAIL이면 구현으로 돌아간다. 수정이 생기면 이전 판정은 무효가 되고, 다른 새 세션이 다시 판정한다.
- 결과는 `harness_setup/evidence/<id>/validation.md`에 보존하고 `plan_setup/LOG.md`에 요약한다.
- 사람 확인이 필요한 기준(Google 실로그인, 휴대폰, 리허설 시간)은 "미검증(사람 확인)"으로 남기고 PASS로 세지 않는다.
