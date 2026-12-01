// FR-010: 로또 추첨기 drawLotto()가 1,000회 모두 6개·중복 없음·1~45·오름차순인지 본다.
// step-1은 일부러 겹침을 허용하는 단계라 drawLotto()가 없으므로 대상이 아니다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadScript } from "../support/load-script.mjs";

const CHECKPOINTS = ["step-2", "step-3", "final"];
const RUNS = 1000;

for (const cp of CHECKPOINTS) {
  test(`01-lotto/${cp}: drawLotto() 1,000회 — 6개, 중복 0, 1~45, 오름차순`, () => {
    const ctx = loadScript(`examples/01-lotto/${cp}/script.js`);
    assert.equal(typeof ctx.drawLotto, "function", "drawLotto 함수가 있어야 합니다");
    let duplicates = 0;
    let outOfRange = 0;
    for (let i = 0; i < RUNS; i++) {
      const nums = ctx.drawLotto();
      assert.equal(nums.length, 6, `${i}회차: 6개여야 합니다 (${nums})`);
      duplicates += nums.length - new Set(nums).size;
      outOfRange += nums.filter((n) => !Number.isInteger(n) || n < 1 || n > 45).length;
      for (let k = 1; k < nums.length; k++) assert.ok(nums[k - 1] < nums[k], `${i}회차: 오름차순이어야 합니다 (${nums})`);
    }
    assert.equal(duplicates, 0, "중복 건수");
    assert.equal(outOfRange, 0, "범위 밖 건수");
  });
}
