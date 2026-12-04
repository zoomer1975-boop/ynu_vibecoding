# phase-09-task-03 독립 검증 (2026-12-04)

기준 1 | PASS | docs/TRD.md에는 1일차 시간·목표 값이 없다. "3일차 OAuth 1.5시간"만 있고 1일차와 무관하다. docs/ARCHITECTURE, instructor, docs-site, curriculum을 grep한 결과 프롬프트 0.5시간, To-Do 1.5시간, 슬라이드 16-20·33-40 같은 옛 값이 현행 문서에 남아 있지 않았다. docs-site/index.md의 1일차 표는 To-Do 1시간으로 맞다. curriculum.yaml day1 시간은 0.5+1.5+1+0.5+1+1+0.5 = 6.0이고, 슬라이드 장 범위는 2-9, 10-18, 19-27, 28-31, 32-39, 40-47, 48-51로 빈틈 없이 이어진다.
기준 2 | PASS | instructor/checklist.md 8절에 "1일차 대화 끊기 시연이 5분 안에 된다"와 "`CLAUDE.md` 규칙이 새 대화에서도 지켜진다" 항목이 있다. 오리엔테이션·프롬프트·To-Do 시간 리허설 항목, 9절 1일차 준비물, 리허설 기록 표 5행도 새 값(0.5/1/1시간)에 맞게 들어갔다.
기준 3 | PASS | docs/UNVERIFIED.md에 5-2절(#29~#32)이 추가됐다. #29는 프롬프트 1시간·To-Do 1시간 리허설, #30은 대화 끊기 시연 5분, #31은 CLAUDE.md 규칙, #32는 오리엔테이션 0.5시간 안의 LLM 기초다. 각 항목은 체크리스트 절·항목 이름과 연결된다.
기준 4 | PASS | 직접 실행해 관찰했다. lint PASS, unit 227/227, unit:slides PASS(파일 5개), unit:slides:test 17개 OK, 기본 빌드 exit 0, 로컬 빌드(DOCS_BASE) exit 0, e2e local pass 99·fail 0·skip 0. check_plan.py는 "41 tasks; errors: none".

추가 확인: ea8a91d·488761d 변경분에서 1일차 페이지에 Git·되돌리기·백업 안전망이 새로 들어간 곳은 없었다. 프롬프트 가이드 "되돌리기" 절은 기존 절의 번호만 4→6으로 바뀌었다. "되돌리기"는 기존 목표 문구와 요청 쪼개기 이유 설명에만 나오고, Git·백업은 새로 들어가지 않았다.

종합: PASS
