// FR-014·016·017, NFR-003·008: 3일차 SQL의 자물쇠(RLS)와 database.md 계약, rls-check.mjs의 판정 불가 처리
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkRlsSql, DEMO_MARK } from "../lint/checks/rls-sql.mjs";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const schema = read("supabase/schema.sql");

// 주석을 빼고 문장 단위(;)로 나눠 공백을 하나로 맞춘다
const statements = (sql) =>
  sql
    .replace(/--[^\n]*/g, "")
    .split(";")
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
const contractSql = () => {
  const md = read("docs/ARCHITECTURE/database.md");
  const section = md.slice(md.indexOf("## 3일차 실습"));
  return section.match(/```sql\n([\s\S]*?)```/)[1];
};

test("(a) schema.sql: 모든 테이블이 잠겨 있고 todos·scores를 만든다", () => {
  const r = checkRlsSql(schema, "schema.sql");
  assert.deepEqual(r.problems, []);
  assert.equal(r.skipped, false);
  assert.deepEqual(r.tables.sort(), ["scores", "todos"]);
});

test("(a') schema.sql: create table 바로 다음 문장이 그 테이블의 자물쇠 잠그기", () => {
  const st = statements(schema);
  for (const t of ["todos", "scores"]) {
    const i = st.findIndex((s) => s.startsWith(`create table public.${t} `));
    assert.ok(i >= 0, t);
    assert.equal(st[i + 1], `alter table public.${t} enable row level security`);
  }
});

test("(b) 음성 확인: 자물쇠 한 줄을 지우면 lint 검사가 잡는다", () => {
  const unlocked = schema.replace("alter table public.scores enable row level security;", "");
  assert.notEqual(unlocked, schema);
  const r = checkRlsSql(unlocked, "unlocked.sql");
  assert.ok(r.problems.length >= 1);
  assert.match(r.problems[0], /scores/);
});

test("(c) demo-unlocked.sql은 첫 줄 시연 전용 표시로 예외(skipped)이고 정리 단계가 있다", () => {
  const demo = read("supabase/demo-unlocked.sql");
  assert.equal(demo.split("\n")[0], DEMO_MARK);
  assert.equal(checkRlsSql(demo, "supabase/demo-unlocked.sql").skipped, true);
  assert.equal(checkRlsSql(demo, "supabase/other.sql").skipped, false); // 다른 경로면 예외 아님
  assert.match(demo, /enable row level security/);
  assert.match(demo, /drop table if exists public\.demo_unlocked/);
});

test("(d) schema.sql 문장이 database.md 계약과 같다(정책 이름·대상, grant 포함)", () => {
  const mine = statements(schema);
  assert.deepEqual(mine, statements(contractSql()));
  const policies = mine.filter((s) => s.startsWith("create policy"));
  assert.equal(policies.filter((s) => / on public\.todos /.test(s)).length, 4);
  assert.equal(policies.filter((s) => / on public\.scores /.test(s)).length, 2);
  assert.ok(mine.includes("grant select on public.leaderboard to anon, authenticated"));
  assert.ok(mine.some((s) => s.startsWith("create view public.leaderboard with (security_invoker = true)")));
});

test("check.sql: 자물쇠 점검 SQL이 들어 있다", () => {
  assert.ok(statements(read("supabase/check.sql")).includes("select tablename, rowsecurity from pg_tables where schemaname = 'public'"));
});

const script = fileURLToPath(new URL("../../supabase/rls-check.mjs", import.meta.url));
const runCheck = (envFile) => spawnSync(process.execPath, [script, "--env", envFile], { encoding: "utf8", timeout: 20000 });

test("(e) rls-check.mjs: .env.local이 없으면 종료 코드 3과 판정 불가", () => {
  const r = runCheck(join(mkdtempSync(join(tmpdir(), "rls-")), "없음.env"));
  assert.equal(r.status, 3, r.stdout + r.stderr);
  assert.match(r.stdout, /판정 불가/);
  assert.doesNotMatch(r.stdout, /] PASS|^PASS/m); // PASSWORD 같은 항목 이름은 제외
});

