// NFR-008: 모든 create table 뒤에 같은 파일 안에서 그 테이블의 RLS를 켠다.
// 시연 전용 파일은 첫 줄에 "-- DEMO-ONLY: RLS-UNLOCKED" 표시가 있을 때만 예외로 둔다.
export const DEMO_MARK = "-- DEMO-ONLY: RLS-UNLOCKED";

function norm(name) {
  return name.replace(/"/g, "").replace(/^public\./i, "").toLowerCase();
}

export function checkRlsSql(sqlText, fileLabel = "sql") {
  const problems = [];
  if (sqlText.trimStart().startsWith(DEMO_MARK)) return { problems, skipped: true, tables: [] };
  const noComments = sqlText.replace(/--[^\n]*/g, "");
  const created = [...noComments.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)].map((m) => norm(m[1]));
  const enabled = new Set(
    [...noComments.matchAll(/alter\s+table\s+(?:only\s+)?([\w."]+)\s+enable\s+row\s+level\s+security/gi)].map((m) => norm(m[1])),
  );
  for (const t of created) {
    if (!enabled.has(t)) problems.push(`${fileLabel}: 테이블 ${t}에 enable row level security가 없습니다 (자물쇠 열림)`);
  }
  return { problems, skipped: false, tables: created };
}
