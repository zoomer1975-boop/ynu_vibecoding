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
  assert.equal(checkRlsSql(demo).skipped, true);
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
  writeFileSync(f, `SUPABASE_URL=${url}\nSUPABASE_ANON_KEY=${key}\nTEST_USER_A_EMAIL=a@example.invalid\nTEST_USER_A_PASSWORD=${pw}\n`);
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
