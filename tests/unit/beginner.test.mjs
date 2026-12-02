// NFR-009 코드 비노출 · NFR-010 보안 3가지 (PRD 추가 1, phase-08-task-01)
//
// 이 파일의 검사는 phase-08 뒤 태스크(08-02·08-03)의 완료 조건이다. 콘텐츠를 고치기 전에는 실패하는 것이 정상이다.
//
// NFR-010 표준 문구 — 가이드·슬라이드·체크리스트는 아래 세 문장을 이 순서로 쓴다(PRD 추가 1 사용자 결정 3).
//   ① 비밀 키(Secret key)는 어디에도 붙여 넣지 않는다.
//   ② AI에게 DB를 부탁할 때 "모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘"를 꼭 말한다.
//   ③ 대시보드 경고(Table Editor의 Unrestricted 표시, Security Advisor)로 확인한다.
// 검사는 SECURITY_STEPS 정규식으로 핵심 구절만 본다(존댓말 "붙여 넣지 않습니다" 등 어미는 자유).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SITE = join(ROOT, "docs-site");

// ── 설정(한곳) ─────────────────────────────────────────────

// 수강생 가이드에서 허용하는 코드 펜스 언어. 여기 없는 언어와 언어 표기 없는 펜스는 실패한다.
const ALLOWED_FENCE_LANGS = new Set([
  "text", // AI에게 줄 프롬프트
  "bash", "sh", "powershell", "ps1", "cmd", // 복사해 실행하는 터미널 명령(PRD 추가 1 제외 항목)
  "markdown", // SKILL.md·CLAUDE.md에 적는 자연어 지시문(skills/index, plugin/index). 프로그램 코드가 아니라 사람이 읽는 글이다(08-03 메모)
  "yaml", // capstone/plan의 태스크 파일 모양. 값이 한국어 수용 기준 문장이고 수강생은 status만 바꾼다
]);

// 강사용 접힘 영역: `::: details <제목>`에서 제목에 이 글자가 있으면 검사에서 뺀다.
const INSTRUCTOR_MARK = "강사";

// 수강생에게 보이면 안 되는 함수·API·SQL 이름(대소문자 구분, 글자 그대로). 파일 이름(config.js 등)과 개념어(RLS, 공개 키)는 넣지 않는다.
const FORBIDDEN_NAMES = [
  // PRD 추가 1 NFR-009 수용 기준 2 + 계획 초안
  "isPlaceholderConfig", "isValidTodo", "onAuthStateChange", "signInWithOAuth", "signOut", "redirectTo",
  "location.origin", "auth.uid()", "security_invoker", "rowsecurity", "pg_tables", "user_metadata", "getSession",
  "insert(", ".from(",
  // docs-site grep 보충(2026-12-02): 프롬프트·본문에 함수·API 이름으로 노출된 것
  "drawLotto", "nextMolePosition", "hitMole", "isHit", "tick()", "game.status",
  "addEventListener", "getElementById", "setInterval", "clearInterval", "textContent", "isComposing", "trim()",
  "Math.random", "new Set(", "sort((", "createClient", ".eq(", ".select(", ".delete(", ".update(",
];

// SQL 문법 이름(대소문자 무시)
const FORBIDDEN_SQL = [
  /\bcreate\s+policy\b/i,
  /\benable\s+row\s+level\s+security\b/i,
  /\bcreate\s+table\b/i,
  /\bgrant\s+(select|insert|update|delete|all|usage)\b/i,
  /\bwith\s+check\s*\(/i,
  /\busing\s*\(/i,
];

// NFR-010 대상 페이지와 세 핵심 구절(이 순서로 나와야 한다)
const SECURITY_PAGES = ["day3/supabase-security.md", "_partials/lock-check.md", "capstone/build.md", "capstone/presentation.md"];
const SECURITY_STEPS = [
  { name: "① 비밀 키 붙여 넣지 않기", re: /비밀 키[^\n]*붙여 넣지 않/ },
  { name: "② 모든 테이블에 RLS를 켜고", re: /모든 테이블에 RLS를 켜고/ },
  { name: "③ 대시보드 경고", re: /대시보드 경고/ },
];
const SECURITY_FORBIDDEN = ["pg_tables", "rowsecurity"];

// ── 해석 ───────────────────────────────────────────────────

function guidePages(dir = SITE) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".vitepress") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...guidePages(p));
    else if (e.name.endsWith(".md")) out.push(relative(SITE, p).split(sep).join("/"));
  }
  return out.sort();
}

