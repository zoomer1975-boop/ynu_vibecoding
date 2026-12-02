::: lock 🔒 자물쇠 점검
테이블의 자물쇠(RLS)가 하나라도 열려 있으면, 공개 키만 가진 사람도 그 테이블을 읽고 고치고 지울 수 있습니다. 실습을 끝내기 전에 사람이 챙길 보안 3가지를 확인하세요.

1. **비밀 키(Secret key)는 어디에도 붙여 넣지 않는다.** 내 파일, AI 채팅, 캡처, GitHub에 `sb_secret_`으로 시작하는 키가 없는지 봅니다.
2. **AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다.** 오늘 만든 테이블을 이 문장과 함께 요청했는지 떠올려 봅니다.
3. **대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다.**
   - Supabase 대시보드 왼쪽 **Advisors → Security Advisor**를 엽니다. "Table publicly accessible"(RLS가 꺼진 테이블) 경고가 **없으면 통과**입니다.
   - **Table Editor**에서도 테이블 이름 옆에 자물쇠가 열렸다는 경고 표시(예: Unrestricted)가 없는지 봅니다.

경고가 보이면 AI에게 이렇게 말하고, 받은 SQL을 SQL Editor에 붙여 넣어 **Run** 합니다. 그다음 Security Advisor를 다시 엽니다.

```text
Supabase Security Advisor에 "Table publicly accessible" 경고가 떠. 모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘. SQL Editor에 붙여 넣을 SQL로 줘.
```
:::
