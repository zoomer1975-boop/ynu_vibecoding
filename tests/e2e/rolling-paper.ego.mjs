// FR-019·NFR-008: 종합 제작 완성본(롤링페이퍼)의 실제 브라우저 동작(ego lite + 가짜 Supabase)
// 가짜 Supabase(tests/support/static-server.mjs)의 /rest/v1/messages 메모리 테이블을 쓴다(실제 Google·실제 DB로 나가지 않음).
// 다른 사람 쪽지는 테스트 전용 GET /__seed?table=messages 로 미리 심는다.
// 로그인 상태 흉내는 tests/e2e/todo-db.ego.mjs와 같다(localStorage sb-127-auth-token).
/* global document, location */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const APP = "/examples/capstone/rolling-paper/app/index.html";
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/;
const STORAGE_KEY = "sb-127-auth-token";
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "student@example.com", user_metadata: { full_name: "김영남" } };
const OTHER = { user_id: "00000000-0000-4000-8000-000000000002", author_name: "박친구", content: "다들 수고했어요", color: "sky" };

// 다른 사람 쪽지를 가짜 Supabase 서버에 심는다(요청 기록에는 남지 않음)
const seedOther = (h) => h.server(`/__seed?table=messages&${new URLSearchParams(OTHER)}`);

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

