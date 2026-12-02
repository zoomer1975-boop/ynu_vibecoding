// e2e 게이트 실행기: 정적 서버를 직접 띄우고, 스펙마다 ego lite(ego-browser nodejs)로 실제 브라우저에서 실행한다.
// 사용: node tests/e2e/run-e2e.mjs local [스펙 이름 일부...]
//       node tests/e2e/run-e2e.mjs db [스펙 이름 일부...]
// 스펙: tests/e2e/*.ego.mjs (local), tests/e2e/*.db.ego.mjs (db)
// 종료 코드: 0 통과 · 1 실패 · 3 실행한 테스트 없음(통과 아님) · 4 skip만 있음(통과 아님)
import { spawn, spawnSync } from "node:child_process";
import { readdirSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const [project = "local", ...filters] = process.argv.slice(2);
const PORT = Number(process.env.E2E_PORT || 4173);
const BASE = `http://127.0.0.1:${PORT}`;
const RUN_ID = new Date().toISOString().replace(/[:.]/g, "-");
const EVIDENCE = join(ROOT, "harness_setup", "evidence", "tmp", `e2e-${project}-${RUN_ID}`);
mkdirSync(EVIDENCE, { recursive: true });

const dir = join(ROOT, "tests", "e2e");
const specs = readdirSync(dir)
  .filter((f) => (project === "db" ? f.endsWith(".db.ego.mjs") : f.endsWith(".ego.mjs") && !f.endsWith(".db.ego.mjs")))
  .filter((f) => filters.length === 0 || filters.some((x) => f.includes(x)))
  .sort();
if (specs.length === 0) {
  console.log(`[e2e] NO_TESTS — ${project} 스펙이 없습니다. 통과가 아닙니다.`);
  process.exit(3);
}

function readEnvLocal() {
  const p = join(ROOT, ".env.local");
  if (!existsSync(p)) return {};
  const env = {};
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2]) env[m[1]] = m[2];
  }
  return env;
}

async function waitHealthy(timeoutMs = 15000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const r = await fetch(`${BASE}/__health`);
      const t = await r.text();
      if (t === `ok ${ROOT}`) return true; // 다른 루트를 서비스하는 서버를 잘못 쓰지 않도록 루트까지 확인
    } catch { /* 아직 안 뜸 */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

// 같은 포트에 이미 무언가 떠 있으면 실행하지 않는다(엉뚱한 서버를 검사하지 않기 위해)
try {
  await fetch(`${BASE}/__health`);
  console.log(`[e2e] 포트 ${PORT}가 이미 사용 중입니다. E2E_PORT를 바꾸세요.`);
  process.exit(1);
} catch { /* 비어 있음 */ }

const env = project === "db" ? readEnvLocal() : {};
// .env.local 값(주소·키·이메일·비밀번호)은 로그·리포트·콘솔에 남기지 않는다(e2e.md db 규칙)
const secrets = Object.values(env).filter((v) => v.length >= 6).sort((a, b) => b.length - a.length);
const redact = (t) => secrets.reduce((acc, v) => acc.split(v).join("<redacted>"), String(t));
// db: 실제 접속값은 argv가 아니라 자식 환경 변수로만 넘긴다(/__mode?config=real 이 config.js에 넣는다)
const serverEnv = { ...process.env, E2E_SUPABASE_URL: env.SUPABASE_URL || "", E2E_SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY || "" };
const server = spawn(process.execPath, [join(ROOT, "tests", "support", "static-server.mjs"), String(PORT)], { cwd: ROOT, stdio: "ignore", env: serverEnv });
const results = [];
try {
  if (!(await waitHealthy())) throw new Error("정적 서버가 준비되지 않았습니다");
  for (const spec of specs) {
    const runner = join(EVIDENCE, `run-${spec}`);
    const ctx = { baseURL: BASE, spec, evidenceDir: EVIDENCE.split("\\").join("/"), env };
    writeFileSync(runner, `globalThis.__E2E = ${JSON.stringify(ctx)};\nawait import(${JSON.stringify(pathToFileURL(join(dir, spec)).href)});\n`);
    const entry = `await import(${JSON.stringify(pathToFileURL(resolve(runner)).href)})`;
    let out;
    try {
      out = spawnSync("ego-browser", ["nodejs", "-e", entry], { cwd: ROOT, encoding: "utf8", shell: false, timeout: 10 * 60 * 1000 });
    } finally {
      if (secrets.length) rmSync(runner, { force: true }); // 실행 파일에 담긴 .env.local 값을 증거 폴더에 남기지 않는다
    }
    const text = redact(`${out.stdout || ""}\n${out.stderr || ""}`).replace(/(eyJ[\w-]{10,}\.[\w-]+\.[\w-]+)/g, "<jwt>");
    writeFileSync(join(EVIDENCE, `${spec}.log`), text);
    const lines = text.split(/\r?\n/).filter((l) => l.startsWith("E2E_RESULT "));
    if (lines.length === 0) {
      results.push({ suite: spec, title: "(스펙 실행)", status: "fail", error: `결과 없음(exit ${out.status}). 로그: ${spec}.log` });
      continue;
    }
    for (const l of lines) results.push(...JSON.parse(l.slice("E2E_RESULT ".length)));
  }
} finally {
  server.kill(); // 직접 띄운 자식 프로세스만 종료
}

for (const r of results) console.log(`${r.status === "pass" ? "✔" : r.status === "skip" ? "-" : "✖"} [${r.suite}] ${r.title}${r.error ? ` — ${r.error}` : ""}${r.reason ? ` — ${r.reason}` : ""}`);
const pass = results.filter((r) => r.status === "pass").length;
const fail = results.filter((r) => r.status === "fail").length;
const skip = results.filter((r) => r.status === "skip").length;
writeFileSync(join(EVIDENCE, "e2e-report.json"), JSON.stringify({ project, base: BASE, specs, pass, fail, skip, results }, null, 2));
console.log(`[e2e] ${project}: pass ${pass} · fail ${fail} · skip ${skip} · 증거 ${EVIDENCE}`);
process.exit(fail ? 1 : pass === 0 ? (skip ? 4 : 3) : 0);
