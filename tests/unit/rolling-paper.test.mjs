// FR-019·NFR-008: 종합 제작 완성본(롤링페이퍼)의 순수 함수와 capstone.sql의 자물쇠
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { loadScript } from "../support/load-script.mjs";
import { checkRlsSql } from "../lint/checks/rls-sql.mjs";

const ctx = loadScript(fileURLToPath(new URL("../../examples/capstone/rolling-paper/app/script.js", import.meta.url)));
const plain = (v) => JSON.parse(JSON.stringify(v));
const readConst = (expr) => JSON.parse(vm.runInContext(`JSON.stringify(${expr})`, ctx));
const sql = readFileSync(new URL("../../supabase/capstone.sql", import.meta.url), "utf8");
// 같은 파일에 퀴즈 구획이 붙으므로 롤링페이퍼 구획만 떼어 본다
const lineStart = (mark) => sql.lastIndexOf("\n", sql.indexOf(mark)) + 1;
const paperSql = sql.slice(lineStart("-- 1) 롤링페이퍼: messages"), lineStart("-- 2) 퀴즈 게임 + 랭킹"));

test("isPlaceholderConfig: 저장소의 자리표시 값은 true, 진짜 모양의 주소는 false", () => {
  assert.equal(ctx.isPlaceholderConfig("여기에_프로젝트_URL", "여기에_공개_키"), true);
  assert.equal(ctx.isPlaceholderConfig("https://abcd.supabase.co", "여기에_공개_키"), true);
  assert.equal(ctx.isPlaceholderConfig("abcd.supabase.co", "sb_publishable_example"), true);
  assert.equal(ctx.isPlaceholderConfig(undefined, undefined), true);
  assert.equal(ctx.isPlaceholderConfig("https://abcd.supabase.co", "sb_publishable_example"), false);
});

test("validateMessage: 빈 이름·빈 내용·공백만·글자 수 초과·모르는 색을 거부한다", () => {
  const { validateMessage } = ctx;
  assert.equal(validateMessage("김영남", "고마워요", "yellow"), null);
  assert.equal(validateMessage("", "고마워요", "yellow"), "name");
  assert.equal(validateMessage("   ", "고마워요", "yellow"), "name");
  assert.equal(validateMessage("가".repeat(21), "고마워요", "yellow"), "name");
  assert.equal(validateMessage("김영남", "", "pink"), "content");
  assert.equal(validateMessage("김영남", " \n\t ", "pink"), "content");
  assert.equal(validateMessage("김영남", "가".repeat(300), "mint"), null);
  assert.equal(validateMessage("김영남", "가".repeat(301), "mint"), "content");
  assert.equal(validateMessage("김영남", "고마워요", "red"), "color");
  assert.equal(validateMessage(undefined, undefined, undefined), "name");
});

test("buildMessage: 앞뒤 공백을 지우고 user_id는 넣지 않는다(DB 기본값 auth.uid())", () => {
  assert.deepEqual(plain(ctx.buildMessage("  김영남 ", "  고마워요  ", "sky")), { author_name: "김영남", content: "고마워요", color: "sky" });
});

test("canDelete: 내 쪽지에만 지우기 버튼, 로그아웃이면 아무것도", () => {
  const mine = { id: 1, user_id: "u-1" };
  assert.equal(ctx.canDelete(mine, "u-1"), true);
  assert.equal(ctx.canDelete(mine, "u-2"), false);
  assert.equal(ctx.canDelete(mine, null), false);
  assert.equal(ctx.canDelete({ id: 2 }, undefined), false);
});

test("removeMessage·noteClass·displayName·redirectUrl", () => {
  assert.deepEqual(plain(ctx.removeMessage([{ id: 1 }, { id: 2 }], 1)), [{ id: 2 }]);
  assert.equal(ctx.noteClass("mint"), "note note-mint");
  assert.equal(ctx.noteClass("<script>"), "note note-yellow");
  assert.equal(ctx.displayName({ user_metadata: { full_name: "김영남" } }), "김영남");
  assert.equal(ctx.displayName({ email: "student@example.com", user_metadata: {} }), "student");
  assert.equal(ctx.displayName(null), "사용자");
  assert.equal(ctx.redirectUrl({ origin: "https://me.github.io", pathname: "/paper/" }), "https://me.github.io/paper/");
});

test("COLORS는 capstone.sql의 color check 목록과 같다", () => {
  const m = paperSql.match(/color in \(([^)]*)\)/);
  assert.ok(m, "color check 제약");
  const sqlColors = m[1].split(",").map((s) => s.trim().replace(/'/g, ""));
  assert.deepEqual(readConst("COLORS"), sqlColors);
});

test("capstone.sql: messages가 잠겨 있고 정책은 로그인 조회·본인 추가·본인 삭제뿐이다", () => {
  assert.ok(paperSql.length > 0, "롤링페이퍼 구획");
  const r = checkRlsSql(sql, "capstone.sql");
  assert.deepEqual(r.problems, []);
  assert.deepEqual(checkRlsSql(paperSql, "capstone.sql#messages").tables, ["messages"], "롤링페이퍼 테이블은 1개(2개 이하 규칙)");
  const policies = [...paperSql.matchAll(/create policy "[^"]+" on public\.messages for (\w+) to (\w+)/g)].map((x) => `${x[1]}:${x[2]}`);
  assert.deepEqual(policies, ["select:authenticated", "insert:authenticated", "delete:authenticated"]);
  assert.match(paperSql, /for insert to authenticated with check \(auth\.uid\(\) = user_id\)/);
  assert.match(paperSql, /for delete to authenticated using \(auth\.uid\(\) = user_id\)/);
  assert.doesNotMatch(paperSql, /for update|to anon/);
});
