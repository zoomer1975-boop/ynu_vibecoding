// FR-018·FR-017: 리디자인(after) 뒤에도 To-Do DB 기능이 그대로인지 + before/after 화면 캡처(ego lite + 가짜 Supabase)
// 로그인 흉내는 todo-db.ego.mjs와 같다: localStorage["sb-127-auth-token"]에 세션을 심는다.
// 캡처는 증거 폴더에 찍은 뒤 examples/06-todo-redesign/captures/로 복사한다(390px·1366px × before·after).
/* global document */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));
const { copyFileSync, mkdirSync } = await import("node:fs");
const { join } = await import("node:path");
const { fileURLToPath } = await import("node:url");

const BASE = "/examples/06-todo-redesign";
// ego nodejs 안에서는 작업 폴더가 저장소가 아니므로 이 파일 위치(tests/e2e/)에서 저장소 경로를 구한다
const CAPTURES = fileURLToPath(new URL("../../examples/06-todo-redesign/captures/", import.meta.url));
const EVIDENCE = globalThis.__E2E.evidenceDir;
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/; // 폰트 CDN 오류는 네트워크 사정이라 무시
const STORAGE_KEY = "sb-127-auth-token";
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "student@example.com", user_metadata: { full_name: "김영남" } };

const isMock500 = (e) => e.includes("/__mock-supabase/") && e.includes("500");
async function pageErrors(h, { allowMock500 = false } = {}) {
  return (await h.errors()).filter((e) => !FONT_CDN.test(e) && !(allowMock500 && isMock500(e)));
}

async function waitFor(page, fn, what, timeout = 5000) {
  const until = Date.now() + timeout;
  for (;;) {
    let value = null;
    try { value = await fn(); } catch { /* 페이지 이동 중이면 다시 시도 */ }
    if (value) return value;
    if (Date.now() > until) throw new Error(`시간 초과: ${what}`);
    await page.waitForTimeout(100);
  }
}

