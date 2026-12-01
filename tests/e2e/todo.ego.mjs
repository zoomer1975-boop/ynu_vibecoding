// FR-011·FR-002: To-Do 앱 체크포인트의 실제 브라우저 동작(ego lite)
/* global document, getComputedStyle */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const BASE = "/examples/02-todo";
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/; // 폰트 CDN 오류는 네트워크 사정이라 무시

const itemCount = (page) => page.evaluate(() => document.querySelectorAll("#todo-list li").length);
async function pageErrors(h) {
  return (await h.errors()).filter((e) => !FONT_CDN.test(e));
}

await suite("todo", (test) => {
  test("step-1: 콘솔 오류 없이 열리고 [추가]로 목록에 보인다", async ({ page, h, expect }) => {
    await h.goto(`${BASE}/step-1/index.html`);
    await page.fill("#todo-input", "우유 사기");
    await page.click("#add-button");
    expect.equal(await itemCount(page), 1, "목록 개수");
    expect.equal(await h.text("#todo-list li"), "우유 사기", "추가한 할 일");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  for (const step of ["step-2", "step-3"]) {
    test(`${step}: 빈 입력·공백 입력은 [추가]·엔터 모두 목록을 바꾸지 않는다`, async ({ page, h, expect }) => {
      await h.goto(`${BASE}/${step}/index.html`);
      await page.fill("#todo-input", "우유 사기");
      await page.press("#todo-input", "Enter");
      expect.equal(await itemCount(page), 1, "엔터로 추가한 뒤 개수");
      for (const bad of ["", "   "]) {
        await page.fill("#todo-input", bad);
        await page.click("#add-button");
        expect.equal(await itemCount(page), 1, `[추가] 클릭 입력 ${JSON.stringify(bad)}`);
        await page.press("#todo-input", "Enter");
        expect.equal(await itemCount(page), 1, `엔터 입력 ${JSON.stringify(bad)}`);
      }
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  for (const step of ["step-3", "final"]) {
    test(`${step}: 추가 → 완료 체크 → 삭제가 화면에 반영된다`, async ({ page, h, expect }) => {
      await h.goto(`${BASE}/${step}/index.html`);
      await page.fill("#todo-input", "우유 사기");
      await page.click("#add-button");
      expect.equal(await itemCount(page), 1, "추가 후 개수");
      expect.equal(await h.text("#todo-list .todo-text"), "우유 사기", "추가한 할 일");

      await page.click("#todo-list .todo-toggle");
      const done = await page.evaluate(() => {
        const li = document.querySelector("#todo-list li");
        return { done: li.classList.contains("done"), line: getComputedStyle(li.querySelector(".todo-text")).textDecorationLine };
      });
      expect.ok(done.done, "완료 체크 후 done 표시");
      expect.equal(done.line, "line-through", "완료 체크 후 취소선");

      await page.click("#todo-list .todo-delete");
      expect.equal(await itemCount(page), 0, "삭제 후 개수");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  test("final: 빈 입력이면 [추가]가 꺼지고, 공백 엔터는 무시하며, 남은 개수가 바뀐다", async ({ page, h, expect }) => {
    await h.goto(`${BASE}/final/index.html`);
    const addDisabled = () => page.evaluate(() => document.getElementById("add-button").disabled);
    expect.ok(await addDisabled(), "처음에는 [추가]가 꺼져 있어야 합니다");
    expect.ok(await h.visible("#empty-message"), "빈 목록 안내가 보여야 합니다");

    for (const bad of ["", "   "]) {
      await page.fill("#todo-input", bad);
      expect.ok(await addDisabled(), `입력 ${JSON.stringify(bad)}이면 [추가]가 꺼져 있어야 합니다`);
      await page.press("#todo-input", "Enter");
      expect.equal(await itemCount(page), 0, `엔터 입력 ${JSON.stringify(bad)}`);
    }

    await page.fill("#todo-input", "우유 사기");
    expect.equal(await addDisabled(), false, "글자를 넣으면 [추가]가 켜져야 합니다");
    await page.click("#add-button");
    await page.fill("#todo-input", "빨래");
    await page.press("#todo-input", "Enter");
    expect.equal(await itemCount(page), 2, "추가 후 개수");
    expect.equal(await h.text("#remaining-count"), "2", "남은 할 일");
    expect.equal(await h.visible("#empty-message"), false, "할 일이 있으면 안내가 숨어야 합니다");

    await page.click("#todo-list li:first-child .todo-toggle");
    expect.equal(await h.text("#remaining-count"), "1", "하나 완료 후 남은 할 일");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("final: 390px 폭에서 긴 할 일이 있어도 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto(`${BASE}/final/index.html`);
    expect.equal(await h.hasHorizontalScroll(), false, "빈 화면 가로 스크롤");
    await page.fill("#todo-input", "띄어쓰기없는아주긴할일".repeat(8));
    await page.press("#todo-input", "Enter");
    await page.fill("#todo-input", "우유 사기");
    await page.press("#todo-input", "Enter");
    expect.equal(await itemCount(page), 2, "추가 후 개수");
    expect.equal(await h.hasHorizontalScroll(), false, "할 일 추가 후 가로 스크롤");
    await h.screenshot("todo-final-390");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });
});