// 테스트 시작 시 /__health 페이지(같은 출처)에서 가짜 로그인 세션을 심는다
function mockAccessToken() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 })}.mock-signature`;
}

async function plantSession(page) {
  const now = Math.floor(Date.now() / 1000);
  const session = { access_token: mockAccessToken(), refresh_token: "mock-refresh-token", token_type: "bearer", expires_in: 3600, expires_at: now + 3600, user: USER };
  await page.evaluate((a) => localStorage.setItem(a.key, a.value), { key: STORAGE_KEY, value: JSON.stringify(session) });
}

// 앱을 거치지 않고 가짜 Supabase REST에 직접 요청한다(자물쇠 정책 흉내 확인용)
async function rest(h, method, query, token, body) {
  const res = await fetch(h.url(`/__mock-supabase/rest/v1/messages${query}`), {
    method,
    headers: { apikey: "mock-publishable-key", authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

const noteCount = (page) => page.evaluate(() => document.querySelectorAll("#message-list li").length);
const messageRequests = async (h) => (await h.server("/__requests")).filter((r) => r.path === "/rest/v1/messages");

await suite("rolling-paper", (test) => {
  test("자리표시 config.js면 안내 띠가 보이고 Supabase 요청이 없다", async ({ page, h, expect }) => {
    await h.goto(APP);
    expect.equal(await h.text("#config-banner"), "config.js에 Supabase 주소와 공개 키를 넣어 주세요", "안내 띠 문구");
    expect.ok(await h.visible("#config-banner"), "안내 띠가 보여야 합니다");
    await page.waitForTimeout(500);
    expect.deepEqual(await h.server("/__requests"), [], "가짜 Supabase 요청");
    expect.equal(await h.visible("#board-section"), false, "쪽지 벽은 숨어 있어야 합니다");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("로그아웃 상태: 쪽지 대신 로그인 버튼, messages 요청 없음, 버튼은 provider=google로 이동", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.goto(APP);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await h.visible("#config-banner"), false, "안내 띠가 숨어야 합니다");
    expect.equal(await h.visible("#board-section"), false, "쪽지 벽은 숨어 있어야 합니다");
    expect.deepEqual(await messageRequests(h), [], "로그아웃 상태의 messages 요청");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");

    await page.click("#login-button");
    await waitFor(page, () => page.evaluate(() => location.pathname.endsWith("/auth/v1/authorize")), "authorize 이동");
    const href = new URL(await page.evaluate(() => location.href));
    expect.equal(href.searchParams.get("provider"), "google", "provider");
    expect.equal(href.searchParams.get("redirect_to"), h.url(APP), "redirect_to");
  });

  test("로그인: 쪽지 표시 → 빈 내용 거부 → 쓰기(POST 본문) → 내 쪽지만 지우기(DELETE) → 로그아웃", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    const other = await seedOther(h);
    await plantSession(page);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#board-section"), "쪽지 벽");
    expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
    expect.equal(await page.evaluate(() => document.getElementById("author-input").value), "김영남", "보내는 사람 기본값");
    const get = await waitFor(page, async () => (await messageRequests(h)).find((r) => r.method === "GET"), "불러오기 요청");
    expect.equal(new URLSearchParams(get.query).get("order"), "created_at.desc", "최신 순 정렬");

    // 남의 쪽지: 보이지만 지우기 버튼은 없다
    await waitFor(page, async () => (await noteCount(page)) === 1, "남의 쪽지 1개");
    expect.equal(await h.text("#message-list .note-text"), "다들 수고했어요", "남의 쪽지 내용");
    expect.equal(await page.evaluate(() => document.querySelectorAll("#message-list .note-delete").length), 0, "남의 쪽지에는 지우기 없음");

    // 공백만 있는 내용은 요청하지 않고 안내한다
    await page.fill("#content-input", "   ");
    await page.click("#send-button");
    await waitFor(page, () => h.visible("#error-message"), "빈 내용 안내");
    expect.equal(await h.text("#error-message"), "내용을 1~300자로 적어 주세요.", "빈 내용 문구");
    expect.equal((await messageRequests(h)).filter((r) => r.method === "POST").length, 0, "빈 내용은 POST 없음");

    // 분홍 쪽지 쓰기
    await page.fill("#content-input", "  5일 동안 고마웠어요!  ");
    await page.click('input[name="color"][value="pink"]');
    await page.click("#send-button");
    await waitFor(page, async () => (await noteCount(page)) === 2, "쓰기 후 쪽지 2개");
    const posts = (await messageRequests(h)).filter((r) => r.method === "POST");
    expect.equal(posts.length, 1, "POST 1번");
    expect.deepEqual(JSON.parse(posts[0].body), { author_name: "김영남", content: "5일 동안 고마웠어요!", color: "pink" }, "POST 본문(user_id는 DB 기본값)");
    expect.equal(await h.visible("#error-message"), false, "성공하면 오류 문구가 사라진다");
    expect.equal(await page.evaluate(() => document.querySelector("#message-list li").className), "note note-pink", "새 쪽지는 맨 앞, 분홍");
    expect.equal(await h.text("#message-list li .note-author"), "- 김영남", "보낸 사람");
    expect.equal(await page.evaluate(() => document.getElementById("content-input").value), "", "성공하면 입력을 비운다");
    expect.equal(await h.text("#message-count"), "2", "쪽지 수");

    // 새로고침해도 남는다(가짜 테이블에 저장됨)
    await h.goto(APP);
    await waitFor(page, async () => (await noteCount(page)) === 2, "새로고침 뒤 쪽지 2개");
    expect.equal(await page.evaluate(() => document.querySelectorAll("#message-list .note-delete").length), 1, "지우기 버튼은 내 쪽지에만");

    await page.click("#message-list .note-delete");
    await waitFor(page, async () => (await noteCount(page)) === 1, "지운 뒤 쪽지 1개");
    const del = (await messageRequests(h)).find((r) => r.method === "DELETE");
    expect.equal(del.query, "?id=eq.2", "DELETE 대상");
    expect.equal(await h.text("#message-list .note-author"), "- 박친구", "남의 쪽지는 남는다");

    // 앱 버튼을 거치지 않고 남의 쪽지를 지우려 해도 지워지지 않는다(본인 삭제 정책), 비로그인 추가는 401
    const token = mockAccessToken();
    expect.deepEqual(await rest(h, "DELETE", `?id=eq.${other.id}`, token), { status: 200, body: [] }, "남의 쪽지 직접 삭제 시도");
    expect.equal((await rest(h, "POST", "", "mock-publishable-key", { author_name: "익명", content: "몰래", color: "yellow" })).status, 401, "비로그인 추가");
    const left = (await rest(h, "GET", "", token)).body;
    expect.deepEqual(left.map((m) => m.author_name), ["박친구"], "서버에 남은 쪽지");

    await page.click("#logout-button");
    await waitFor(page, () => h.visible("#login-button"), "로그아웃 후 로그인 버튼");
    expect.equal(await h.visible("#board-section"), false, "로그아웃 후 쪽지 벽 숨김");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("Supabase 요청이 실패하면 불러오기·붙이기 오류 문구가 보이고 입력은 남는다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock&supabase=fail");
    await plantSession(page);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#error-message"), "불러오기 오류 문구");
    expect.equal(await h.text("#error-message"), "쪽지를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.", "불러오기 오류 문구");

    await page.fill("#content-input", "고마워요");
    await page.click("#send-button");
    await waitFor(page, async () => (await h.text("#error-message")).startsWith("쪽지를 붙이지 못했어요"), "붙이기 오류 문구");
    expect.equal(await noteCount(page), 0, "실패하면 벽에 붙이지 않는다");
    expect.equal(await page.evaluate(() => document.getElementById("content-input").value), "고마워요", "실패하면 입력을 지우지 않는다");
    await h.screenshot("rolling-paper-error");
    expect.deepEqual(await pageErrors(h, { allowMock500: true }), [], "페이지 오류(의도한 500 제외)");
  });

  test("390px 폭: 자리표시·로그아웃·로그인(긴 쪽지) 화면 모두 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto(APP);
    expect.equal(await h.hasHorizontalScroll(), false, "자리표시 화면 가로 스크롤");

    await h.server("/__mode?config=mock");
    await h.goto(APP);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await h.hasHorizontalScroll(), false, "로그아웃 화면 가로 스크롤");

    await seedOther(h);
    await plantSession(page);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#board-section"), "쪽지 벽");
    await page.fill("#content-input", "띄어쓰기없는아주긴쪽지".repeat(10));
    await page.click("#send-button");
    await waitFor(page, async () => (await noteCount(page)) === 2, "긴 쪽지 추가");
    expect.equal(await h.hasHorizontalScroll(), false, "로그인 화면 가로 스크롤");
    await h.screenshot("rolling-paper-390");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });
});