/**
 * md를 줄 단위로 읽어 학습자에게 보이는 부분만 돌려준다.
 * - fences: 강사용 details 밖의 코드 펜스 { line, lang }
 * - includes: 강사용 details 밖의 `<<<` 코드 포함 줄 번호
 * - text: 강사용 details와 HTML 주석을 뺀 본문(펜스 안 포함)
 */
function parseGuide(md) {
  const lines = md.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, "")).split("\n");
  const fences = [];
  const includes = [];
  const kept = [];
  const stack = []; // 열린 ::: 컨테이너마다 강사용인지
  let fence = null; // { ch, len }
  lines.forEach((line, i) => {
    const hidden = stack.some(Boolean);
    if (fence) {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fence.ch && close[1].length >= fence.len) fence = null;
      if (!hidden) kept.push(line);
      return;
    }
    const open = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (open) {
      fence = { ch: open[1][0], len: open[1].length };
      const lang = open[2].trim().split(/[\s{:]/)[0].toLowerCase();
      if (!hidden) {
        fences.push({ line: i + 1, lang });
        kept.push(line);
      }
      return;
    }
    const box = line.match(/^\s*:{3,}\s*(.*)$/);
    if (box) {
      const head = box[1].trim();
      if (head) {
        const [name, ...rest] = head.split(/\s+/);
        stack.push(name === "details" && rest.join(" ").includes(INSTRUCTOR_MARK));
      } else stack.pop();
      if (!hidden) kept.push(line);
      return;
    }
    if (hidden) return;
    // 예외: 마크다운 지시서(.md, 예: SKILL.md) 포함은 코드가 아니다(허용 펜스 markdown과 같은 근거, 조정자 결정 2026-12-02)
    if (/^\s*<<<\s/.test(line) && !/^\s*<<<\s+\S+\.md(\{[^}]*\})?\s*$/.test(line)) includes.push(i + 1);
    kept.push(line);
  });
  return { fences, includes, text: kept.join("\n") };
}

function codeProblems(md) {
  const { fences, includes } = parseGuide(md);
  return [
    ...fences.filter((f) => !ALLOWED_FENCE_LANGS.has(f.lang)).map((f) => `${f.line}줄: 코드 블록 언어 '${f.lang || "(없음)"}'`),
    ...includes.map((n) => `${n}줄: 코드 파일 포함(<<<)`),
  ];
}

function nameProblems(md) {
  const { text } = parseGuide(md);
  return [
    ...FORBIDDEN_NAMES.filter((w) => text.includes(w)),
    ...FORBIDDEN_SQL.filter((re) => re.test(text)).map((re) => re.source),
  ];
}

function securityProblems(md) {
  const { text } = parseGuide(md);
  const problems = [];
  let from = 0;
  for (const step of SECURITY_STEPS) {
    const m = step.re.exec(text.slice(from));
    if (!m) {
      problems.push(step.re.test(text) ? `${step.name}: 앞 단계보다 먼저 나옴(순서)` : `${step.name}: 없음`);
      continue;
    }
    from += m.index + m[0].length;
  }
  for (const w of SECURITY_FORBIDDEN) if (text.includes(w)) problems.push(`수강생 단계에 ${w}`);
  return problems;
}

const read = (rel) => readFileSync(join(SITE, rel), "utf8");
const pages = guidePages();

// ── 검사기 자체 확인(통과해야 함) ──────────────────────────

