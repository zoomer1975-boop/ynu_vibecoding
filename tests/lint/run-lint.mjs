// lint 게이트: 정적 오류만 본다. 파일을 고치지 않는다(--fix 없음).
// 사용: npm run lint                 → 저장소 전체
//       npm run lint -- examples/01-lotto supabase   → 지정 경로만
// 종료 코드: 0 통과 · 1 문제 발견 · 3 검사 대상 없음(통과 아님)
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { ESLint } from "eslint";
import { HtmlValidate, FileSystemConfigLoader } from "html-validate";
import { checkRlsSql } from "./checks/rls-sql.mjs";
import { checkSecrets } from "./checks/secrets.mjs";
import { checkTokens } from "./checks/tokens.mjs";
import { checkSkill } from "./checks/skills.mjs";

const ROOT = process.cwd();
const SKIP_DIRS = new Set(["node_modules", ".venv", ".git", "test-results", "playwright-report", "cache", "dist", "evidence", "fixtures", "__pycache__", "out"]);
const TEXT_EXT = /\.(js|mjs|cjs|ts|html|css|sql|md|json|yaml|yml|py|ps1|sh|txt|vue)$/i;

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name) || name === ".env.local") continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const rel = (p) => relative(ROOT, p).split(sep).join("/");
const scopes = process.argv.slice(2).map((s) => s.replace(/\\/g, "/").replace(/\/$/, ""));
const inScope = (p) => scopes.length === 0 || scopes.some((s) => rel(p) === s || rel(p).startsWith(s + "/"));

const all = walk(ROOT).filter(inScope);
const productJs = all.filter((p) => /^(examples|demo)\//.test(rel(p)) && p.endsWith(".js"));
const toolJs = all.filter((p) => /^(tests|supabase|slides|harness_setup|curriculum|docs-site)\//.test(rel(p)) && p.endsWith(".mjs"));
const html = all.filter((p) => /^(examples|demo)\//.test(rel(p)) && p.endsWith(".html"));
const styles = all.filter((p) => /^examples\//.test(rel(p)) && p.endsWith("style.css"));
const sqls = all.filter((p) => p.endsWith(".sql"));
const skills = all.filter((p) => p.endsWith("SKILL.md") && /^examples\//.test(rel(p)));
const texts = all.filter((p) => TEXT_EXT.test(p));

const problems = [];
const counts = {};

// 1) ESLint
const eslintTargets = [...productJs, ...toolJs];
counts.eslint = eslintTargets.length;
if (eslintTargets.length) {
  const eslint = new ESLint({ cwd: ROOT });
  const results = await eslint.lintFiles(eslintTargets);
  for (const r of results)
    for (const m of r.messages)
      if (m.severity === 2 || m.fatal) problems.push(`[eslint] ${rel(r.filePath)}:${m.line}:${m.column} ${m.message} (${m.ruleId})`);
}

// 2) html-validate
counts.html = html.length;
if (html.length) {
  const hv = new HtmlValidate(new FileSystemConfigLoader());
  for (const f of html) {
    const report = await hv.validateFile(f);
    for (const r of report.results)
      for (const m of r.messages) if (m.severity === 2) problems.push(`[html] ${rel(f)}:${m.line}:${m.column} ${m.message} (${m.ruleId})`);
  }
}

// 2-1) 예제 페이지 아이콘 지정: 없으면 브라우저가 favicon.ico를 요청해 콘솔에 404 오류가 남는다(FR-002 콘솔 오류 0)
for (const f of html.filter((p) => /^examples\//.test(rel(p)))) {
  if (!/<link[^>]+rel=["']icon["']/i.test(readFileSync(f, "utf8"))) problems.push(`[html] ${rel(f)}: <link rel="icon"> 가 없습니다(favicon 404 콘솔 오류 원인)`);
}

// 3) 디자인 토큰 일치
counts.tokens = styles.length;
if (styles.length) {
  const tokPath = join(ROOT, "examples", "_tokens.css");
  const tokens = existsSync(tokPath) ? readFileSync(tokPath, "utf8") : "";
  for (const f of styles) problems.push(...checkTokens(readFileSync(f, "utf8"), tokens, rel(f)).map((x) => `[tokens] ${x}`));
}

// 4) RLS 자물쇠 (NFR-008)
counts.sql = sqls.length;
let demoSkipped = 0;
for (const f of sqls) {
  const r = checkRlsSql(readFileSync(f, "utf8"), rel(f));
  if (r.skipped) demoSkipped++;
  problems.push(...r.problems.map((x) => `[rls] ${x}`));
}

// 5) SKILL.md 머리말
counts.skills = skills.length;
for (const f of skills) problems.push(...checkSkill(readFileSync(f, "utf8"), rel(f)).map((x) => `[skill] ${x}`));

// 6) 비밀 키
counts.secretScan = texts.length;
for (const f of texts) problems.push(...checkSecrets(readFileSync(f, "utf8"), rel(f)).map((x) => `[secret] ${x}`));

// 가이드 사이트(docs-site)의 설정·스크립트도 제품 산출물이다(FR-030)
const docsSiteJs = toolJs.filter((p) => /^docs-site\//.test(rel(p))).length;
const productTargets = productJs.length + html.length + sqls.length + skills.length + styles.length + docsSiteJs;
console.log(`[lint] 범위: ${scopes.length ? scopes.join(", ") : "저장소 전체"}`);
console.log(`[lint] 대상 수: ${JSON.stringify(counts)}${demoSkipped ? ` (시연 전용 SQL 예외 ${demoSkipped})` : ""}`);
if (problems.length) {
  for (const p of problems) console.log(p);
  console.log(`[lint] FAIL — 문제 ${problems.length}건`);
  process.exit(1);
}
if (productTargets === 0) {
  console.log("[lint] NO_PRODUCT_TARGETS — 검사할 제품 파일(예제·SQL·스킬)이 없습니다. 통과가 아닙니다.");
  process.exit(3);
}
console.log("[lint] PASS");
