---
id: phase-03-task-04
status: completed
phase: "03"
depends_on: [phase-03-task-02, phase-03-task-03, phase-03-task-05, phase-03-task-06]
blocked_by: ["강사 Supabase 프로젝트 ① 생성·schema 적용, .env.local(URL·공개 키·테스트 사용자 A/B), Google OAuth 클라이언트, GitHub push·Pages 승인 필요"]
acceptance_criteria:
  - "rls-check.mjs 7개 항목이 모두 기대대로 나온다(A/B 격리, 비로그인 쓰기 거부, public 테이블 rowsecurity 전부 true)"
  - "04·05 final이 실제 DB에서 새로고침·재로그인 후에도 데이터를 유지한다"
  - "Google 로그인 → 이름 표시 → 로그아웃 캡처가 로컬과 GitHub Pages 양쪽에 있다"
  - "배포 URL이 휴대폰 브라우저에서 열린다(강사 확인)"
verification: [lint, unit, e2e, task_validation]
---

# phase-03-task-04 강사 Supabase 실연동 검증과 배포 확인

- 관련 요구·결정: FR-013, FR-014, FR-015, FR-016, FR-017, NFR-008
- 설계: [ARCHITECTURE overview](../../../docs/ARCHITECTURE/overview.md) §8
- 범위: 강사 프로젝트 ① vibe-course에 schema.sql 적용, rls-check.mjs 실행, 04·05 final을 실제 DB로 e2e, Google 로그인 수동 확인(ego lite 캡처), GitHub Pages 배포 후 휴대폰 확인, RLS 꺼진 테이블의 대시보드 표시 캡처.
- 차단 해소 조건: 강사 Supabase 프로젝트 ① 생성·schema 적용, .env.local(URL·공개 키·테스트 사용자 A/B), Google OAuth 클라이언트, GitHub push·Pages 승인 필요
- 완료 판정(2026-12-02)
  - 기준 1·2: 독립 검증 자동 PASS. rls-check 1~6 PASS, e2e:db 4/4. 7번 rowsecurity SQL은 강사 확인(사용자 보고)이다
  - 기준 3: **사용자 결정으로 대체.** 예제 앱은 GitHub Pages에 배포된 적이 없어 배포 URL 캡처는 불가능하다. 로컬(127.0.0.1:5500) 실제 Google 로그인 캡처(evidence/phase-03-task-04/oauth/)로 완료하고, 배포 URL 로그인은 강사 리허설 항목(UNVERIFIED #2)으로 넘긴다
  - 기준 4: 강사 확인(사용자 보고, 가이드 사이트 배포 URL)
