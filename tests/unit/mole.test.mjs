// FR-012: 두더지 잡기 — nextMolePosition(같은 칸 연속 금지, 범위 0~8)과 상태 전이(ended 클릭 무시, 재시작 초기화)를 본다.
// step-1·step-2에는 nextMolePosition이 없으므로(무작위만) 같은 칸 검사는 step-3·final 대상이다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadScript } from "../support/load-script.mjs";

const NEXT_CHECKPOINTS = ["step-3", "final"];
const STATE_CHECKPOINTS = ["step-2", "step-3", "final"];
const RUNS = 1000;
const COUNT = 9;

for (const cp of NEXT_CHECKPOINTS) {
  test(`03-mole/${cp}: nextMolePosition 1,000회 연속 — 직전과 같은 칸 0회, 범위 0~8`, () => {
    const ctx = loadScript(`examples/03-mole/${cp}/script.js`);
    assert.equal(typeof ctx.nextMolePosition, "function", "nextMolePosition 함수가 있어야 합니다");
    let prev = null;
    let repeats = 0;
    let outOfRange = 0;
    const seen = new Set();
    for (let i = 0; i < RUNS; i++) {
      const pos = ctx.nextMolePosition(prev, COUNT);
      if (pos === prev) repeats += 1;
      if (!Number.isInteger(pos) || pos < 0 || pos > COUNT - 1) outOfRange += 1;
      seen.add(pos);
      prev = pos;
    }
    assert.equal(repeats, 0, "직전과 같은 칸 횟수");
    assert.equal(outOfRange, 0, "범위 밖 횟수");
    assert.equal(seen.size, COUNT, "1,000회 안에 9칸이 모두 한 번 이상 나와야 합니다");
  });

  test(`03-mole/${cp}: nextMolePosition 경계 — random이 0·0.999…여도 직전 칸을 피하고 범위 안`, () => {
    const ctx = loadScript(`examples/03-mole/${cp}/script.js`);
    for (let prev = 0; prev < COUNT; prev++) {
      for (const r of [0, 0.5, 0.999999]) {
        const pos = ctx.nextMolePosition(prev, COUNT, () => r);
        assert.notEqual(pos, prev, `prev=${prev}, random=${r}`);
        assert.ok(pos >= 0 && pos < COUNT, `범위 0~8: prev=${prev}, random=${r}, pos=${pos}`);
      }
    }
    assert.equal(ctx.nextMolePosition(null, COUNT, () => 0.999999), 8, "처음(prev 없음)에는 9칸 모두 후보");
  });
}

for (const cp of STATE_CHECKPOINTS) {
  test(`03-mole/${cp}: ready → playing → ended, ended에서는 점수가 오르지 않는다`, () => {
    const ctx = loadScript(`examples/03-mole/${cp}/script.js`);
    let game = ctx.createGame(3);
    assert.equal(game.status, "ready");
    assert.equal(ctx.hitMole({ ...game, molePosition: 4 }, 4).score, 0, "시작 전 클릭은 무시");

    game = ctx.moveMole(ctx.startGame(3), 4);
    assert.equal(game.status, "playing");
    game = ctx.hitMole(game, 2);
    assert.equal(game.score, 0, "빈 구멍 클릭은 점수 그대로");
    game = ctx.hitMole(game, 4);
    assert.equal(game.score, 1, "두더지 클릭은 점수 +1");
    game = ctx.hitMole(game, 4);
    assert.equal(game.score, 1, "같은 두더지를 두 번 맞혀도 한 번만");

    game = ctx.tick(ctx.tick(game));
    assert.equal(game.status, "playing");
    assert.equal(game.timeLeft, 1);
    game = ctx.tick(game);
    assert.equal(game.status, "ended", "시간이 0이 되면 ended");
    assert.equal(game.timeLeft, 0);

    // ended 상태에서 두더지 자리를 억지로 넣고 클릭해도 점수는 그대로
    const ended = { ...game, molePosition: 4, isHit: false };
    assert.equal(ctx.hitMole(ended, 4).score, 1, "ended 클릭은 무시");
    assert.equal(ctx.moveMole(game, 3).molePosition, null, "ended에서는 두더지가 나오지 않음");
    assert.equal(ctx.tick(game).timeLeft, 0, "ended에서는 시간이 더 줄지 않음");
  });

  test(`03-mole/${cp}: 다시 시작하면 점수·시간이 초기화된다`, () => {
    const ctx = loadScript(`examples/03-mole/${cp}/script.js`);
    let game = ctx.hitMole(ctx.moveMole(ctx.startGame(1), 0), 0);
    game = ctx.tick(game);
    assert.equal(game.status, "ended");
    assert.equal(game.score, 1);
    const restarted = ctx.moveMole(ctx.startGame(30), 5);
    assert.equal(restarted.status, "playing");
    assert.equal(restarted.score, 0, "점수 0");
    assert.equal(restarted.timeLeft, 30, "시간 30초");
    assert.equal(ctx.createGame().timeLeft, 30, "기본 게임 시간 30초");
  });

  test(`03-mole/${cp}: ?seconds= 테스트용 시간 읽기`, () => {
    // vm 안에는 URLSearchParams가 없어서 넘겨 준다(브라우저에는 기본으로 있음)
    const ctx = loadScript(`examples/03-mole/${cp}/script.js`, { URLSearchParams });
    assert.equal(ctx.readSeconds(""), 30);
    assert.equal(ctx.readSeconds("?seconds=3"), 3);
    assert.equal(ctx.readSeconds("?seconds=abc"), 30);
    assert.equal(ctx.readSeconds("?seconds=-5"), 30);
  });
}
