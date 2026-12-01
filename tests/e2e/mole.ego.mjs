// FR-002·FR-012: 두더지 잡기 체크포인트마다 콘솔 오류 0, 두더지 클릭으로 점수 증가.
// step-2 이후는 ?seconds=3(테스트용 짧은 게임)으로 시작 → 종료 화면·최종 점수 → 종료 후 클릭 무시 → 다시 시작 초기화. final은 390px 가로 스크롤 없음.
/* global document */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const BASE = "/examples/03-mole";
const GAME_CHECKPOINTS = ["step-2", "step-3", "final"];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// 외부 폰트 CDN 오류는 네트워크 사정이라 무시
const pageErrors = async (h) => (await h.errors()).filter((e) => !/fonts\.googleapis|cdn\.jsdelivr/.test(e));
const holeCount = (page) => page.evaluate(() => document.querySelectorAll("#board .hole").length);
const score = async (h) => Number(await h.text("#score"));

// 두더지(.hole.up)를 클릭해 점수가 오를 때까지 시도한다. 클릭 직전에 두더지가 옮겨 갈 수 있어서 몇 번 다시 해 본다.
async function hitOneMole(page, h) {
  const before = await score(h);
  for (let i = 0; i < 5; i++) {
    const hasMole = await page.evaluate(() => Boolean(document.querySelector("#board .hole.up")));
    if (hasMole) {
      // .hole.up은 많아야 1개다. 그 사이 두더지가 옮겨 0개가 되면 click이 실패하므로 무시하고 다시 시도
      try {
        await page.click("#board .hole.up");
      } catch {
        /* 다음 시도 */
      }
      if ((await score(h)) > before) return true;
    }
    await sleep(150);
  }
  return false;
}

// 종료 화면(#result)이 보일 때까지 기다린다
async function waitForEnd(h, timeoutMs) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    if (await h.visible("#result")) return true;
    await sleep(200);
  }
  return false;
}

await suite("mole", (test) => {
  test("step-1: 오류 없이 열리고 구멍 9개, 두더지를 클릭하면 점수가 오른다", async ({ page, h, expect }) => {
    await h.goto(`${BASE}/step-1/`);
    expect.equal(await holeCount(page), 9, "구멍 개수");
    expect.equal(await score(h), 0, "처음 점수");
    expect.ok(await hitOneMole(page, h), "두더지 클릭으로 점수가 올라야 합니다");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  for (const cp of GAME_CHECKPOINTS) {
    test(`${cp}: 시작 → 점수 증가 → 시간 끝 종료 화면 → 종료 후 클릭 무시 → 다시 시작 초기화`, async ({ page, h, expect }) => {
      await h.goto(`${BASE}/${cp}/?seconds=3`);
      expect.equal(await holeCount(page), 9, "구멍 개수");
      expect.equal(await h.text("#time"), "3", "시작 전 남은 시간(?seconds=3)");
      expect.equal(await h.visible("#result"), false, "시작 전에는 종료 화면이 없어야 합니다");

      await page.click("#start-button");
      expect.ok(await hitOneMole(page, h), "두더지 클릭으로 점수가 올라야 합니다");

      expect.ok(await waitForEnd(h, 6000), "3초 뒤 종료 화면이 보여야 합니다");
      const finalScore = await score(h);
      expect.ok(finalScore >= 1, `최종 점수는 1 이상: ${finalScore}`);
      expect.equal(await h.text("#time"), "0", "종료 시 남은 시간");
      expect.equal(Number(await h.text("#final-score")), finalScore, "종료 화면의 최종 점수");

      // 종료 후에는 어느 구멍을 눌러도 점수 그대로
      await page.click("#board .hole:nth-child(1)");
      await page.click("#board .hole:nth-child(5)");
      expect.equal(await score(h), finalScore, "종료 후 클릭해도 점수 그대로");

      // 다시 시작: 점수 0, 시간 3, 종료 화면 사라짐
      await page.click("#start-button");
      expect.equal(await h.text("#score"), "0", "다시 시작 후 점수");
      expect.equal(await h.text("#time"), "3", "다시 시작 후 남은 시간");
      expect.equal(await h.visible("#result"), false, "다시 시작하면 종료 화면이 사라져야 합니다");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  test("final: 기본 게임 시간은 30초", async ({ h, expect }) => {
    await h.goto(`${BASE}/final/`);
    expect.equal(await h.text("#time"), "30", "기본 남은 시간");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("final: 390px 폭에서 게임 중에도 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto(`${BASE}/final/?seconds=3`);
    await page.click("#start-button");
    await hitOneMole(page, h);
    expect.equal(await h.hasHorizontalScroll(), false, "390px 가로 스크롤(게임 중)");
    await h.screenshot("mole-final-390-playing");
    expect.ok(await waitForEnd(h, 6000), "종료 화면이 보여야 합니다");
    expect.equal(await h.hasHorizontalScroll(), false, "390px 가로 스크롤(종료 화면)");
    await h.screenshot("mole-final-390-ended");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });
});