test("검사기: 허용 펜스·강사용 details는 통과, 코드 펜스·언어 없음·<<<는 실패", () => {
  const ok = ["```text", "프롬프트", "```", "```powershell", "npm i", "```",
    "::: details 강사용 해설", "```sql", "select 1;", "```", "<<< @/../a.js", "drawLotto()", ":::"].join("\n");
  assert.deepEqual(codeProblems(ok), []);
  assert.deepEqual(nameProblems(ok), []);
  const bad = ["```js", "x", "```", "```", "y", "```", "::: details 답 보기", "<<< @/../a.js", ":::"].join("\n");
  assert.deepEqual(codeProblems(bad), ["1줄: 코드 블록 언어 'js'", "4줄: 코드 블록 언어 '(없음)'", "8줄: 코드 파일 포함(<<<)"]);
  assert.deepEqual(codeProblems("<<< @/../examples/x/SKILL.md"), [], ".md 지시서 포함은 허용");
  assert.deepEqual(codeProblems("<<< @/../examples/x/config.js"), ["1줄: 코드 파일 포함(<<<)"], ".js 포함은 실패");
});

test("검사기: 금지 이름은 본문·프롬프트 어디서든 잡고, 파일 이름·개념어는 통과", () => {
  assert.deepEqual(nameProblems("`config.js`와 `index.html`, RLS(자물쇠), 공개 키"), []);
  assert.deepEqual(nameProblems("```text\nredirectTo는 지금 주소로\n```"), ["redirectTo"]);
  assert.deepEqual(nameProblems("create TABLE 다음 줄"), [FORBIDDEN_SQL[2].source]);
  assert.deepEqual(nameProblems("<!-- isValidTodo 캡처 메모 -->"), []);
});

test("검사기: 보안 3가지는 순서대로 있어야 하고 pg_tables·rowsecurity는 강사용 details 안에서만 허용", () => {
  const good = "① 비밀 키(Secret key)는 어디에도 붙여 넣지 않습니다.\n② \"모든 테이블에 RLS를 켜고 본인 것만 보이게 해 줘\"\n③ 대시보드 경고로 확인\n::: details 강사 참고\npg_tables rowsecurity\n:::";
  assert.deepEqual(securityProblems(good), []);
  const swapped = "대시보드 경고\n비밀 키는 붙여 넣지 않습니다\n모든 테이블에 RLS를 켜고";
  assert.deepEqual(securityProblems(swapped), ["③ 대시보드 경고: 앞 단계보다 먼저 나옴(순서)"]);
  assert.deepEqual(securityProblems("rowsecurity"), [
    "① 비밀 키 붙여 넣지 않기: 없음", "② 모든 테이블에 RLS를 켜고: 없음", "③ 대시보드 경고: 없음", "수강생 단계에 rowsecurity",
  ]);
});

test("검사 대상 페이지: _partials 포함, node_modules·.vitepress 제외", () => {
  assert.ok(pages.includes("_partials/lock-check.md"));
  assert.ok(pages.length >= 25, `가이드 페이지 ${pages.length}개`);
  assert.ok(pages.every((p) => !p.startsWith(".vitepress") && !p.includes("node_modules")));
  for (const p of SECURITY_PAGES) assert.ok(pages.includes(p), `${p} 없음`);
});

// ── 실제 가이드 검사(페이지마다 하나) ─────────────────────

for (const rel of pages) {
  test(`NFR-009 코드 블록 없음: ${rel}`, () => {
    assert.deepEqual(codeProblems(read(rel)), [], `${rel}에 수강생용 코드가 있습니다`);
  });
  test(`NFR-009 함수·API 이름 없음: ${rel}`, () => {
    assert.deepEqual(nameProblems(read(rel)), [], `${rel}에 금지 이름이 있습니다`);
  });
}

for (const rel of SECURITY_PAGES) {
  test(`NFR-010 보안 3가지(순서)·pg_tables 없음: ${rel}`, () => {
    assert.deepEqual(securityProblems(read(rel)), [], `${rel} 보안 3가지`);
  });
}
