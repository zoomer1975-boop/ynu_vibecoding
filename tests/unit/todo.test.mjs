// FR-011: To-Do 앱 순수 함수 검사(빈 입력 거부, 추가·완료·삭제)
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadScript } from "../support/load-script.mjs";

const load = (step) => loadScript(fileURLToPath(new URL(`../../examples/02-todo/${step}/script.js`, import.meta.url)));
// vm 안에서 만든 배열·객체는 다른 realm이라 strict 비교 전에 평범한 값으로 바꾼다
const plain = (v) => JSON.parse(JSON.stringify(v));

for (const step of ["step-2", "step-3", "final"]) {
  test(`${step}: isValidTodo는 빈 입력과 공백만 있는 입력을 거부한다`, () => {
    const { isValidTodo } = load(step);
    assert.equal(isValidTodo(""), false);
    assert.equal(isValidTodo("   "), false);
    assert.equal(isValidTodo("\n\t"), false);
    assert.equal(isValidTodo("우유 사기"), true);
  });
}

test("final: addTodo는 새 배열에 다듬은 할 일을 붙이고 원래 배열은 그대로 둔다", () => {
  const { addTodo } = load("final");
  const empty = [];
  const one = addTodo(empty, "  우유 사기  ");
  assert.notEqual(one, empty);
  assert.deepEqual(plain(empty), []);
  assert.deepEqual(plain(one), [{ id: 1, text: "우유 사기", done: false }]);
  const two = addTodo(one, "빨래");
  assert.deepEqual(plain(two.map((t) => t.id)), [1, 2]);
  assert.equal(one.length, 1);
});

test("final: addTodo는 빈 입력이면 목록을 바꾸지 않는다", () => {
  const { addTodo } = load("final");
  const list = addTodo([], "우유 사기");
  for (const bad of ["", "   ", "\n\t"]) assert.deepEqual(plain(addTodo(list, bad)), plain(list));
});

test("final: addTodo는 지운 뒤에도 겹치지 않는 id를 준다", () => {
  const { addTodo, removeTodo } = load("final");
  let list = addTodo(addTodo([], "a"), "b"); // id 1, 2
  list = removeTodo(list, 1);
  list = addTodo(list, "c");
  assert.deepEqual(plain(list.map((t) => t.id)), [2, 3]);
});

test("final: toggleTodo는 해당 id의 done만 뒤집고 원래 배열은 그대로 둔다", () => {
  const { addTodo, toggleTodo } = load("final");
  const list = addTodo(addTodo([], "우유 사기"), "빨래");
  const toggled = toggleTodo(list, 2);
  assert.deepEqual(plain(toggled.map((t) => t.done)), [false, true]);
  assert.deepEqual(plain(list.map((t) => t.done)), [false, false]);
  assert.deepEqual(plain(toggleTodo(toggled, 2).map((t) => t.done)), [false, false]);
});

test("final: removeTodo는 해당 id만 빼고 원래 배열은 그대로 둔다", () => {
  const { addTodo, removeTodo } = load("final");
  const list = addTodo(addTodo([], "우유 사기"), "빨래");
  const removed = removeTodo(list, 1);
  assert.deepEqual(plain(removed), [{ id: 2, text: "빨래", done: false }]);
  assert.equal(list.length, 2);
  assert.deepEqual(plain(removeTodo(list, 99)), plain(list));
});

test("final: countRemaining은 완료하지 않은 할 일만 센다", () => {
  const { addTodo, toggleTodo, countRemaining } = load("final");
  const list = toggleTodo(addTodo(addTodo([], "a"), "b"), 1);
  assert.equal(countRemaining([]), 0);
  assert.equal(countRemaining(list), 1);
});
