# opencode 공식 출처 재확인 (2026-12-02, 조정자 배정 조사)

| # | 우리 서술 | 판정 | 출처·원문 |
|---|---|---|---|
| 1 | 저장소가 anomalyco/opencode로 옮겨짐 | 일치 | github.com/sst/opencode → 301 → github.com/anomalyco/opencode |
| 2 | Windows는 패키지 관리자 미지원, zip 또는 데스크톱 설치 파일 | 부분 일치 | https://opencode.ai/docs/ "Windows package managers are not supported." 독립 실행 zip 3종: opencode-windows-x64.zip, -x64-baseline.zip, -arm64.zip. npm `@opencode/cli`(2.4.3, os에 win32 포함)도 있으나 Windows 실기 설치는 미확인. 구 패키지 `opencode-ai`(1.19.6, v1)는 쓰지 않는다 |
| 3 | 데스크톱 앱 | 일치 | https://opencode.ai/download 에서 opencode-desktop-win-x64.exe / -win-arm64.exe. README는 "Desktop app (BETA)"로 표기 |
| 4 | 무료 모델 여러 개, 일부 기간 한정 | 수정 | https://opencode.ai/docs/zen/ 무료 모델 11개 **전부** "for a limited time" |
| 5 | 일부는 입력 데이터를 학습에 씀 | 일치 | zen 문서: 기본은 zero-retention이지만 예외가 있다(Big Pickle, Tidepool, Seaglass, Iceman, Flint, Nemotron 등) |
| 6 | 무료 모델 카드 필요 여부 | 여전히 미확인 | 시작 절차 1단계가 "add your billing details and credits". 무료 모델의 예외 여부는 명시가 없다 → 실제 계정으로 확인 필요 |
| 7 | 모델 고르는 메뉴 | 보완 | https://opencode.ai/docs/models/ "Choose a model for the current session with `/models`" |
| 8 | 로그인 | 누락 | TUI의 `/connect` → OpenCode 선택 → OpenCode 계정 로그인(docs, zen). `opencode auth login`은 현재 문서에 없음 |
| 9 | Claude Pro 한도 때 보조 도구 | 주의 | https://opencode.ai/docs/providers/ "Claude Agent runs Claude Code on your machine" — Claude 플랜을 쓰므로 같은 한도. 한도 소진 시에는 Claude Agent가 아니라 무료(Free) 모델을 골라야 한다 |
| - | 실행 명령 | 확인 | https://opencode.ai/docs/cli/ "`opencode`: opens the full-screen terminal interface." |