async function plantSession(page) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const accessToken = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 })}.mock-signature`;
  const session = { access_token: accessToken, refresh_token: "mock-refresh-token", token_type: "bearer", expires_in: 3600, expires_at: now + 3600, user: USER };
  await page.evaluate((a) => localStorage.setItem(a.key, a.value), { key: STORAGE_KEY, value: JSON.stringify(session) });
}

const itemCount = (page) => page.evaluate(() => document.querySelectorAll("#todo-list li").length);
const todoRequests = async (h) => (await h.server("/__requests")).filter((r) => r.path === "/rest/v1/todos");

// 증거 폴더에 찍고 captures/로 복사한다
async function capture(h, name) {
  await h.screenshot(name);
  mkdirSync(CAPTURES, { recursive: true });
  copyFileSync(`${EVIDENCE}/${name}.png`, join(CAPTURES, `${name}.png`));
}

await suite("todo-redesign", (test) => {
  test("after: 자리표시 config.js면 안내 띠가 보이고 Supabase 요청이 없다", async ({ page, h, expect }) => {
    await h.goto(`${BASE}/after/index.html`);
    expect.ok(await h.visible("#config-banner"), "안내 띠가 보여야 합니다");
    expect.equal(await h.text("#config-banner"), "config.js에 Supabase 주소와 공개 키를 넣어 주세요", "안내 띠 문구");
    await page.waitForTimeout(500);
    expect.deepEqual(await h.server("/__requests"), [], "가짜 Supabase 요청");
    expect.equal(await h.visible("#todo-section"), false, "목록은 숨어 있어야 합니다");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("after: 로그아웃 상태에서는 목록 대신 로그인 버튼이 보이고, 누르면 provider=google로 이동한다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await h.visible("#config-banner"), false, "안내 띠가 숨어야 합니다");
    expect.equal(await h.visible("#todo-section"), false, "목록은 숨어 있어야 합니다");
    expect.equal(await h.visible("#logout-button"), false, "로그아웃 버튼은 숨어 있어야 합니다");
    expect.deepEqual(await todoRequests(h), [], "로그아웃 상태의 todos 요청");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");

    const pageUrl = h.url(`${BASE}/after/index.html`);
    await page.click("#login-button");
    await waitFor(page, () => page.evaluate(() => document.location.pathname.endsWith("/auth/v1/authorize")), "authorize 이동");
    const href = new URL(await page.evaluate(() => document.location.href));
    expect.equal(href.searchParams.get("provider"), "google", "provider");
    expect.equal(href.searchParams.get("redirect_to"), pageUrl, "redirect_to");
  });

  test("after: 로그인 상태에서 추가·완료·삭제가 기대한 DB 요청을 보내고, 진행률이 바뀌고, 로그아웃하면 로그인 화면으로", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await plantSession(page);
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
    expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
    expect.equal(await h.visible("#login-section"), false, "로그인 카드는 숨어야 합니다");
    const get = await waitFor(page, async () => (await todoRequests(h)).find((r) => r.method === "GET"), "불러오기 요청");
    expect.equal(new URLSearchParams(get.query).get("order"), "created_at.asc", "불러오기 정렬");
    expect.ok(await h.visible("#empty-message"), "처음엔 빈 목록 안내");

    await page.fill("#todo-input", "   ");
    await page.press("#todo-input", "Enter");
    await page.fill("#todo-input", "우유 사기");
    await page.click("#add-button");
    await waitFor(page, async () => (await itemCount(page)) === 1, "추가 후 목록 1개");
    const posts = (await todoRequests(h)).filter((r) => r.method === "POST");
    expect.equal(posts.length, 1, "추가 요청 수(공백 입력은 요청 없음)");
    expect.deepEqual(JSON.parse(posts[0].body), { content: "우유 사기" }, "추가 요청 본문");
    expect.equal(await h.text("#remaining-count"), "1", "남은 할 일");
    expect.equal(await h.visible("#empty-message"), false, "할 일이 있으면 빈 안내 숨김");

    await page.click("#todo-list .todo-toggle");
    await waitFor(page, () => page.evaluate(() => document.querySelector("#todo-list li")?.classList.contains("done")), "완료 표시");
    const patch = (await todoRequests(h)).find((r) => r.method === "PATCH");
    expect.equal(patch.query, "?id=eq.1", "완료 요청 대상");
    expect.deepEqual(JSON.parse(patch.body), { done: true }, "완료 요청 본문");
    expect.equal(await h.text("#remaining-count"), "0", "완료 후 남은 할 일");
    expect.equal(await page.evaluate(() => document.getElementById("progress").getAttribute("aria-valuenow")), "100", "진행률 100%");

    await page.click("#todo-list .todo-delete");
    await waitFor(page, async () => (await itemCount(page)) === 0, "삭제 후 목록 0개");
    const del = (await todoRequests(h)).find((r) => r.method === "DELETE");
    expect.equal(del.query, "?id=eq.1", "삭제 요청 대상");
    expect.ok(await h.visible("#empty-message"), "빈 목록 안내");
    expect.equal(await page.evaluate(() => document.getElementById("progress").getAttribute("aria-valuenow")), "0", "삭제 후 진행률 0%");

    await page.click("#logout-button");
    await waitFor(page, () => h.visible("#login-button"), "로그아웃 후 로그인 버튼");
    expect.equal(await h.visible("#todo-section"), false, "로그아웃 후 목록 숨김");
    expect.equal(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY), null, "세션 삭제");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("after: Supabase 요청이 실패하면 불러오기·저장 오류 문구가 보인다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock&supabase=fail");
    await plantSession(page);
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#error-message"), "불러오기 오류 문구");
    expect.ok((await h.text("#error-message")).startsWith("할 일을 불러오지 못했어요"), "불러오기 오류 문구");

    await page.fill("#todo-input", "우유 사기");
    await page.click("#add-button");
    await waitFor(page, async () => (await h.text("#error-message")).startsWith("저장에 실패했어요"), "저장 오류 문구");
    expect.equal(await itemCount(page), 0, "실패하면 목록에 넣지 않는다");
    expect.equal(await page.evaluate(() => document.getElementById("todo-input").value), "우유 사기", "실패하면 입력을 지우지 않는다");
    expect.deepEqual(await pageErrors(h, { allowMock500: true }), [], "페이지 오류(의도한 500 제외)");
  });

  test("after: 390px 폭에서 자리표시·로그아웃·로그인 화면 모두 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto(`${BASE}/after/index.html`);
    expect.equal(await h.hasHorizontalScroll(), false, "안내 띠 화면 가로 스크롤");

    await h.server("/__mode?config=mock");
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await h.hasHorizontalScroll(), false, "로그아웃 화면 가로 스크롤");

    await plantSession(page);
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
    await page.fill("#todo-input", "띄어쓰기없는아주긴할일".repeat(8));
    await page.press("#todo-input", "Enter");
    await waitFor(page, async () => (await itemCount(page)) === 1, "긴 할 일 추가");
    expect.equal(await h.hasHorizontalScroll(), false, "로그인 화면 가로 스크롤");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  // after의 CSS 도형(로그인 카드 자물쇠, 빈 목록 그림)을 눈으로 확인하는 캡처
  test("after: 390px 로그아웃 화면·빈 목록 화면 캡처", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.setViewport(390);
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    await capture(h, "after-390-login");
    await plantSession(page);
    await h.goto(`${BASE}/after/index.html`);
    await waitFor(page, () => h.visible("#empty-message"), "빈 목록 안내");
    await capture(h, "after-390-empty");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  // before/after 같은 상태(할 일 3개 중 1개 완료)를 두 폭에서 캡처한다
  for (const width of [390, 1366]) {
    for (const version of ["before", "after"]) {
      test(`${version}: ${width}px 화면 캡처(할 일 3개, 1개 완료)`, async ({ page, h, expect }) => {
        await h.server("/__mode?config=mock");
        await h.setViewport(width);
        await plantSession(page);
        await h.goto(`${BASE}/${version}/index.html`);
        await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
        for (const [i, text] of ["우유 사기", "과제 제출하기", "운동 30분"].entries()) {
          await page.fill("#todo-input", text);
          await page.press("#todo-input", "Enter");
          await waitFor(page, async () => (await itemCount(page)) === i + 1, `${text} 추가`);
        }
        await page.click("#todo-list li:first-child .todo-toggle");
        await waitFor(page, () => page.evaluate(() => document.querySelector("#todo-list li")?.classList.contains("done")), "완료 표시");
        await page.waitForTimeout(500); // 완료 애니메이션·진행률 전환이 끝날 때까지
        expect.equal(await h.hasHorizontalScroll(), false, "가로 스크롤");
        await capture(h, `${version}-${width}`);
        expect.deepEqual(await pageErrors(h), [], "페이지 오류");
      });
    }
  }
});
