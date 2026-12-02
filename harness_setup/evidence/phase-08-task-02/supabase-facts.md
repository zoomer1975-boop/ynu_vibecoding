# Supabase 대시보드 표시 사실 확인 (조정자 사전 조사, 2026-12-02)

공식 문서에서 확인한 것
- Security Advisor: 대시보드 Advisors → Security Advisor. 문서는 "Health, security, and performance checks"라고 설명한다.
  - RLS 규칙: `0013_rls_disabled_in_public`, 수준 ERROR, 요약 "Table publicly accessible"
  - 영향 설명: "Anyone with your project URL can read, edit, and delete all data in this table because Row-Level Security is not enabled."
  - 출처: https://supabase.com/docs/guides/database/database-advisors
- 주소·공개 키 위치: **Connect** 대화상자(URL과 publishable key), 또는 **Settings → API Keys**. Settings → API 페이지는 따로 없다.
  - 키 이름: Publishable key(`sb_publishable_…`), Secret key(`sb_secret_…`)
  - 출처: https://supabase.com/docs/guides/api/api-keys
- RLS 기본값: 문서에 "새 테이블은 RLS가 기본으로 켜진다/꺼진다"는 직접 서술이 없다.
  - "To enable RLS automatically on every new table, see Event triggers"라는 문장으로 보아 기본은 꺼짐으로 추정된다
  - 출처: https://supabase.com/docs/guides/database/postgres/row-level-security

문서로 확인하지 못한 것 (가이드에 단정해 쓰지 말고 docs/UNVERIFIED.md 사람 확인 항목으로 남긴다)
- Table Editor에서 RLS 꺼진 테이블에 붙는 표시 이름("Unrestricted" 등)
- 대시보드 Security Advisor에 실제로 보이는 경고 제목 문구

가이드 작성 지침
- 1차 확인 수단은 Security Advisor로 쓴다: "Security Advisor에 'Table publicly accessible'(RLS 꺼짐) 경고가 없으면 통과"
- Table Editor 표시는 보조 수단으로만 쓴다: "테이블 이름 옆에 자물쇠가 열렸다는 경고 표시(예: Unrestricted)가 없는지"
