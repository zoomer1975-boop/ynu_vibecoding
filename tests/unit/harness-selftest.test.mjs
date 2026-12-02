// 하네스 자체 검사: lint 규칙이 실제로 잡아야 할 것을 잡는지(음성·양성) 확인한다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { checkRlsSql, DEMO_MARK } from "../lint/checks/rls-sql.mjs";
import { checkSecrets } from "../lint/checks/secrets.mjs";
import { checkTokens } from "../lint/checks/tokens.mjs";
import { checkSkill } from "../lint/checks/skills.mjs";
import { loadScript } from "../support/load-script.mjs";

const fx = (n) => readFileSync(new URL(`../fixtures/${n}`, import.meta.url), "utf8");

test("RLS: 자물쇠가 열린 테이블을 잡는다", () => {
  const r = checkRlsSql(fx("unlocked.sql"), "unlocked.sql");
  assert.equal(r.problems.length, 1);
  assert.match(r.problems[0], /notes/);
});
test("RLS: 모든 테이블이 잠긴 SQL은 통과", () => {
  assert.deepEqual(checkRlsSql(fx("locked.sql")).problems, []);
});
test("RLS: 시연 예외는 supabase/demo-unlocked.sql 첫 줄 표시일 때만", () => {
  assert.equal(checkRlsSql(`${DEMO_MARK}\ncreate table t (id int);`, "supabase/demo-unlocked.sql").skipped, true);
  assert.equal(checkRlsSql(`${DEMO_MARK}\r\ncreate table t (id int);`, "supabase\\demo-unlocked.sql").skipped, true);
  assert.equal(checkRlsSql(`-- 그냥 주석\ncreate table t (id int);`, "supabase/demo-unlocked.sql").problems.length, 1);
  assert.equal(checkRlsSql(`\n${DEMO_MARK}\ncreate table t (id int);`, "supabase/demo-unlocked.sql").skipped, false);
  assert.equal(checkRlsSql(`${DEMO_MARK}\ncreate table t (id int);`, "examples/x/demo-unlocked.sql").skipped, false);
});
test("RLS: 다른 파일에 시연 예외 표시만 붙이면 잡는다", () => {
  const r = checkRlsSql(fx("rls-mark-elsewhere.sql"), "tests/fixtures/rls-mark-elsewhere.sql");
  assert.equal(r.skipped, false);
  assert.ok(r.problems.some((p) => /시연 예외 표시/.test(p)));
  assert.ok(r.problems.some((p) => /notes/.test(p)));
  const locked = `${DEMO_MARK}\ncreate table t (id int);\nalter table t enable row level security;`;
  assert.equal(checkRlsSql(locked, "supabase/schema.sql").problems.length, 1);
});
test("RLS: create table과 enable 사이에 다른 문장이 있으면 잡는다", () => {
  const r = checkRlsSql(fx("rls-not-next.sql"), "rls-not-next.sql");
  assert.equal(r.problems.length, 1);
  assert.match(r.problems[0], /todos.*바로 다음 문장/);
});
test("RLS: unlogged·partition 테이블도 대상, temp 테이블은 제외", () => {
  const r = checkRlsSql(fx("rls-unlogged.sql"), "rls-unlogged.sql");
  assert.deepEqual(r.tables, ["cache_rows", "events", "events_2026"]);
  assert.equal(r.problems.length, 2);
  assert.match(r.problems[0], /cache_rows/);
  assert.match(r.problems[1], /events_2026/);
});
test("RLS: 주석·문자열·$$ 블록 안 세미콜론은 문장 경계가 아니다", () => {
  const ok = [
    "create table a (s text default 'x; y'); -- 주석; 세미콜론",
    "/* 블록; 주석 */",
    "alter table a enable row level security;",
    "create table b (id int);",
    "alter table only public.b enable row level security;",
    "do $body$ begin perform 1; end $body$;",
  ].join("\n");
  assert.deepEqual(checkRlsSql(ok, "ok.sql").problems, []);
  const bad = "create table c (id int);\ndo $$ begin perform 1; end $$;\nalter table c enable row level security;";
  assert.equal(checkRlsSql(bad, "bad.sql").problems.length, 1);
  assert.equal(checkRlsSql("create table d (id int);\n-- alter table d enable row level security;", "c.sql").problems.length, 1);
});

test("비밀 키: service_role JWT를 잡고 anon JWT는 통과", () => {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = (role) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, iss: "supabase", ref: "abcdefghij" })}.signaturepartxx`;
  assert.equal(checkSecrets(`const k = "${jwt("service_role")}";`).length, 1);
  assert.equal(checkSecrets(`const SUPABASE_PUBLISHABLE_KEY = "${jwt("anon")}";`).length, 0);
  assert.equal(checkSecrets(`key = ${"sb_" + "secret_"}abcdefghijklmnop`).length, 1);
  assert.equal(checkSecrets(`service_role 키는 절대 넣지 마세요`).length, 0);
});

test("토큰: :root 블록이 다르면 잡는다", () => {
  const tok = ":root{ --yu-blue:#153974; }";
  assert.deepEqual(checkTokens(":root{ --yu-blue:#153974; } body{}", tok), []);
  assert.equal(checkTokens(":root{ --yu-blue:#000000; }", tok).length, 1);
  assert.equal(checkTokens("body{}", tok).length, 1);
});

test("스킬: 머리말 누락을 잡는다", () => {
  assert.deepEqual(checkSkill("---\nname: a\ndescription: b\n---\n본문"), []);
  assert.equal(checkSkill("# 제목\n---\nname: a\n---").length, 1);
  assert.equal(checkSkill("---\nname: a\n---\n").length, 1);
});

test("vm 로더: DOMContentLoaded 안의 화면 코드는 실행하지 않고 순수 함수만 꺼낸다", () => {
  const dir = mkdtempSync(join(tmpdir(), "vibe-"));
  const f = join(dir, "script.js");
  writeFileSync(f, "function add(a,b){return a+b}\ndocument.addEventListener('DOMContentLoaded',()=>{document.querySelector('#x').textContent='1'});");
  const ctx = loadScript(f);
  assert.equal(ctx.add(2, 3), 5);
});

test("RLS: 한글 이름 테이블도 검사하고, 잠갔으면 통과(03-05 검증 참고)", () => {
  assert.equal(checkRlsSql("create table 할일 (id int);", "supabase/x.sql").problems.length, 1);
  assert.deepEqual(checkRlsSql("create table public.할일 (id int);\nalter table public.할일 enable row level security;", "supabase/x.sql").problems, []);
  assert.deepEqual(checkRlsSql('create table "내 표" (id int);\nalter table "내 표" enable row level security;', "supabase/x.sql").problems, []);
});
test("RLS: E 문자열(백슬래시 이스케이프)이 뒤 SQL을 삼키지 않는다", () => {
  const sql = String.raw`select E'a\'b';` + "\ncreate table public.t (id int);";
  assert.equal(checkRlsSql(sql, "supabase/x.sql").problems.length, 1);
});
test("RLS: select … into 로 만든 테이블도 잠가야 한다", () => {
  assert.equal(checkRlsSql("select * into public.copy_t from public.t;", "supabase/x.sql").problems.length, 1);
  assert.deepEqual(checkRlsSql("select * into public.copy_t from public.t;\nalter table public.copy_t enable row level security;", "supabase/x.sql").problems, []);
});
