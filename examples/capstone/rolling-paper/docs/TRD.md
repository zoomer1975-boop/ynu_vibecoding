# TRD: 우리 반 롤링페이퍼

> `trd-generator` 스킬로 만든 예시 문서다. 근거: [PRD](PRD.md). 목표 작성 시간: TRD + Plan 합쳐 1시간 30분.

## TD-001 화면: 빌드 없는 HTML·CSS·JS 한 페이지 (확정)

- 선택: `index.html`·`style.css`·`script.js`·`config.js` 네 파일. 프레임워크·`npm run build` 없음.
- 근거: 종합 제작 규칙(3일차까지 배운 기술), PRD 2절(화면 3개를 한 페이지에).
- 대안: React → 3시간 안에 배울 수 없어 제외.
- 확인: Live Server로 열어 콘솔 오류 0개.

## TD-002 저장: Supabase 테이블 1개 `messages` (확정)

- 선택: Supabase(공개 키 + supabase-js UMD CDN). 테이블은 `messages` 하나.

  | 열 | 형식 | 규칙 |
  |---|---|---|
  | `id` | bigint | 자동 번호 |
  | `user_id` | uuid | 기본값 `auth.uid()`(화면에서 보내지 않음) |
  | `author_name` | text | 1~20자 |
  | `content` | text | 1~300자 |
  | `color` | text | `yellow`·`pink`·`sky`·`mint` 중 하나, 기본 `yellow` |
  | `created_at` | timestamptz | 기본 `now()` |

- 근거: FR-002~004, 테이블 2개 이하 규칙. 쪽지 색은 쓰는 사람이 정하므로 열 하나로 충분하다. **팀 결정(예시)**
- 확인: SQL을 실행한 뒤 Table Editor에서 열 6개가 보인다.

## TD-003 보안: 자물쇠(RLS) + 정책 3개 (확정)

- 선택: `create table` 바로 다음 줄에 `alter table … enable row level security`.

  | 동작 | 누가 | 정책 |
  |---|---|---|
  | 읽기 | 로그인한 사람 모두 | `for select to authenticated using (true)` |
  | 추가 | 본인 이름으로만 | `for insert to authenticated with check (auth.uid() = user_id)` |
  | 삭제 | 본인 쪽지만 | `for delete to authenticated using (auth.uid() = user_id)` |
  | 수정 | 아무도 | 정책 없음 |

- 근거: NFR-001, FR-004. 수정 정책을 남에게 열면 RLS는 열 단위로 막지 않아서 내용까지 고칠 수 있게 된다 → 좋아요 기능은 제외.
- 화면의 [지우기] 버튼을 내 쪽지에만 보여 주는 건 편의일 뿐이다. 실제로 막는 건 정책이다.
- 확인: PRD NFR-001의 자물쇠 점검 SQL 결과가 전부 true. 다른 계정으로 로그인해 남의 쪽지 삭제가 안 되는 것을 본다.

## TD-004 로그인: Supabase Auth + Google (확정)

- 선택: `signInWithOAuth({ provider: "google", options: { redirectTo: 지금 주소 } })`. 3일차 To-Do DB와 같은 코드.
- 확인: 로컬(127.0.0.1:5500)과 배포 URL 양쪽에서 로그인 → 이름 표시 → 로그아웃.

## TD-005 배포: GitHub Pages (확정)

- 선택: 팀 저장소 → Settings → Pages → `main` 브랜치. Supabase Authentication → URL Configuration의 Redirect URLs에 배포 주소 추가.
- 확인: 휴대폰에서 배포 URL로 로그인·쪽지 붙이기.

## TD-006 검증 수단 (확정)

- 손 검증: 발표 체크리스트(로그인, 자물쇠 점검 SQL, 다른 계정 삭제 시도, 390px, 콘솔 오류).
- 자동 검증은 하지 않는다(하네스·Loop는 사용량 한도 때문에 팀 실습에서 실행하지 않음). **팀 결정(예시)**
