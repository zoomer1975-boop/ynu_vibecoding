# phase-06-task-05 작업 기록 (구현 워커, 검증 전)

- 날짜: 2026-12-02
- 시트: 수정한 장만 모은 축소 시트(장 번호 표시). PowerPoint `slides/render.ps1`로 덱마다 한 번씩 렌더한 PNG로 만들었다.
  - day1-sheet-1~3: 8·11·13·15·18·20·27~30·35~38장
  - day2-sheet-1: 17~20장
  - day3-sheet-1~2: 13·32~35·37·38·47장
  - day4-sheet-1~2: 7·8·10·16·42·52·56장
  - day5-sheet-1~2: 4~10·12·15·22·29장
- 렌더에서 고친 것: day1 8장(번호 동그라미와 ①② 겹침), day1 11장(코드 마지막 줄 잘림, Consolas의 ①② 표시) → 다시 렌더해 확인.

## 명령 결과

| 명령 | 결과 |
|---|---|
| `.venv\Scripts\python.exe slides/build_slides.py day1 day2 day3 day4 day5` | 44·39·52·60·33장 |
| `.venv\Scripts\python.exe tests/slides/check_slides.py` | PASS(파일 5개) |
| `npm run unit:slides:test` | 14개 OK(라벨 매개변수 검사 1개 추가) |
| `node --test tests/unit/curriculum.test.mjs` | 10/10 |
| `npm run lint` | PASS |
| `npm run unit` | 154/154 |

## 장 범위 변경 (curriculum.yaml links.slides, curriculum.md 재생성)

- day3: d3-s3 29-38, d3-s4 39-47, d3-s5 48-52 (랭킹 실습 STEP 1~4를 4장으로)
- day5: d5-s1 2-13, d5-s2 14-17, d5-s3 18-26, d5-s4 27-33 (언어 비교를 Java·Kotlin, Swift, SQL 세 장으로)
