# phase-08-task-03 handoff: 2일차 코드 설명 차시 재구성과 쉬운 말 프롬프트 (2026-12-02)

## 변경 파일

| 파일 | 내용 |
|---|---|
| `docs-site/day2/html-css-js.md` | 처음부터 다시 썼다. 뼈대·옷·동작 비유, F12 Elements로 제목 글자 바꿔 보기("웹페이지는 내 컴퓨터로 온 파일"), AI 실습 4개(글자·색·버튼 동작·To-Do 기능 추가). 실습마다 프롬프트, 기대 결과, "이건 HTML/CSS/JS 중 무엇을 바꾼 것일까?"와 답. 되돌리기 절(AI에게 되돌리기, `Esc` 두 번, 체크포인트 폴더 합류). 시간표 합 2시간. 막혔나요 0개 → 2개 |
| `docs-site/day1/web-basics.md` | `<<<` index.html과 태그 설명 제거. 세 파일은 같은 폴더에 있어야 한다는 말과 완성 캡처로 대체. 표의 `<button>` 예를 말로 바꿈 |
| `docs-site/day1/lotto.md` | STEP 2 프롬프트의 함수 이름 줄 삭제. "코드 읽기"를 쉬운 말 설명으로 대체. 막혔나요 프롬프트 2개를 화면 묘사로 바꿈. Console 오류 목록을 "복사해 AI에게"와 연결 확인 프롬프트로 바꿈 |
| `docs-site/day1/todo.md` | STEP 1·2·3 프롬프트에서 배열 모양, 함수 이름, "새 배열" 같은 구현 지시를 동작 묘사로 바꿈. "코드 읽기"를 한글 조합 설명으로 대체. 막혔나요 4개의 코드 설명을 화면 묘사 프롬프트로 바꿈 |
| `docs-site/day2/mole.md` | 상태 이름(ready/playing/ended), 함수·타이머 API 설명을 "게임의 세 단계" 표와 "시계" 비유로 대체. STEP 3, 응용 2, 막혔나요 프롬프트 3곳을 말로 바꿈 |
| `docs-site/day4/ai-design.md` | 검사는 원래 통과했다. 다만 Claude Code 프롬프트에 남아 있던 id 목록, `:root` 토큰, `script.js` 코드 지시를 "기능·문구·학교 색 유지"로 바꿈. "CSS 도형"을 "간단한 도형"으로, "index.html·style.css 내용 붙여 넣기" 안내를 삭제 |
| `docs-site/day4/harness-concepts.md` | 테스트 요청 프롬프트의 함수 이름을 "로또 추첨기에서 번호를 1,000번 뽑아도…"로 바꿈. "자물쇠 점검 SQL 실행"을 "대시보드 경고로 자물쇠 확인"으로 바꿈(08-02 방향) |
| `docs-site/skills/index.md` | SKILL.md `<<<` 두 개를 강사용 접힘으로 옮김. 학생용으로는 예시마다 "언제 쓰나 / 무엇을 지키게 하나"를 말로 적음. 실험 비교표의 SQL 문장을 말로 바꿈. 자동 호출 예를 "할 일을 저장할 테이블 만들어 줘"로 바꿈 |
| `docs-site/setup/index.md` | 9단계의 `html` 블록을 Claude Code 프롬프트("index.html 하나로 첫 웹페이지…")로 바꿈. Claude Code 설치(4단계)와 로그인(6단계)이 9단계보다 앞에 있다 |
| `docs-site/prompting/index.md` | 예 2·예 3의 함수 이름 줄을 바꿈. 예 6(DB)의 좋은 예를 NFR-010 표준 구절 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"로 바꿈. "SQL Editor에 붙여 넣어 실행"으로 결과 확인 문장을 고침. Console 오류 두 가지 설명을 쉬운 말로 바꿈 |
| `harness_setup/evidence/phase-08-task-03/handoff.md` | 이 문서 |

day1/wrap-up, day2/wrap-up, git-github, deploy는 검사에 걸리지 않았다. 훑어봤을 때 코드나 함수 이름도 없어서 고치지 않았다.

## `<<<`를 강사용 접힘으로 옮긴 이유 (조정자 판단 필요)

`tests/unit/docs-site.test.mjs`와 `tests/unit/beginner.test.mjs`가 서로 충돌한다.

- docs-site 139~154줄은 1~3일차 `<<<`가 5개 이상이어야 한다고 본다. 또 lotto, todo, mole, html-css-js, google-oauth마다 `^<<< @/../examples|supabase/`가 있어야 한다.
- docs-site 223~230줄은 skills에 `<<< @/../examples/07-skill-sample/.claude/skills/{team-design-rules,supabase-rls-guard}/SKILL.md`가 글자 그대로 있어야 한다고 본다.
- 4~5일차 `<<<`는 2개 이상이어야 한다(190줄).
- beginner는 강사용 details(`::: details …강사…`) **밖**의 `<<<`만 실패로 본다. NFR-009 수용 기준 1도 "강사용 접힘 영역은 예외"다.

