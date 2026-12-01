// FR-002·FR-010: 로또 추첨기 체크포인트마다 콘솔 오류 0, 버튼 클릭 후 숫자 6개, final은 390px 가로 스크롤 없음.
/* global document */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const CHECKPOINTS = ["step-1", "step-2", "step-3", "final"];
// 외부 폰트 CDN 오류는 네트워크 사정이라 무시
const pageErrors = async (h) => (await h.errors()).filter((e) => !/fonts\.googleapis|cdn\.jsdelivr/.test(e));
// #numbers 안의 숫자 6개를 읽는다
const shownNumbers = (page) =>
  page.evaluate(() => [...document.querySelectorAll("#numbers .number")].map((el) => Number(el.textContent.trim())));

await suite("lotto", (test) => {
  for (const cp of CHECKPOINTS) {
    test(`${cp}: 오류 없이 열리고 버튼을 누르면 숫자 6개가 보인다`, async ({ page, h, expect }) => {
      await h.goto(`/examples/01-lotto/${cp}/`);
      expect.ok(await h.visible("#draw-button"), "번호 뽑기 버튼이 보여야 합니다");
      await page.click("#draw-button");
      const nums = await shownNumbers(page);
      expect.equal(nums.length, 6, "표시된 숫자 개수");
      expect.ok(nums.every((n) => Number.isInteger(n) && n >= 1 && n <= 45), `1~45 정수여야 합니다: ${nums}`);
      if (cp !== "step-1") {
        expect.equal(new Set(nums).size, 6, `중복이 없어야 합니다: ${nums}`);
        expect.deepEqual(nums, [...nums].sort((a, b) => a - b), "오름차순");
      }
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  test("final: 390px 폭에서 추첨·기록 5회 후에도 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto("/examples/01-lotto/final/");
    for (let i = 0; i < 6; i++) await page.click("#draw-button");
    const historyRows = await page.evaluate(() => document.querySelectorAll("#history-list li").length);
    expect.equal(historyRows, 5, "기록은 최근 5회까지");
    expect.equal(await h.hasHorizontalScroll(), false, "390px 가로 스크롤");
    await h.screenshot("lotto-final-390");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });
});
