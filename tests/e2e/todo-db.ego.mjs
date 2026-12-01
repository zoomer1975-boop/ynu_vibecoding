// FR-017·FR-015·FR-002: To-Do DB 예제의 실제 브라우저 동작(ego lite + 가짜 Supabase)
// 가짜 Supabase(tests/support/static-server.mjs)를 쓰므로 실제 Google·실제 DB로는 나가지 않는다.
// 로그인 상태 흉내: supabase-js v2가 읽는 localStorage 세션(sb-<주소 첫 마디>-auth-token = sb-127-auth-token)을 심는다.
/* global document, location */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const BASE = "/examples/04-todo-db";
const STEPS = ["step-1", "step-2", "step-3", "final"];
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/; // 폰트 CDN 오류는 네트워크 사정이라 무시
const STORAGE_KEY = "sb-127-auth-token";
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "student@example.com", user_metadata: { full_name: "김영남" } };

// fail 모드에서 가짜 Supabase가 일부러 낸 500 응답 기록(브라우저 네트워크 로그)
const isMock500 = (e) => e.includes("/__mock-supabase/") && e.includes("500");
async function pageErrors(h, { allowMock500 = false } = {}) {
  return (await h.errors()).filter((e) => !FONT_CDN.test(e) && !(allowMock500 && isMock500(e)));
}

// 조건이 참이 될 때까지 기다린다(비동기 DB 응답·화면 갱신용)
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

