# LOOP

> 준비 일시: 2026-12-01 · 합의 정본: [PRD §6 자율운영 합의](../docs/PRD.md) · 계획: [PLAN](../plan_setup/PLAN.md) · 상태: [STATE](../plan_setup/STATE.md) · 기록: [LOG](../plan_setup/LOG.md) · 하네스: [HARNESS](../harness_setup/HARNESS.md)

## 경계 (PRD 합의 요약, 원문은 PRD §6)
- **허용**
  - `vibeCodingLecture` 폴더 안의 코드·문서·슬라이드 생성·수정
  - 로컬 npm과 `.venv` 패키지 설치
  - 로컬 git 커밋
- **금지 / 강사 확인 필요**
  - PC 전역 설치 금지
  - GitHub push와 배포는 강사 확인 후
  - 외부 계정(Supabase, Google, GitHub) 설정은 강사가 직접 한다
  - 유료 서비스 사용 금지
- **기한:** 1차 완성 2026-12-15. 최종 기한은 강의일(2026-12-22 전후). 12/15에 남은 작업은 미완료로 정리해 보고한다.
- **사용량:** 정확한 토큰·비용은 측정할 수 없어서 "미확인"으로 둔다. 한도에 걸리면 풀릴 때까지 기다린 뒤 이어 간다.

## 실행 수단 (Paseo, 사용자 선택)

| 역할 | 수단 | 모델·추론 | 권한 모드 |
|---|---|---|---|
| 조정자 `phase-01-07-coordinator` | 지금 이 Paseo 세션(Claude Code) | Claude Opus 5.5 · medium | 기존 세션 그대로 |
| 구현 워커 `phase-NN-task-MM-worker` | Paseo 새 Claude 탭(`mcp__paseo__create_agent`, 같은 작업 공간) | Claude Opus 5.5 · medium (PRD 합의 모델) | `auto` (분류기 자동 승인) |
| 독립 검증 `phase-NN-task-MM-validation-worker` | Paseo 새 Claude 탭. 구현 대화를 이어받지 않는 새 세션 | Claude Sonnet 5.5 · medium (사용자 선택) | `auto` |
| 이미지 생성 | Paseo 새 Codex(ChatGPT) 탭 | `codex/gpt-6.2-sol` · low, `image_gen` 도구 | `auto` (기본 권한) |
| 화면 캡처·e2e | ego lite (`ego-browser nodejs`, `npm run e2e`) | — | — |

- 대체 규칙
  - 모델이 지원되지 않으면 같은 계열의 바로 이전 버전을 쓰고 LOG에 기록한다. 조용히 바꾸지 않는다.
  - 검증 탭을 띄울 수 없으면 `harness_setup/quality_gates/task_validation.md`의 `claude -p --no-session-persistence --model sonnet` 방식으로 대신한다.
- 워커가 권한 요청으로 멈추면 조정자가 처리한다(`respond_to_permission`).
  - 합의 범위 안의 명령(폴더 안 파일, 로컬 npm, node, ego-browser, git 로컬 커밋)은 허용한다.
  - push, 전역 설치, 폴더 밖 쓰기는 거부한다.
- **경로 시험 (2026-12-01)**
  - 이미지 Codex 탭: 성공. `image_gen`으로 PNG를 저장했다.
  - 구현 워커 탭: 성공. Sonnet 5.5·`auto` 모드 탭이 권한 요청 없이 실행했다. `npm run unit` 7/0, ego lite e2e 5/0, 둘 다 종료 코드 0. 검증 중 조정자가 만든 CRLF 줄 끝 변경을 워커가 찾아냈고, 조정자가 LF로 통일했다(`.gitattributes`).
  - 파이썬으로 문서를 고칠 때는 `newline=''`로 열어 줄 끝을 유지한다.
  - 검증 탭: 워커 탭과 같은 생성 경로를 쓴다. 단독으로 쓰는 `claude -p` 검증 경로는 따로 확인을 마쳤다.

## 배정과 충돌 방지
- **동시 작업:** 구현 워커 최대 3개, 무거운 작업은 동시에 1개(사용자 선택).
  - 무거운 작업: ego lite e2e, 하네스·플러그인을 돌리는 작업(04-03·04-04·04-06), PowerPoint 렌더링
  - 무거운 작업은 조정자가 순서를 정한다. 워커에게 "e2e는 조정자 허가를 받은 뒤 실행" 규칙을 준다.
- **작업 위치:** 같은 저장소 작업 트리를 쓰되, 태스크마다 쓰는 폴더가 겹치지 않을 때만 동시에 배정한다.
  - 예: `examples/01-lotto`와 `examples/02-todo`는 동시에 할 수 있다.
  - 공유 파일(`package.json`, `eslint.config.js`, `tests/support/*`, `tests/e2e/ego-lib.mjs`, `curriculum/curriculum.yaml`, `plan_setup/STATE.md`·`LOG.md`)은 **조정자만** 수정한다.
  - 워커가 공유 파일을 바꿔야 하면 변경안을 보고하고, 조정자가 반영한다.