test("(e') rls-check.mjs: 값이 일부만 있어도 판정 불가이고 값은 출력하지 않는다", () => {
  const f = join(mkdtempSync(join(tmpdir(), "rls-")), "partial.env");
  const url = "https://unit-test-project.example.invalid";
  const key = "fake-anon-key-for-unit-test-1234567890";
  const pw = "fake-password-for-unit-test";
  writeFileSync(f, `SUPABASE_URL=${url}\nSUPABASE_PUBLISHABLE_KEY=${key}\nTEST_USER_A_EMAIL=a@example.invalid\nTEST_USER_A_PASSWORD=${pw}\n`);
  const r = runCheck(f);
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 3, out);
  assert.match(out, /판정 불가/);
  assert.match(out, /TEST_USER_B_EMAIL/); // 빠진 항목은 이름으로만 알려 준다
  for (const v of [url, key, pw, "a@example.invalid"]) assert.ok(!out.includes(v), "값이 출력됨");
  assert.doesNotMatch(out, /eyJ[\w-]{10,}/);
});

test("rls-check.mjs: database.md 확인 항목 7개를 모두 검사 항목으로 가진다", () => {
  const src = read("supabase/rls-check.mjs");
  for (let n = 1; n <= 7; n++) assert.match(src, new RegExp(`record\\(${n}, `), `항목 ${n}`);
});

// ── rls-check 판정: 가짜 fetch로 "기대한 이유의 거부"만 통과하는지 확인 ──
const rlsCheck = await import(new URL("../../supabase/rls-check.mjs", import.meta.url).href);
const fakeEnv = {
  SUPABASE_URL: "https://unit.example.invalid",
  SUPABASE_PUBLISHABLE_KEY: "fake-anon",
  TEST_USER_A_EMAIL: "a@x.invalid",
  TEST_USER_A_PASSWORD: "pa",
  TEST_USER_B_EMAIL: "b@x.invalid",
  TEST_USER_B_PASSWORD: "pb",
};
const res = (status, data) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(data) });
const DENY = (status = 401) => res(status, { code: "42501", message: "permission denied for table" });
// 올바르게 잠긴 프로젝트를 흉내 낸다. override(method, path, token, body)가 응답을 돌려주면 그것을 쓴다.
function fakeSupabase(override = () => null) {
  const calls = [];
  let todo = null;
  const fetch = async (url, { method, headers, body }) => {
    const path = url.replace(fakeEnv.SUPABASE_URL, "");
    const b = body ? JSON.parse(body) : undefined;
    const tok = headers.Authorization?.replace("Bearer ", "") ?? null;
    calls.push({ method, path, tok, body: b });
    const o = override(method, path, tok, b);
    if (o) return o;
    if (path.startsWith("/auth/v1/token")) return res(200, { access_token: b.email.startsWith("a@") ? "tokA" : "tokB" });
    const anon = !tok;
    if (path.startsWith("/rest/v1/todos")) {
      if (anon) return DENY(401);
      if (method === "POST") {
        if (!b.content.trim()) return res(400, { code: "23514", message: "violates check constraint" });
        todo = { id: 1, content: b.content };
        return res(201, [todo]);
      }
      if (method === "GET") return res(200, tok === "tokA" && todo ? [todo] : []);
      return res(200, tok === "tokA" ? [todo] : []); // PATCH/DELETE: B에게는 영향 0행
    }
    if (path.startsWith("/rest/v1/scores")) {
      if (method === "POST") return anon ? DENY(401) : res(201, [{ id: 9, score: 0 }]);
      if (method === "GET") return res(200, [{ id: 9, score: 0 }]);
      return DENY(403); // update/delete 권한 없음
    }
    if (path.startsWith("/rest/v1/leaderboard")) return res(200, []);
    return res(404, {});
  };
  return { fetch, calls };
}
const byNo = (out, n) => out.results.find((r) => r.no === n).status;

