// FR-017·FR-015: To-Do DB 예제의 순수 함수 검사(자리표시 판정, 빈 입력 거부, 돌아올 주소, 이름, 목록 변경)
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { loadScript } from "../support/load-script.mjs";

const load = (step) => loadScript(fileURLToPath(new URL(`../../examples/04-todo-db/${step}/script.js`, import.meta.url)));
// vm 안에서 만든 배열·객체는 다른 realm이라 strict 비교 전에 평범한 값으로 바꾼다
const plain = (v) => JSON.parse(JSON.stringify(v));
// const로 선언한 값은 vm 전역 객체 속성이 아니라서 같은 문맥에서 JSON으로 꺼낸다
const readConst = (ctx, expr) => JSON.parse(vm.runInContext(`JSON.stringify(${expr})`, ctx));
const STEPS = ["step-1", "step-2", "step-3", "final"];

for (const step of STEPS) {
  test(`${step}: isPlaceholderConfig는 저장소의 자리표시 값과 주소가 아닌 값을 걸러 낸다`, () => {
    const { isPlaceholderConfig } = load(step);
    // 저장소에 들어 있는 config.js 값 그대로
    assert.equal(isPlaceholderConfig("여기에_프로젝트_URL", "여기에_공개_키"), true);
    // 한쪽만 바꾼 경우도 아직 자리표시
    assert.equal(isPlaceholderConfig("https://abcd.supabase.co", "여기에_공개_키"), true);
    assert.equal(isPlaceholderConfig("여기에_프로젝트_URL", "sb_publishable_example"), true);
    // 빈 값·주소 모양이 아닌 값·undefined
    assert.equal(isPlaceholderConfig("", ""), true);
    assert.equal(isPlaceholderConfig("https://abcd.supabase.co", "   "), true);
    assert.equal(isPlaceholderConfig("abcd.supabase.co", "sb_publishable_example"), true);
    assert.equal(isPlaceholderConfig(undefined, undefined), true);
    // 진짜 모양의 값(예시 값일 뿐 실제 프로젝트 아님)과 e2e 가짜 주소
    assert.equal(isPlaceholderConfig("https://abcd.supabase.co", "sb_publishable_example"), false);
    assert.equal(isPlaceholderConfig("http://127.0.0.1:4173/__mock-supabase", "mock-publishable-key"), false);
  });

  test(`${step}: isValidTodo는 빈 입력과 공백만 있는 입력을 거부한다`, () => {
    const { isValidTodo } = load(step);
    assert.equal(isValidTodo(""), false);
    assert.equal(isValidTodo("   "), false);
    assert.equal(isValidTodo("\n\t"), false);
    assert.equal(isValidTodo(undefined), false);
    assert.equal(isValidTodo("우유 사기"), true);
  });
}

for (const step of ["step-2", "step-3", "final"]) {
  test(`${step}: redirectUrl은 ? 와 # 를 뺀 지금 페이지 주소를 돌려준다`, () => {
    const { redirectUrl } = load(step);
    assert.equal(redirectUrl(new URL("http://127.0.0.1:5500/examples/04-todo-db/final/index.html?x=1#y")), "http://127.0.0.1:5500/examples/04-todo-db/final/index.html");
    assert.equal(redirectUrl(new URL("https://student.github.io/my-todo/")), "https://student.github.io/my-todo/");
  });

  test(`${step}: displayName은 프로필 이름 → 이메일 앞부분 → "사용자" 순서로 고른다`, () => {
    const { displayName } = load(step);
    assert.equal(displayName({ email: "a@b.c", user_metadata: { full_name: "김영남" } }), "김영남");
    assert.equal(displayName({ email: "a@b.c", user_metadata: { name: "영남" } }), "영남");
    assert.equal(displayName({ email: "student@example.com", user_metadata: {} }), "student");
    assert.equal(displayName({}), "사용자");
    assert.equal(displayName(null), "사용자");
  });
}

test("final: setDone·removeTodo는 새 배열을 돌려주고 원래 배열은 그대로 둔다", () => {
  const { setDone, removeTodo, countRemaining } = load("final");
  const list = [{ id: 1, content: "우유 사기", done: false }, { id: 2, content: "빨래", done: false }];
  const done = setDone(list, 1, true);
  assert.notEqual(done, list);
  assert.equal(list[0].done, false);
  assert.deepEqual(plain(done.map((t) => t.done)), [true, false]);
  assert.equal(countRemaining(done), 1);
  assert.deepEqual(plain(setDone(done, 1, false).map((t) => t.done)), [false, false]);

  const removed = removeTodo(done, 1);
  assert.deepEqual(plain(removed.map((t) => t.id)), [2]);
  assert.equal(done.length, 2);
  assert.equal(countRemaining([]), 0);
});

test("final: 오류 문구가 상황별로 있다", () => {
  const ERROR_TEXT = readConst(load("final"), "ERROR_TEXT");
  for (const key of ["load", "save", "login", "file"]) assert.ok(typeof ERROR_TEXT[key] === "string" && ERROR_TEXT[key].length > 0, key);
});

test("모든 체크포인트의 config.js는 자리표시 값 그대로다(비밀 키·실제 주소 없음)", () => {
  for (const step of STEPS) {
    const ctx = loadScript(fileURLToPath(new URL(`../../examples/04-todo-db/${step}/config.js`, import.meta.url)));
    assert.deepEqual(readConst(ctx, "[SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY]"), ["여기에_프로젝트_URL", "여기에_공개_키"], step);
  }
});
