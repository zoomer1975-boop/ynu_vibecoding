// NFR-008: create table 바로 다음 SQL 문장이 그 테이블의 enable row level security여야 한다(사이에는 주석·공백만).
// 대상: create [unlogged] table [if not exists] …, create table … partition of …
// 임시 테이블(temp/temporary)은 public이 아닌 세션 전용 pg_temp 스키마에 생겨 API로 노출되지 않으므로 제외한다.
// 시연 예외: 파일 경로가 supabase/demo-unlocked.sql이고 첫 줄이 DEMO_MARK일 때만. 다른 파일의 표시는 문제로 보고한다.
export const DEMO_MARK = "-- DEMO-ONLY: RLS-UNLOCKED";
export const DEMO_FILE = "supabase/demo-unlocked.sql";

// 이름: 한글 등 유니코드 글자 허용, "따옴표 이름"(공백 포함 가능), 스키마.이름 (03-05 검증 참고 반영)
const NAME = String.raw`(?:"[^"]+"|[\p{L}\p{N}_$]+)(?:\.(?:"[^"]+"|[\p{L}\p{N}_$]+))?`;
const CREATE_RE = new RegExp(String.raw`^create\s+(?:(?:global|local)\s+)?(?:(temp|temporary|unlogged)\s+)?table\s+(?:if\s+not\s+exists\s+)?(${NAME})`, "iu");
// select … into [temp|unlogged] [table] 이름 … 도 새 테이블을 만든다
const SELECT_INTO_RE = new RegExp(String.raw`^select\b.*?\binto\s+(?:(temp|temporary|unlogged)\s+)?(?:table\s+)?(${NAME})`, "iu");
const ENABLE_RE = new RegExp(String.raw`^alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?(${NAME})\s+enable\s+row\s+level\s+security\b`, "iu");

function norm(name) {
  return name.replace(/"/g, "").replace(/^public\./i, "").toLowerCase();
}

// 세미콜론으로 문장을 나눈다. 주석은 공백으로 바꾸고, 문자열·따옴표 이름·$태그$ 블록 안의 세미콜론은 경계로 보지 않는다.
export function splitSqlStatements(sql) {
  const out = [];
  let cur = "";
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const c = sql[i];
    const d = sql[i + 1];
    if (c === "-" && d === "-") {
      const j = sql.indexOf("\n", i);
      i = j < 0 ? n : j;
      cur += " ";
    } else if (c === "/" && d === "*") {
      let depth = 1;
      i += 2;
      while (i < n && depth) {
        if (sql.startsWith("/*", i)) depth++;
        else if (sql.startsWith("*/", i)) depth--;
        else {
          i++;
          continue;
        }
        i += 2;
      }
      cur += " ";
    } else if (c === "'" || c === '"') {
      // E'…' 문자열은 백슬래시 이스케이프(\')를 쓴다
      const eString = c === "'" && /(^|[^\p{L}\p{N}_])[eE]$/u.test(cur);
      let j = i + 1;
      while (j < n && !(sql[j] === c && sql[j + 1] !== c)) j += sql[j] === c || (eString && sql[j] === "\\") ? 2 : 1;
      cur += sql.slice(i, j + 1);
      i = j + 1;
    } else if (c === "$" && /^\$(?:[A-Za-z_]\w*)?\$/.test(sql.slice(i, i + 64))) {
      const tag = sql.slice(i).match(/^\$(?:[A-Za-z_]\w*)?\$/)[0];
      const end = sql.indexOf(tag, i + tag.length);
      const j = end < 0 ? n : end + tag.length;
      cur += sql.slice(i, j);
      i = j;
    } else if (c === ";") {
      out.push(cur);
      cur = "";
      i++;
    } else {
      cur += c;
      i++;
    }
  }
  out.push(cur);
  return out.map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}

export function checkRlsSql(sqlText, filePath = "sql") {
  const problems = [];
  const path = String(filePath).replace(/\\/g, "/").replace(/^\.\//, "");
  const text = sqlText.charCodeAt(0) === 0xfeff ? sqlText.slice(1) : sqlText;
  const firstLine = text.split(/\r?\n/)[0].trimEnd();
  if (path === DEMO_FILE && firstLine === DEMO_MARK) return { problems, skipped: true, tables: [] };
  if (text.includes(DEMO_MARK)) {
    problems.push(`${path}: 시연 예외 표시(${DEMO_MARK})는 ${DEMO_FILE}의 첫 줄에서만 쓸 수 있습니다`);
  }

  const st = splitSqlStatements(text);
  const tables = [];
  const enabledAnywhere = new Set(st.map((s) => s.match(ENABLE_RE)).filter(Boolean).map((m) => norm(m[1])));
  st.forEach((s, i) => {
    const m = s.match(CREATE_RE) || s.match(SELECT_INTO_RE);
    if (!m || /^temp/i.test(m[1] ?? "")) return;
    const t = norm(m[2]);
    tables.push(t);
    const next = st[i + 1]?.match(ENABLE_RE);
    if (next && norm(next[1]) === t) return;
    if (!enabledAnywhere.has(t)) problems.push(`${path}: 테이블 ${t}에 enable row level security가 없습니다 (자물쇠 열림)`);
    else
      problems.push(
        `${path}: 테이블 ${t}의 create table 바로 다음 문장이 enable row level security가 아닙니다 (다음 문장: "${(st[i + 1] ?? "").slice(0, 60)}")`,
      );
  });
  return { problems, skipped: false, tables };
}
