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
test("RLS: 시연 전용 표시가 있을 때만 예외", () => {
  assert.equal(checkRlsSql(`${DEMO_MARK}\ncreate table t (id int);`).skipped, true);
  assert.equal(checkRlsSql(`-- 그냥 주석\ncreate table t (id int);`).problems.length, 1);
});

test("비밀 키: service_role JWT를 잡고 anon JWT는 통과", () => {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = (role) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, iss: "supabase", ref: "abcdefghij" })}.signaturepartxx`;
  assert.equal(checkSecrets(`const k = "${jwt("service_role")}";`).length, 1);
  assert.equal(checkSecrets(`const SUPABASE_ANON_KEY = "${jwt("anon")}";`).length, 0);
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