공유 테스트는 수정 금지다. 그래서 `<<<`를 지우지 않고 `::: details 강사용 참고: …(수강생은 읽지 않아도 됩니다)` 안으로 옮겼다. 두 검사 모두 통과한다. 학생 본문에서는 코드가 사라졌다. 다만 접힘을 펼치면 누구나 볼 수 있다.

**공유 파일 변경안(선택):** 접힘에도 코드를 두지 않으려면 아래처럼 바꾼다. 그다음 6개 페이지의 강사용 접힘을 지우면 된다.
- docs-site.test 139~154줄: "1~3일차 `<<<` 5개 이상"과 "파일별 examples 포함 필수" 단언을 지운다. "`<<<`가 있다면 경로가 실제 파일을 가리킨다"는 검사만 남긴다.
- docs-site.test 226~227줄: SKILL.md `<<<` 필수를 "`examples/07-skill-sample/.claude/skills/<이름>/SKILL.md` 경로 언급"으로 바꾼다.
- e2e `docs-site.ego.mjs`의 skills `minCodeBlocks: 4`는 지금 접힘을 빼도 학생용 text·markdown 블록이 6개라 유지할 수 있다.

**08-02 주의:** `day3/google-oauth.md`에도 docs-site 테스트가 `<<< @/../(examples|supabase)/`를 요구한다. 지금은 남아 있어 통과한다(1~3일차 합계 6개). 지우려면 같은 방식(강사용 접힘)을 쓰거나 위 변경안이 필요하다.

## 검사 출력 발췌

```
> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> node --test tests/unit/beginner.test.mjs
ℹ tests 66  ℹ pass 63  ℹ fail 3
✖ NFR-009 함수·API 이름 없음: capstone/build.md         ← 08-02 대상
✖ NFR-010 보안 3가지(순서)·pg_tables 없음: capstone/build.md         ← 08-02 대상
✖ NFR-010 보안 3가지(순서)·pg_tables 없음: capstone/presentation.md  ← 08-02 대상
(08-03 대상 10개 페이지는 NFR-009 코드 블록·이름 검사 모두 통과)

> node --test tests/unit/docs-site.test.mjs
ℹ tests 21  ℹ pass 21  ℹ fail 0

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
✓ building client + server bundles...
✓ rendering pages...
build complete in 3.29s.
```
(beginner의 실패 수는 다른 워커가 동시에 고치는 중이라 실행 시점마다 달라진다. 처음 확인했을 때 08-02 대상 실패는 6건이었다.)

빌드 결과 확인:
- 강사용 접힘 5곳(html-css-js, skills, lotto, mole, todo)이 `details custom-block`으로 렌더된다.
- mole·lotto·todo의 막혔나요 상자는 각각 3·3·4개로 원래와 같다.
- 코드 블록 수는 skills 8개(e2e 기준 4 이상), ai-design 10개(기준 5 이상)다.
- e2e는 지시대로 실행하지 않았다.

## 기준별 자체 점검

| 수용 기준 | 결과 |
|---|---|
| html-css-js: 코드 읽기 없는 2시간 구성. 비유, F12로 "파일" 보기, AI 실습 3개 이상(글자·색·버튼 동작), 되돌리기 | 충족. 실습 4개(글자/색/버튼 동작/기능 추가). 각각 프롬프트·기대 결과·HTML/CSS/JS 질문(답 접힘). 되돌리기 2가지. 시간표 15+20+15+15+20+15+10+10=120분 |
| web-basics·lotto·todo·mole·ai-design·skills: 학생 본문에 `<<<` 없음, 프롬프트에 금지 함수 이름 없이 화면·동작 묘사 | 충족(beginner 통과). `<<<`는 강사용 접힘 안에만 있다(위 판단 참고) |
| setup·prompting·harness-concepts(08-01 보강 범위) | 충족(beginner 통과) |
| NFR-009 검사 통과, docs-site 로컬 빌드 | unit 통과, 빌드 성공. e2e는 조정자가 실행 |
| 제목·"N일차 · … · 배정 시간" 줄 유지, 학습 목표 = yaml goals | 유지. docs-site 테스트 통과 |
| 캡처 참조 유지, 막혔나요 개수 유지 이상 | 유지. html-css-js에 lotto-final·todo-final 캡처 추가, web-basics에 lotto-final 추가 |

## 2일차 1차시 새 구성 (HTML/CSS/JS 설명, 2시간)

| 순서 | 내용 | 시간 | 형식 |
|---|---|---|---|
| 1 | 웹의 세 가지 재료: HTML=뼈대, CSS=옷, JS=동작(로또 예) | 15분 | 설명 |
| 2 | F12 → Elements에서 제목 글자 바꾸기 → 새로고침하면 원래대로. "웹페이지는 내 컴퓨터로 온 파일" | 20분 | 따라 하기 |
| 3 | 실습 1 글자 바꾸기(로또 버튼·설명 문장) → 답: HTML | 15분 | AI 실습 |
| 4 | 실습 2 색 바꾸기(버튼 하늘색·hover) → 답: CSS | 15분 | AI 실습 |
| 5 | 실습 3 버튼 동작 바꾸기(7개, 보너스 표시) → 답: JS(+CSS) | 20분 | AI 실습 |
| 6 | 실습 4 To-Do "완료한 일 모두 지우기" 버튼 → 답: 셋 다 | 15분 | AI 실습 |
| 7 | 망가졌을 때 되돌리기: AI에게 되돌려 달라고 하기, `Esc` 두 번, 체크포인트 `final/` 폴더 합류 | 10분 | 설명+실습 |
| 8 | 확인 질문과 정리 | 10분 | 질문 |