test("(f) rls-check 판정 함수: 거부 이유를 구분한다", () => {
  const { isRlsDenied, isCheckViolation, isZeroOrRlsDenied } = rlsCheck;
  assert.ok(isRlsDenied({ ok: false, status: 401, data: { code: "42501" } }));
  assert.ok(isRlsDenied({ ok: false, status: 403, data: { code: "", message: "new row violates row-level security policy" } }));
  assert.ok(!isRlsDenied({ ok: false, status: 400, data: { code: "23502" } }));
  assert.ok(!isRlsDenied({ ok: false, status: 400, data: { code: "42501" } }));
  assert.ok(isCheckViolation({ ok: false, status: 400, data: { code: "23514" } }));
  assert.ok(!isCheckViolation({ ok: false, status: 400, data: { code: "23502" } }));
  assert.ok(isZeroOrRlsDenied({ ok: true, status: 200, data: [] }));
  assert.ok(!isZeroOrRlsDenied({ ok: true, status: 200, data: [{ id: 1 }] }));
  assert.ok(!isZeroOrRlsDenied({ ok: true, status: 204, data: null })); // 배열이 아니면 0행인지 알 수 없음
  assert.ok(!isZeroOrRlsDenied({ ok: false, status: 500, data: null }));
});

test("(g) rls-check: 올바른 거부(42501·23514) → 모든 자동 항목 PASS, 비로그인 insert에 uuid user_id", async () => {
  const f = fakeSupabase();
  const out = await rlsCheck.runChecks(fakeEnv, { fetch: f.fetch });
  assert.equal(out.code, 0, JSON.stringify(out.results));
  for (const n of [1, 2, 3, 4, 5, 6]) assert.equal(byNo(out, n), "PASS", `항목 ${n}`);
  assert.equal(byNo(out, 7), "MANUAL");
  const anonInserts = f.calls.filter((c) => c.method === "POST" && c.path.startsWith("/rest/v1/") && !c.tok);
  assert.equal(anonInserts.length, 3);
  for (const c of anonInserts) assert.match(c.body.user_id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
});

test("(h) rls-check: 잘못된 이유의 거부(23502 not null) → FAIL", async () => {
  const f = fakeSupabase((m, p, tok) => (m === "POST" && p === "/rest/v1/scores" && !tok ? res(400, { code: "23502", message: "null value" }) : null));
  const out = await rlsCheck.runChecks(fakeEnv, { fetch: f.fetch });
  assert.equal(out.code, 1);
  assert.equal(byNo(out, 3), "FAIL");
  assert.equal(byNo(out, 7), "FAIL");
});

test("(h') rls-check: 빈 content가 check가 아닌 이유(42501)로 거부 → 4번 FAIL", async () => {
  const f = fakeSupabase((m, p, tok, b) => (m === "POST" && p === "/rest/v1/todos" && tok && !b.content.trim() ? DENY(403) : null));
  const out = await rlsCheck.runChecks(fakeEnv, { fetch: f.fetch });
  assert.equal(byNo(out, 4), "FAIL");
  assert.equal(out.code, 1);
});

test("(i) rls-check: 거부돼야 할 요청이 성공 → FAIL", async () => {
  const f = fakeSupabase((m, p, tok) => {
    if (m === "POST" && p === "/rest/v1/todos" && !tok) return res(201, [{ id: 2 }]);
    if (m === "PATCH" && p.startsWith("/rest/v1/todos") && tok === "tokB") return res(200, [{ id: 1 }]);
    return null;
  });
  const out = await rlsCheck.runChecks(fakeEnv, { fetch: f.fetch });
  assert.equal(out.code, 1);
  assert.equal(byNo(out, 2), "FAIL");
  assert.equal(byNo(out, 7), "FAIL");
});
