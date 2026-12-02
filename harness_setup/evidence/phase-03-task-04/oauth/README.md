# Google 실로그인 캡처 (기준 3, 로컬) — 조정자, 2026-12-02

- 방법: 로컬 정적 서버를 http://127.0.0.1:5500 (Supabase Redirect URLs에 등록된 주소)에서 real 모드(강사 프로젝트 ① 실제 값 주입)로 띄웠다. ego lite로 `examples/04-todo-db/final`을 열었다.
- 흐름: [Google로 로그인] → accounts.google.com 계정 선택 → 동의(Supabase 프로젝트로 이름·이메일 공유) → 127.0.0.1:5500으로 복귀 → "이름님"과 [로그아웃] → [로그아웃] → 다시 [Google로 로그인]
- 저장소 캡처(개인정보 가림, NFR-003)
  - local-1-logged-out.png: 로그인 전
  - local-2-logged-in-masked.png: 로그인 뒤. 표시 이름 텍스트만 캡처 직전에 "강사(이름 가림)님"으로 바꿨다. 실제 화면에는 Google 계정 이름이 나왔다
  - local-3-logged-out-again.png: 로그아웃 뒤
- 가리지 않은 원본(계정 선택, 동의, 로그인 원본)은 개인정보가 있어 저장소 밖(강사 PC `C:/Users/Owner/ego/03-04-oauth/`)에 두었다.
- 남은 것: GitHub Pages에 배포된 앱 주소에서 같은 캡처. 앱 배포 주소가 정해지지 않았다(docs 워크플로는 가이드 사이트만 배포한다).
