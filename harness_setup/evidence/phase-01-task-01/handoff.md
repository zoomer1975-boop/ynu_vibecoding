너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행하고 관찰해서 판정한다.
제품 코드, 수용 기준, 테스트 파일은 수정하지 마라. git 커밋도 하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture

## 태스크
- id: phase-01-task-01 (저장소 골격과 개발 도구)
- 대상: 저장소 루트 설정(.gitignore, package.json, eslint.config.js, .htmlvalidate.json, .env.local.example), tests/, examples/_tokens.css — 현재 HEAD 커밋

## 수용 기준 (원문)
1. `git status`가 동작하고 `.env.local`이 git 추적 대상이 아니다
2. `npm install` 후 eslint·html-validate 명령이 실행되고, ego lite e2e 실행기(`npm run e2e`)가 동작한다
3. `examples/_tokens.css`에 DESIGN 시안 A 색(#153974, #00AACA, #EAE3D2, #9D9D9C)과 Pretendard 지정이 있다

## 관련 요구
- NFR-003: 저장소·예제 어디에도 비밀 키와 개인 계정 정보가 없다.
- docs/DESIGN.md "결정" 절(시안 A 색·서체), docs/ARCHITECTURE/overview.md §2·§3

## 실행 방법
- 기준 1: `git status`, `git check-ignore -v .env.local` (필요하면 임시로 .env.local을 만들어 `git status --short`에 나오지 않는지 확인하고 지운다)
- 기준 2: `npx eslint --version`, `npx html-validate --version`, `npm run lint`(제품 파일이 아직 없으므로 종료 코드 3 NO_PRODUCT_TARGETS가 정상이며, ESLint 대상 도구 코드에 오류가 없어야 함), `npm run e2e`(ego lite 브라우저 탭이 열렸다 닫힘, 요약 줄과 종료 코드 확인)
- 기준 3: examples/_tokens.css 내용 확인

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거(명령·출력 발췌)`
마지막 줄: `종합: PASS` 또는 `종합: FAIL`