// 가짜 로그인 세션을 심는다(테스트 시작 시 /__health 페이지 = 같은 출처에 있다)
async function plantSession(page) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const accessToken = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 })}.mock-signature`;
  const session = { access_token: accessToken, refresh_token: "mock-refresh-token", token_type: "bearer", expires_in: 3600, expires_at: now + 3600, user: USER };
  await page.evaluate((a) => localStorage.setItem(a.key, a.value), { key: STORAGE_KEY, value: JSON.stringify(session) });
}

const itemCount = (page) => page.evaluate(() => document.querySelectorAll("#todo-list li").length);
const todoRequests = async (h) => (await h.server("/__requests")).filter((r) => r.path === "/rest/v1/todos");

await suite("todo-db", (test) => {
  // (1) 원본 config.js(자리표시)면 안내 띠가 보이고 가짜 Supabase 요청이 0건
  for (const step of STEPS) {
    test(`${step}: 자리표시 config.js면 안내 띠가 보이고 Supabase 요청이 없다`, async ({ page, h, expect }) => {
      await h.goto(`${BASE}/${step}/index.html`);
      expect.ok(await h.visible("#config-banner"), "안내 띠가 보여야 합니다");
      expect.equal(await h.text("#config-banner"), "config.js에 Supabase 주소와 공개 키를 넣어 주세요", "안내 띠 문구");
      await page.waitForTimeout(500);
      expect.deepEqual(await h.server("/__requests"), [], "가짜 Supabase 요청");
      if (step !== "step-1") expect.equal(await h.visible("#todo-section"), false, "목록은 숨어 있어야 합니다");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  // (2) 가짜 Supabase 주소 + 로그아웃 상태
  test("step-1: 접속 정보가 있으면 안내 띠 없이 연결 준비 완료를 보인다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.goto(`${BASE}/step-1/index.html`);
    expect.equal(await h.visible("#config-banner"), false, "안내 띠가 숨어야 합니다");
    expect.equal(await h.text("#connection-status"), "Supabase 연결 준비 완료!", "연결 상태 문구");
    await page.fill("#todo-input", "우유 사기");
    await page.click("#add-button");
    expect.equal(await itemCount(page), 1, "메모리 목록 추가");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  for (const step of ["step-2", "step-3", "final"]) {
    test(`${step}: 로그아웃 상태에서는 목록 대신 로그인 버튼이 보인다`, async ({ h, expect, page }) => {
      await h.server("/__mode?config=mock");
      await h.goto(`${BASE}/${step}/index.html`);
      await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
      expect.equal(await h.visible("#config-banner"), false, "안내 띠가 숨어야 합니다");
      expect.equal(await h.visible("#todo-section"), false, "목록은 숨어 있어야 합니다");
      expect.equal(await h.visible("#logout-button"), false, "로그아웃 버튼은 숨어 있어야 합니다");
      expect.deepEqual(await todoRequests(h), [], "로그아웃 상태의 todos 요청");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  // (3) 로그인 버튼 → 가짜 Supabase의 authorize로 이동(실제 Google로 나가지 않음)
  for (const step of ["step-2", "final"]) {
    test(`${step}: 로그인 버튼은 provider=google, redirect_to=현재 주소로 이동한다`, async ({ page, h, expect }) => {
      await h.server("/__mode?config=mock");
      await h.goto(`${BASE}/${step}/index.html`);
      const pageUrl = h.url(`${BASE}/${step}/index.html`);
      await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
      await page.click("#login-button");
      await waitFor(page, () => page.evaluate(() => location.pathname.endsWith("/auth/v1/authorize")), "authorize 이동");
      const href = new URL(await page.evaluate(() => location.href));
      expect.equal(href.searchParams.get("provider"), "google", "provider");
      expect.equal(href.searchParams.get("redirect_to"), pageUrl, "redirect_to");
      const reqs = (await h.server("/__requests")).filter((r) => r.path === "/auth/v1/authorize");
      expect.equal(reqs.length, 1, "authorize 요청 기록");
    });
  }

  // (4) 로그인 상태 흉내 + DB 불러오기·추가(·완료·삭제)
  test("step-3: 로그인하면 이름이 보이고, 추가한 할 일이 DB에 저장돼 새로고침 뒤에도 남는다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await plantSession(page);
    await h.goto(`${BASE}/step-3/index.html`);
    await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
    expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
    await waitFor(page, async () => (await todoRequests(h)).some((r) => r.method === "GET"), "불러오기 요청");

    await page.fill("#todo-input", "우유 사기");
    await page.press("#todo-input", "Enter");
    await waitFor(page, async () => (await itemCount(page)) === 1, "추가 후 목록 1개");
    const post = (await todoRequests(h)).find((r) => r.method === "POST");
    expect.deepEqual(JSON.parse(post.body), { content: "우유 사기" }, "추가 요청 본문(user_id는 DB 기본값)");

    await h.goto(`${BASE}/step-3/index.html`);
    await waitFor(page, async () => (await itemCount(page)) === 1, "새로고침 뒤 목록 유지");
    expect.equal(await h.text("#todo-list .todo-text"), "우유 사기", "새로고침 뒤 할 일");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("final: 로그인 상태에서 불러오기·추가·완료·삭제가 기대한 DB 요청을 보내고, 로그아웃하면 로그인 화면으로", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await plantSession(page);
    await h.goto(`${BASE}/final/index.html`);
    await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
    expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
    expect.equal(await h.visible("#login-section"), false, "로그인 카드는 숨어야 합니다");
    const get = await waitFor(page, async () => (await todoRequests(h)).find((r) => r.method === "GET"), "불러오기 요청");
    expect.equal(new URLSearchParams(get.query).get("order"), "created_at.asc", "불러오기 정렬");

    // 빈 입력·공백은 요청하지 않는다
    await page.fill("#todo-input", "   ");
    await page.press("#todo-input", "Enter");
    await page.fill("#todo-input", "우유 사기");
    await page.click("#add-button");
    await waitFor(page, async () => (await itemCount(page)) === 1, "추가 후 목록 1개");
    const posts = (await todoRequests(h)).filter((r) => r.method === "POST");
    expect.equal(posts.length, 1, "추가 요청 수(공백 입력은 요청 없음)");
    expect.deepEqual(JSON.parse(posts[0].body), { content: "우유 사기" }, "추가 요청 본문");
    expect.equal(await h.text("#remaining-count"), "1", "남은 할 일");

    await page.click("#todo-list .todo-toggle");
    await waitFor(page, () => page.evaluate(() => document.querySelector("#todo-list li")?.classList.contains("done")), "완료 표시");
    const patch = (await todoRequests(h)).find((r) => r.method === "PATCH");
    expect.equal(patch.query, "?id=eq.1", "완료 요청 대상");
    expect.deepEqual(JSON.parse(patch.body), { done: true }, "완료 요청 본문");
    expect.equal(await h.text("#remaining-count"), "0", "완료 후 남은 할 일");

    await page.click("#todo-list .todo-delete");
    await waitFor(page, async () => (await itemCount(page)) === 0, "삭제 후 목록 0개");
    const del = (await todoRequests(h)).find((r) => r.method === "DELETE");
    expect.equal(del.query, "?id=eq.1", "삭제 요청 대상");
    expect.ok(await h.visible("#empty-message"), "빈 목록 안내");

    await page.click("#logout-button");
    await waitFor(page, () => h.visible("#login-button"), "로그아웃 후 로그인 버튼");
    expect.equal(await h.visible("#todo-section"), false, "로그아웃 후 목록 숨김");
    expect.equal(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY), null, "세션 삭제");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  // (5) 저장 실패 흉내
  test("final: Supabase 요청이 실패하면 불러오기·저장 오류 문구가 보인다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock&supabase=fail");
    await plantSession(page);
    await h.goto(`${BASE}/final/index.html`);
    await waitFor(page, () => h.visible("#error-message"), "불러오기 오류 문구");
    expect.ok((await h.text("#error-message")).startsWith("할 일을 불러오지 못했어요"), "불러오기 오류 문구");

    await page.fill("#todo-input", "우유 사기");
    await page.click("#add-button");
    await waitFor(page, async () => (await h.text("#error-message")).startsWith("저장에 실패했어요"), "저장 오류 문구");
    expect.equal(await itemCount(page), 0, "실패하면 목록에 넣지 않는다");
    expect.equal(await page.evaluate(() => document.getElementById("todo-input").value), "우유 사기", "실패하면 입력을 지우지 않는다");
    await h.screenshot("todo-db-final-error");
    expect.deepEqual(await pageErrors(h, { allowMock500: true }), [], "페이지 오류(의도한 500 제외)");
  });

  // (6) 390px
  test("final: 390px 폭에서 로그아웃·로그인 화면 모두 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.setViewport(390);
    await h.goto(`${BASE}/final/index.html`);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await h.hasHorizontalScroll(), false, "로그아웃 화면 가로 스크롤");

    await plantSession(page);
    await h.goto(`${BASE}/final/index.html`);
    await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
    await page.fill("#todo-input", "띄어쓰기없는아주긴할일".repeat(8));
    await page.press("#todo-input", "Enter");
    await waitFor(page, async () => (await itemCount(page)) === 1, "긴 할 일 추가");
    expect.equal(await h.hasHorizontalScroll(), false, "로그인 화면 가로 스크롤");
    await h.screenshot("todo-db-final-390");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("자리표시 화면 390px도 가로 스크롤이 없다", async ({ h, expect }) => {
    await h.setViewport(390);
    await h.goto(`${BASE}/final/index.html`);
    expect.equal(await h.hasHorizontalScroll(), false, "안내 띠 화면 가로 스크롤");
    expect.ok(await h.visible("#config-banner"), "안내 띠");
  });
});