## 슬라이드(08-05)가 따라야 할 변경 요점

- **day2 2~13장(d2-s1)**
  - HTML 태그·CSS 선택자·JS 코드 장(4·6·7·8·9·10장)을 없앤다.
  - 대신 ① 뼈대·옷·동작 비유 장(로또 완성 캡처) ② F12 Elements 글자 바꾸기 → 새로고침 장 ③ 실습 1~4 장을 넣는다. 실습 장은 프롬프트(code 레이아웃 허용)와 "HTML/CSS/JS 중 무엇?" 질문을 함께 둔다. ④ 되돌리기 장을 넣는다.
  - 시간 배분은 위 표를 따른다.
- **프롬프트 문구는 가이드와 글자까지 맞춘다.**
  - 로또 STEP 2: "작은 수부터 큰 수 순서로 보여 줘."에서 끝난다. 함수 이름 줄은 없다.
  - To-Do STEP 2: "앞뒤에 붙은 공백은 떼고 추가해 줘."
  - 두더지 STEP 2: "시작 전 → 게임 중 → 끝" 세 단계. STEP 3: "바로 전에 나온 구멍은 빼고 나머지 구멍 중에서 고르게 해 줘."
- **day2 22장(두더지 코드)**
  - `game.status`, `hitMole`, `isHit` 설명을 "게임의 세 단계" 표로 바꾼다(시작 전/게임 중/끝 × 화면 × 구멍을 누르면).
  - 타이머는 "시계" 비유로 설명한다. 다시 시작할 때 시계가 두 개면 두 배로 빨라진다.
- **day1 23장(HTML·CSS·JS 3종 예시)**
  - 코드 대신 세 파일 표를 쓴다(내용·모양·동작 / 뼈대와 가구·벽지·전등 스위치 / 말로 쓴 예).
  - "세 파일은 같은 폴더에" 한 줄을 넣는다.
- **day4 24장(diff 코드)**
  - 코드를 보여 주지 않는다. "AI가 무엇을 바꿨는지 쉬운 말로 목록을 달라고 한다"(ai-design STEP 4 프롬프트 마지막 줄)로 바꾼다.
- **Console 오류 안내**
  - 오류 이름을 풀이하지 않는다. "빨간 글씨를 복사해 AI에게 붙여 넣기, 뜻을 몰라도 된다"로 통일한다.
- **DB 프롬프트 예**(prompting 예 6, 스킬 자동 호출 예)
  - "할 일을 저장할 테이블을 만들어 줘. 모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘."를 쓴다. NFR-010 ②와 같은 구절이다.

## 추가: 조정자 결정 반영 (`<<<` 충돌, 2026-12-02)

조정자가 공유 테스트를 고쳤다. 고친 내용은 두 가지다.
- docs-site: 1~3일차 코드 포함 필수 조건을 없앴다. 이제 경로가 맞는지만 본다.
- beginner: `.md` 파일 포함을 허용한다.

그래서 위 "`<<<`를 강사용 접힘으로 옮긴 이유" 절은 더 이상 맞지 않는다. 바꾼 내용은 아래와 같다.

| 파일 | 변경 |
|---|---|
| `day1/lotto.md`, `day1/todo.md`, `day2/mole.md` | "강사용 참고: 체크포인트 step-2 동작 파일" 접힘과 그 안의 `<<<` .js를 완전히 지웠다. 접힘이 비어서 접힘도 함께 지웠다 |
| `day2/html-css-js.md` | "강사용 참고: 완성본 파일" 접힘과 `<<<` index.html 2개를 지웠다. 이제 페이지 끝은 "확인 질문" 답 접힘이다 |
| `skills/index.md` | SKILL.md `<<<` 2개를 강사용 접힘에서 본문으로 되돌렸다. 예시 1과 예시 2의 "언제 쓰나 / 무엇을 지키게 하나" 목록 바로 아래에 각각 둔다. 접힘은 지웠다 |

이제 학생 가이드 페이지(1·2일차, 스킬)의 `<<<`는 skills의 SKILL.md 2개뿐이다.

### 재실행 출력

```
> npm run lint
[lint] 대상 수: {"eslint":78,"html":25,"tokens":24,"sql":4,"skills":2,"secretScan":314} (시연 전용 SQL 예외 1)
[lint] PASS

> node --test tests/unit/beginner.test.mjs tests/unit/docs-site.test.mjs
ℹ tests 87
ℹ pass 87
ℹ fail 0

> MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site
✓ building client + server bundles...
✓ rendering pages...
build complete in 3.29s.
```

빌드 결과에서 skills 페이지 코드 블록은 8개다(e2e `minCodeBlocks: 4` 이상). e2e와 커밋은 하지 않았다.
