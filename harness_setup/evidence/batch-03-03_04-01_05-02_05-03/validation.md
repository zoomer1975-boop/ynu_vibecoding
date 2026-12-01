# 묶음 독립 검증 결과 (03-03·04-01·05-02·05-03)
- 검증자: Paseo 탭 60cf66ea (claude-sonnet-5-5, 새 세션) · 대상 커밋 460f027 · 2026-12-01
A(03-03) 1·2·3 PASS → A 종합 PASS (mole-ranking unit 30/30, e2e 포함 44/44)
B(04-01) 1·2·3 PASS → B 종합 PASS (before가 04-todo-db/final과 같음)
C(05-02) 1 PASS · 2 PASS · 3 판정 불가(가이드 명령으로 새로 설치한 증거 없음) + docs-site e2e 1건 실패(사이드바 테스트가 "참고" 그룹을 몰랐음) + 한글 앵커 링크가 대상 절로 이동하지 않음(NFD/NFC) → C 종합 FAIL
D(05-03) 1 PASS → D 종합 PASS (공식 문서 5곳 대조)
참고(조정자 반영): 05-mole-ranking README의 "남의 이름(user_id)" 표현과 랭킹 두 줄 가능성 설명, 06-todo-redesign README의 "after는 요청 결과" 표현 수정
## C(05-02) 복구 (조정자)
- 사이드바 e2e: 일차 그룹 순서는 그대로 비교하고, 뒤에 붙는 "참고" 그룹만 허용
- 앵커: 제목에 {#install-trouble}·{#usage-limit}·{#plugin-trouble}를 지정하고 링크를 교체. 빌드 HTML에서 id 존재를 확인
- 설치 증거: 임시 CLAUDE_CONFIG_DIR에서 가이드 명령으로 새로 설치 → 성공, 2.2.4 enabled (plugin-check.md)
- docs-site e2e 13/13(포트 4189) → 새 검증 탭이 다시 판정
