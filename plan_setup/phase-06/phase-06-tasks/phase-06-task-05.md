---
id: phase-06-task-05
status: in_progress
phase: "06"
depends_on: [phase-06-task-02, phase-06-task-03, phase-06-task-04, phase-05-task-04, phase-05-task-05, phase-03-task-03]
acceptance_criteria:
  - "1~5일차 슬라이드의 프롬프트와 발표자 노트가 가이드(/day1/*, /day2/*)와 예제 README의 프롬프트·기대 결과와 어긋나지 않는다(노트가 말하는 동작이 슬라이드 프롬프트나 가이드 원문에 있다)"
  - "되돌리기 장은 Esc 두 번이 입력창이 비어 있을 때 메뉴를 여는 것과 터미널 명령으로 바꾼 파일은 되돌아가지 않는다는 한계를 담는다. 설치 순서는 가이드(/setup/)와 같다"
  - "고친 덱을 다시 렌더한 시트가 harness_setup/evidence/phase-06-task-05/에 있고 check_slides가 PASS다"
  - "프롬프트 장의 입력 대상 라벨이 실제 도구와 맞는다(day4 7·8장은 Claude Design) — layouts.py의 practice 라벨을 장마다 지정할 수 있게 한다"
  - "5일차 개발 언어 비교표의 모든 언어에 사용처·장단점·대표 서비스가 있다(FR-023), 발표 체크리스트 장에 필수 4개가 화면에 있다"
verification: [lint, unit, task_validation]
---

# phase-06-task-05 1~5일차 슬라이드 내용 정합 보완 (06-02 검증 참고, 06-03 워커 보고 반영)

- 관련 요구: FR-040, FR-002, FR-032
- 배경: phase-06-task-02 독립 검증은 PASS였지만, 판정 밖 참고로 내용 불일치를 짚었다.
  - 두더지 노트의 "상태 세 가지" 요청이 슬라이드 프롬프트에 없음
  - To-Do 완성 노트의 버튼 꺼짐·640px·빈 목록 안내 요청이 슬라이드 프롬프트에 없음
  - 로또 기록 지우기, To-Do 배열 요청 등이 축약됨
  - 되돌리기 조건과 한계가 빠짐
  - 설치 순서가 가이드와 다름(Git 먼저)
  - 터미널 실행 예시가 없음
  - 렌더 시트 일부가 수정 전 버전
- 06-03 추가: day3 랭킹 실습 장의 체크포인트·프롬프트는 05-mole-ranking README가 나오기 전에 script.js만 보고 짐작해 썼으므로 README와 맞춘다. warning 장 message를 목록으로 넘기는 방식을 layouts 공식 형식으로 정리할지 결정한다.
- 06-03 검증 참고(수정 필수): day3 45장 "남의 기록이 안 보인다"(scores는 누구나 조회) 문구 수정, 35장 Console 코드는 supabase.createClient로 새 클라이언트를 만들고 대상은 본인 외 특정 1행으로 좁히며 기대 결과를 "0행 또는 권한 거부(42501)"로, 13장 화면에 삭제 정책·A 행 insert를 보이게.
- 06-04 워커 보고: day4 16장 차시명("스킬·하네스·SDD/TDD 개념 + 하네스·Loop 시연")이 어색하게 줄바꿈됨 → layouts의 줄바꿈 또는 표시용 짧은 이름 검토. 언어별 대표 서비스 예는 강사 확인 필요.
- 06-04 검증 참고: day4 7·8 라벨(가장 중요), FR-023 표의 Kotlin·Java·Swift·SQL 장단점·서비스 누락, day5 27장 체크리스트 4번째 항목, Netflix·PayPal 문구 완화, 4~5일차 가이드(05-05) 작성 후 노트 대조.
- 범위: slides/content/day1~5.yaml, slides/layouts.py(라벨 파라미터), slides/out/day1·2.pptx, 증거. 가이드 1~3일차 페이지(05-04)의 프롬프트 원문과 맞춘다.
