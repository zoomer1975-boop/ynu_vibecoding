# phase-07-task-03 독립 검증 (2026-12-02)

대상: docs/TRD.md TD-009, docs-site/opencode/index.md (제품 파일·테스트 수정 없음)

## 확인 내용
- TD-009: 확인 날짜(2026-12-02), 출처 URL 7개, 사용자 결정(2026-12-02, 로그인·Claude Agent는 기록으로만), 미확인 2건(로그인 없이 무료 모델 사용 가능 여부, 카드 필요 여부)과 확인 방법(새 PC 실기 시험) 모두 있음. OQ-105 행은 아직 "2026-12-15 무렵 재확인"으로 남아 있음(기준 밖, 참고).
- 가이드와 TD-009 일치: 설치 파일 opencode-desktop-win-x64.exe(베타)·zip 대안, `opencode` 실행, `/models`에서 Free 모델, 학습 사용 경고, 카드·결제 요구 시 입력하지 말고 강사 호출, 확인 날짜 2026-12-02.
- 가이드에 `/connect`, 계정 로그인 단계, Claude Agent 경고, 모델 이름 고정 나열 없음(grep 확인. "로그인"은 개인정보 예시 문구 1건뿐).
- 공식 페이지 직접 재확인(curl): docs/zen에 "for a limited time" 11회, docs/models·docs/zen에 `/models` 언급, docs/에 "Windows package managers are not supported" 확인. download 페이지의 .exe 파일명은 정적 HTML에 없어(스크립트 렌더링으로 보임) 직접 확인하지 못함 → 조정자 표를 따름.
- `node --test tests/unit/beginner.test.mjs tests/unit/docs-site.test.mjs`: 87 pass / 0 fail.

기준 1 | PASS | TD-009에 날짜·출처·결정·미확인과 확인 방법이 있고 가이드와 모순이 없다. 핵심 사실 2건은 공식 페이지로 재확인, .exe 파일명은 직접 확인 못함.

종합: PASS
