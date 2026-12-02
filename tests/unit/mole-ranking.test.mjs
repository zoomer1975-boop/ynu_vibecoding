// FR-016·FR-002: 두더지 랭킹 예제의 순수 함수 검사(자리표시 판정, 랭킹 이름, 한 번만 저장하는 상태 판정, 저장할 행, 게임 규칙)
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { loadScript } from "../support/load-script.mjs";

const load = (step) => loadScript(fileURLToPath(new URL(`../../examples/05-mole-ranking/${step}/script.js`, import.meta.url)));
// vm 안에서 만든 객체는 다른 realm이라 strict 비교 전에 평범한 값으로 바꾼다
const plain = (v) => JSON.parse(JSON.stringify(v));
const STEPS = ["step-1", "step-2", "step-3", "final"];
const SAVE_STEPS = ["step-2", "step-3", "final"];

for (const step of STEPS) {
  test(`${step}: isPlaceholderConfig는 저장소의 자리표시 값과 주소가 아닌 값을 걸러 낸다`, () => {
    const { isPlaceholderConfig } = load(step);
    assert.equal(isPlaceholderConfig("여기에_프로젝트_URL", "여기에_공개_키"), true);
    assert.equal(isPlaceholderConfig("https://abcd.supabase.co", "여기에_공개_키"), true);
    assert.equal(isPlaceholderConfig("abcd.supabase.co", "sb_publishable_example"), true);
    assert.equal(isPlaceholderConfig(undefined, undefined), true);
    assert.equal(isPlaceholderConfig("https://abcd.supabase.co", "sb_publishable_example"), false);
    assert.equal(isPlaceholderConfig("http://127.0.0.1:4173/__mock-supabase", "mock-publishable-key"), false);
  });

  test(`${step}: redirectUrl은 ? 와 # 를 뺀 지금 페이지 주소를 돌려준다`, () => {
    const { redirectUrl } = load(step);
    assert.equal(redirectUrl(new URL("http://127.0.0.1:5500/examples/05-mole-ranking/final/?seconds=3#x")), "http://127.0.0.1:5500/examples/05-mole-ranking/final/");
  });

  test(`${step}: playerName은 프로필 이름 → 이메일 @ 앞부분 → "플레이어" 순서이고 1~40자다`, () => {
    const { playerName } = load(step);
    assert.equal(playerName({ email: "a@b.c", user_metadata: { full_name: "김영남" } }), "김영남");
    assert.equal(playerName({ email: "student@example.com", user_metadata: {} }), "student");
    assert.equal(playerName({ email: "student@example.com" }), "student");
    assert.equal(playerName({ email: "x@y.z", user_metadata: { full_name: "   " } }), "x"); // 공백뿐인 이름은 없는 것으로 보고 이메일로
    assert.equal(playerName({ email: "@y.z", user_metadata: {} }), "플레이어"); // 빈 이름은 DB 규칙(1자 이상)에 걸린다
    assert.equal(playerName({}), "플레이어");
    assert.equal(playerName(null), "플레이어");
    assert.equal(playerName({ user_metadata: { full_name: "가".repeat(50) } }).length, 40); // DB 규칙: 40자 이하
  });

  test(`${step}: 게임 규칙(?seconds, 종료 후 클릭 무시)은 03-mole과 같다`, () => {
    const { readSeconds, startGame, moveMole, hitMole, tick } = load(step);
    assert.equal(readSeconds("?seconds=3"), 3);
    assert.equal(readSeconds(""), 30);
    assert.equal(readSeconds("?seconds=-1"), 30);
    let game = moveMole(startGame(1), 4);
    game = hitMole(game, 4);
    assert.equal(game.score, 1);
    game = tick(game);
    assert.equal(game.status, "ended");
    assert.equal(hitMole(moveMole(game, 2), 2).score, 1, "ended 뒤 클릭은 점수 그대로");
  });
}

for (const step of SAVE_STEPS) {
  test(`${step}: justEnded는 ended로 바뀌는 순간에만 참이다`, () => {
    const { justEnded } = load(step);
    assert.equal(justEnded({ status: "playing" }, { status: "ended" }), true);
    assert.equal(justEnded({ status: "ended" }, { status: "ended" }), false, "이미 끝난 뒤 다시 저장하지 않는다");
    assert.equal(justEnded({ status: "playing" }, { status: "playing" }), false);
    assert.equal(justEnded({ status: "ready" }, { status: "playing" }), false);
  });

  test(`${step}: 끝난 뒤에도 tick이 더 불려도 저장 판정은 한 게임에 정확히 1번`, () => {
    const { startGame, tick, justEnded } = load(step);
    let game = startGame(3);
    let saves = 0;
    for (let i = 0; i < 10; i++) {
      const before = game;
      game = tick(game);
      if (justEnded(before, game)) saves++;
    }
    assert.equal(saves, 1);
    // 다시 시작하면 다음 게임에서 다시 1번
    game = startGame(2);
    for (let i = 0; i < 5; i++) {
      const before = game;
      game = tick(game);
      if (justEnded(before, game)) saves++;
    }
    assert.equal(saves, 2);
  });

  test(`${step}: scoreRow는 score와 player_name만 담고 user_id는 보내지 않는다(DB 기본값)`, () => {
    const { scoreRow } = load(step);
    const row = plain(scoreRow({ id: "u1", email: "student@example.com", user_metadata: { full_name: "김영남" } }, 7));
    assert.deepEqual(row, { score: 7, player_name: "김영남" });
    assert.equal("user_id" in row, false);
  });
}

test("step-1: 아직 점수 저장 코드가 없다(저장은 단계 2부터)", () => {
  const ctx = load("step-1");
  assert.equal(typeof ctx.justEnded, "undefined");
  assert.equal(typeof ctx.scoreRow, "undefined");
});

for (const step of STEPS) {
  test(`${step}: config.js는 자리표시 값 그대로다(비밀 키·실제 주소 없음)`, () => {
    const ctx = loadScript(fileURLToPath(new URL(`../../examples/05-mole-ranking/${step}/config.js`, import.meta.url)));
    // const로 선언한 값은 vm 전역 객체 속성이 아니라서 같은 문맥에서 꺼낸다
    assert.equal(vm.runInContext("SUPABASE_URL", ctx), "여기에_프로젝트_URL");
    assert.equal(vm.runInContext("SUPABASE_PUBLISHABLE_KEY", ctx), "여기에_공개_키");
  });
}
