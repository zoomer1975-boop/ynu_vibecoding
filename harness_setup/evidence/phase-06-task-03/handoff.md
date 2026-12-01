너는 독립 검증자다. 아래 태스크의 수용 기준을 직접 실행·관찰해 판정한다. 제품·테스트·기준을 수정하지 말고 커밋하지 마라. 작업 폴더: C:\dev\vibe\vibeCodingLecture. ego 브라우저는 쓰지 마라. PowerPoint 렌더는 한 번에 하나(tasklist로 POWERPNT 확인 후).

## 태스크
- id: phase-06-task-03 (3일차 슬라이드 내용, RLS 경고 포함; FR-040, FR-014, NFR-008)
- 대상: 커밋 037ed74 의 slides/content/day3.yaml, slides/out/day3.pptx, slides/assets(새 파일), curriculum/curriculum.yaml(3일차 links.slides)·curriculum.md, 증거 harness_setup/evidence/phase-06-task-03/*sheet*.png

## 수용 기준 (원문)
1. curriculum/curriculum.yaml의 3일차 차시 links.slides에 덱 이름과 장 범위가 채워지고 실제 pptx 장 번호와 일치한다 (unit) — FR-001 잔여
2. warning 장이 3장 이상이다
3. 차시 순서·시간이 curriculum.yaml과 일치한다
4. 빈 노트 0장

## 관련 요구 (원문 발췌)
- FR-014 RLS 자물쇠 강조: 3일차 보안 파트의 가장 중요한 메시지. "RLS가 꺼진 테이블 = 공개 키만 있으면 누구나 읽고, 고치고, 지울 수 있는 테이블"을 위험 시연으로(RLS 끈 테이블에서 다른 사용자 데이터 조회·삭제 성공 → RLS 켜기 → 같은 요청 차단 확인). AI가 만든 SQL에 RLS가 빠질 수 있는 위험, "모든 테이블에 RLS를 켜고 정책을 만들어 줘" 요청. "RLS를 켜고 정책이 없으면 아무도 접근 못 함". 3일차 슬라이드에 RLS 경고 장 2장 이상(보안 파트 1장 이상 + DB 실습 마무리 1장 이상). overview §6-1: warning 장을 보안 파트 시작·끝과 DB 실습 마무리에.
- FR-015 OAuth 대표 오류, FR-016·017 실습, FR-040 노트·디자인, DESIGN 시각 기준.
- 시연 SQL 정본: supabase/demo-unlocked.sql, check.sql. 슬라이드의 SQL·콘솔 코드가 정본과 어긋나지 않는지 참고로.

## 실행 방법 (.venv\Scripts\python.exe)
- `.venv\Scripts\python.exe tests/slides/check_slides.py`, `npm run unit:slides:test`, `node --test tests/unit/curriculum.test.mjs`
- python-pptx 임시 스크립트(저장소 밖)로 section 장 번호·layout 종류(warning 개수와 위치)·노트를 직접 뽑아 대조.
- `powershell -File slides/render.ps1 -Deck slides/out/day3.pptx` → PNG를 열어 넘침·겹침·잘림, 경고 장의 눈에 띄는 정도 확인. 다시 빌드하지 마라.

## 돌려줄 형식
기준마다 한 줄: `기준 번호 | PASS / FAIL / 판정 불가 | 근거` · 참고(내용 정확성 포함) 별도 줄 · 마지막 줄: `종합: PASS` 또는 `종합: FAIL`
