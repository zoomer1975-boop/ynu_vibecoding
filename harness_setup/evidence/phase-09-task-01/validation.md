# phase-09-task-01 독립 검증 (2026-12-04)

기준 1 | PASS | d1-s3 1.0h, d1-s6 1.0h, 1일차 합계 0.5+1.5+1+0.5+1+1.0+0.5=6h. d1-s3 목표 3개·d1-s1 목표 3개가 PRD 추가 2 문구와 같음. gen-curriculum.mjs 재실행 후 curriculum.md 추가 변화 없음(생성기 산출).
기준 2 | PASS | 홈 오리엔테이션에 다음 말 예측(자동완성 비유)·토큰·컨텍스트·환각과 직접 확인·사람 피드백, 연표 10줄, 출처 절 있음. 코드 블록 0개, 수식 없음. 직접 연 출처: arXiv 1706.03762 v1 2017-06-12(Transformer), OpenAI ChatGPT 2022-11-30, Anthropic Claude 4 글 2025-05-22 "Claude Code is now generally available", Claude 3.7 글 2025-02-24 Claude Code 연구용 미리보기, GPT-3 arXiv 2020-05-28·1,750억 매개변수, GPT-4 OpenAI 2023-03-14, Anthropic Introducing Claude 2023-03-14, OpenAI GPT 2018-06-11, BERT arXiv 2018-10-11, InstructGPT arXiv 2022-03-04. 모두 문서 기재와 일치. ELIZA(DOI 페이지 403)·NIPS 2012는 연도만 서지 정보로 확인(1966·2012 일치).
기준 3 | PASS | /prompting/ 2절 다음 3절 "요청은 한 번에 하나씩", 4절 "작업 하나 = 대화 하나". 판단 기준 한 줄, 4단계 표, 나쁜 예/좋은 예 1쌍, 체크리스트 3개, 증상 3, 규칙 3, 주의 한 줄, 4일차 /skills/ 연결, 선택 시연 5분 포함. 뒤 절은 5~8절로 밀림. 지시서 작업 1·2 요지 누락 없음. todo 페이지 STEP 순서 차이는 "원칙은 같다" 안내 있음.
기준 4 | PASS | todo 단계 시간 15+15+15+15=60분, 배정 시간 1시간. diff상 기능 수용 기준 변경 없음(시간 표·안내 추가만). wrap-up에 두 습관 한 줄씩 추가.
기준 5 | PASS | day1/todo·wrap-up diff에 Git·커밋·백업·되돌리기 신규 안내 없음. 프롬프트 페이지 6절 되돌리기는 기존 절(번호만 4→6). 3절 본문의 "되돌리기도 어렵습니다"는 쪼개기의 이유 설명이며 안전망 안내가 아님. (참고: d1-s3 목표 문구가 "되돌릴 수 있다"에서 "되돌리기를 안다"로 PRD 문구대로 바뀜.)
기준 6 | PASS | npm run lint PASS, npm run unit 227/227 통과, unit:slides PASS, vitepress 빌드 성공, e2e docs-site local pass 27·fail 0.

종합: PASS
