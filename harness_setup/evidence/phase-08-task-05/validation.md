# phase-08-task-05 독립 검증

기준 1 | PASS | d2-s1 이름 "웹의 세 가지 재료(HTML·CSS·JS)", 2일차 제목 "웹의 재료, 게임 만들기, 배포", 학습 목표와 d3-s1 목표(보안 3가지)가 PRD 추가 1대로 바뀜. `gen-curriculum.mjs` 재실행 후 curriculum.md 변화 없음. 일차별 합계는 1~5일차 모두 6시간.
기준 2 | PASS | 5덱 모든 장 노트가 있음(빈 노트 0). SQL·JS·함수·API·`pg_tables`·`rowsecurity`·`check.sql` 패턴을 화면 글자에서 찾아 0건. code 장은 프롬프트·터미널 명령과 예외로 인정된 비코드(day4 9·37·38, day5 16·20·28)만 있음. day2 코드 장은 개념 장으로, day3 SQL·정책 장은 개념·결과 장으로 바뀜(day3 10 렌더 확인).
기준 3 | PASS | day3 18(보안 파트)·38(랭킹 마무리)·47(DB 실습 마무리) 세 장에 표준 3가지 문구가 같은 순서로 있음. 경고 장은 2장 이상 충족.
기준 4 | PASS | `unit:slides` PASS(5덱), `unit:slides:test` 17건 OK, `unit` 227/227, `lint` PASS. 임시 폴더에 다시 빌드한 5덱의 장 수(44/39/52/60/33), 화면 글자, 노트가 저장소 pptx와 모두 일치. 렌더 캡처 day3-10, day2-04 확인: 글자 넘침·깨짐 없음.
기준 5 | PASS | `unit`의 consistency 검사 통과. 장 수가 그대로이고 slides 범위(d3-s1 day3:2-18 등)가 유지됨.

참고: unit:slides:test는 stderr에 점만 찍어 PowerShell이 NativeCommandError로 표시하지만 결과는 OK. 저장소 slides/out은 덮어쓰지 않았고 제품 코드·테스트·커밋은 건드리지 않았다.

종합: PASS