- **커밋:** 조정자만 한다. 태스크가 completed 판정을 받은 뒤 그 태스크 파일들과 STATE·LOG를 함께 커밋한다.
- **e2e 포트:** 직렬 실행이라 4173만 쓴다. 사람이 직접 볼 때는 4180을 쓴다.
- **자원:** 사용 가능한 메모리가 약 6.3GB다. 메모리가 2GB 아래로 떨어지면 새 배정을 멈추고 동시 작업 수를 1로 줄인다. 다른 사람의 프로세스는 종료하지 않는다.
- **작업 선택:** `depends_on`이 모두 completed이고 차단이 없는 태스크 중 phase 번호가 빠른 순서로 고른다.
  - phase-03-task-04는 `.env.local`과 강사 준비가 확인되면 차단을 푼다.
  - 04-03·04-04의 실제 DB 검증은 프로젝트 ② 준비 뒤에 한다. 로컬 부분은 먼저 진행한다.

## 사이클 (태스크 하나)
1. 조정자가 태스크를 `in_progress`로 바꾸고 STATE에 워커 id와 시작 커밋을 기록한다.
2. 워커에게 다음을 넘긴다.
   - 태스크 파일 경로
   - 관련 PRD·ARCHITECTURE 절
   - 수정해도 되는 폴더
   - 공유 파일·커밋 금지 규칙
   - 하네스 명령(`npm run lint -- <경로>`, `node --test <파일>`, e2e는 조정자 허가 후)
3. 워커가 구현하고, 자기 범위의 lint·unit를 돌리고, 변경 파일 목록과 출력 발췌를 보고한다.
4. 조정자가 게이트를 다시 돌린다. 순서는 lint → unit → e2e(직렬)이고, 앞 게이트가 FAIL이면 수정을 다시 배정한다.
5. 독립 검증 탭을 새로 띄운다. `handoff-template.md`를 채워 넘기고 기준별 PASS·FAIL을 회수한다.
   - 결과는 `harness_setup/evidence/<id>/`에 보존한다.
   - 검증 탭에는 STATE·LOG 전체와 구현자의 판단을 넘기지 않는다.
6. 모든 기준이 PASS이면 `completed`로 바꾸고 커밋한다. FAIL이면 수정 후 **다른 새 검증 탭**으로 다시 판정한다.
7. phase의 모든 태스크가 끝나면 phase 묶음 기준과 통합 회귀(`npm run lint`, `npm run unit`, `npm run e2e` 전체)를 확인한다.

## 복구
- 실패를 다음 중 하나로 분류한다: 코드 결함 / 검사·문서 불일치 / 환경(ego lite, 포트, 한도) / 흔들림 / 판정 불가.
- 같은 방식의 수정은 3회까지만 한다. 진전이 없으면 그 전에 원인 분석으로 넘어간다: 관찰 → 가설 → 구분 실험 → 다른 전략. 전략은 LOG에 기록한다.
- 검사를 약하게 만들지 않는다. 대상 축소, 재실행으로 통과 만들기, 단언 삭제는 하지 않는다.
- 워커가 응답이 없으면 `get_agent_status`·`get_agent_activity`로 실제 상태를 확인한다. 조용하다는 이유만으로 중복 실행하지 않는다. 종료를 확인한 뒤에 다시 배정한다.
- 새 사용자 결정이나 권한이 필요한 작업은 그 작업과 그 작업에 의존하는 작업만 `blocked`로 둔다. 나머지는 계속한다. 질문 파일은 만들지 않는다.

## 재개 (세션이 끊겼을 때, 자동 재시작 없음)
1. 이 파일, STATE, LOG를 읽는다.
2. `git status`, `git log`로 마지막 커밋과 미커밋 변경을 확인한다.
3. `mcp__paseo__list_agents`로 살아 있는 워커·검증 탭을 확인한다.
4. STATE의 `in_progress` 태스크를 실제 변경과 대조한다. 완료되지 않은 결과는 다시 검증하고, 살아 있는 워커는 결과를 회수한다.
5. 누적 시도 횟수·전략·예산은 이어받는다. completed 태스크는 다시 구현하지 않는다.

## 종료와 최종 보고
- **끝내는 경우**
  - 모든 태스크가 completed가 됨
  - 남은 작업이 모두 차단되고 대안이 없음
  - 12/15 기한에 도달함
- **보고 내용**
  - 완료 범위와 미완료·차단 범위(재개 조건 포함)
  - 게이트 실행 증거 경로와 독립 검증 결과
  - 사람 확인 목록(Google 실로그인, 휴대폰, 리허설 시간, Pro 한도, Claude Design)
