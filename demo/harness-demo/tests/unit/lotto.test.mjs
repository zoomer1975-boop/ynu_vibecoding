// unit 게이트: drawLotto의 계약(PRD FR-001 수용 기준)을 화면 없이 검사한다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadAppScript } from "../support/load-script.mjs";

const { drawLotto } = loadAppScript();
const TIMES = 1000;

test("숫자를 정확히 6개 돌려준다", () => {
  assert.equal(drawLotto().length, 6);
});

test(`${TIMES}번 뽑아도 모든 숫자가 1~45 사이 정수다`, () => {
  for (let i = 1; i <= TIMES; i++) {
    for (const n of drawLotto()) {
      assert.ok(Number.isInteger(n) && n >= 1 && n <= 45, `${i}번째 추첨에 범위 밖 숫자 ${n}`);
    }
  }
});

test("작은 수부터 큰 수 순서로 정렬돼 있다", () => {
  const numbers = [...drawLotto()]; // vm에서 만든 배열을 이쪽 배열로 옮겨 비교한다
  assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b));
});

test(`${TIMES}번 뽑아도 한 번 추첨 안에 겹치는 숫자가 없다`, () => {
  for (let i = 1; i <= TIMES; i++) {
    const numbers = drawLotto();
    assert.equal(new Set(numbers).size, 6, `${i}번째 추첨 [${numbers.join(", ")}]에 겹치는 숫자가 있다`);
  }
});
