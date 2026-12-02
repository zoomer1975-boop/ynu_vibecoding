// FR-019·NFR-008: 종합 제작 완성본(퀴즈 랭킹)의 실제 브라우저 동작(ego lite + 가짜 Supabase)
// 가짜 Supabase(tests/support/static-server.mjs)의 /rest/v1/quiz_scores·quiz_leaderboard 메모리 테이블을 쓴다(실제 Google·실제 DB로 나가지 않음).
// 다른 사람 점수는 테스트 전용 GET /__seed?table=quiz_scores 로 미리 심는다.
// 로그인 상태 흉내는 tests/e2e/rolling-paper.ego.mjs와 같다(localStorage sb-127-auth-token).
/* global document, location, QUESTIONS */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const APP = "/examples/capstone/quiz-ranking/app/index.html";
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/;
const STORAGE_KEY = "sb-127-auth-token";
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "student@example.com", user_metadata: { full_name: "김영남" } };
const OTHER = { user_id: "00000000-0000-4000-8000-000000000002", quiz_id: "vibe-basics", player_name: "박친구", score: "5" };
const LOGIN_NOTICE = "로그인하면 기록이 저장됩니다";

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
async function plantSession(page) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const accessToken = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 })}.mock-signature`;
  const session = { access_token: accessToken, refresh_token: "mock-refresh-token", token_type: "bearer", expires_in: 3600, expires_at: now + 3600, user: USER };
  await page.evaluate((a) => localStorage.setItem(a.key, a.value), { key: STORAGE_KEY, value: JSON.stringify(session) });
}

const requestsTo = async (h, path, method) => (await h.server("/__requests")).filter((r) => r.path === path && r.method === method);
const scorePosts = (h) => requestsTo(h, "/rest/v1/quiz_scores", "POST");
const rankingGets = (h) => requestsTo(h, "/rest/v1/quiz_leaderboard", "GET");
const rankingItems = (page) => page.evaluate(() => [...document.querySelectorAll("#ranking-list li")].map((li) => [...li.children].map((c) => c.textContent.trim()).join(" ")));

// 앱의 문제 목록에서 정답 번호를 읽는다. correctCount개는 맞히고 나머지는 틀리는 답안을 만든다
async function answerSheet(page, correctCount) {
  const answers = await page.evaluate(() => QUESTIONS.map((q) => q.answer));
  return answers.map((a, i) => (i < correctCount ? a : (a + 1) % 4));
}

// 시작(또는 다시 풀기) → 답안대로 풀기 → 결과 화면. 마지막 [결과 보기]는 한 번에 두 번 눌러 중복 저장이 없는지도 본다
async function playToEnd(page, h, sheet, startSelector = "#start-button") {
  await page.click(startSelector);
  for (let i = 0; i < sheet.length; i++) {
    await waitFor(page, async () => (await h.text("#progress")) === `${i + 1} / ${sheet.length}`, `${i + 1}번 문제`);
    await page.click(`#choices .choice:nth-child(${sheet[i] + 1})`);
    await waitFor(page, () => h.visible("#next-button"), "다음 버튼");
    if (i < sheet.length - 1) await page.click("#next-button");
    else await page.evaluate(() => { const b = document.getElementById("next-button"); b.click(); b.click(); });
  }
  await waitFor(page, () => h.visible("#result-section"), "결과 화면");
  return Number(await h.text("#final-score"));
}

await suite("quiz-ranking", (test) => {
  test("자리표시 config.js면 안내 띠가 보이고 Supabase 요청 없이 퀴즈는 끝까지 된다", async ({ page, h, expect }) => {
    await h.goto(APP);
    expect.equal(await h.text("#config-banner"), "config.js에 Supabase 주소와 공개 키를 넣어 주세요", "안내 띠 문구");
    expect.ok(await h.visible("#config-banner"), "안내 띠가 보여야 합니다");
    expect.equal(await page.evaluate(() => document.getElementById("login-button").disabled), true, "로그인 버튼 잠김");
    expect.equal(await h.text("#ranking-message"), "config.js를 채우면 랭킹이 보여요.", "랭킹 자리 안내");
    const sheet = await answerSheet(page, 4);
    expect.equal(await playToEnd(page, h, sheet), 4, "최종 점수");
    expect.equal(await h.text("#save-message"), LOGIN_NOTICE, "저장 안내");
    expect.deepEqual(await h.server("/__requests"), [], "가짜 Supabase 요청");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("비로그인: 랭킹은 보이고, 퀴즈를 끝내면 점수 표시 + 로그인 안내, quiz_scores POST 0건", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.server(`/__seed?table=quiz_scores&${new URLSearchParams(OTHER)}`);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    await waitFor(page, async () => (await rankingItems(page)).length === 1, "비로그인 랭킹");
    expect.deepEqual(await rankingItems(page), ["1 박친구 5점"], "랭킹 표시");
    const get = (await rankingGets(h))[0];
    const q = new URLSearchParams(get.query);
    expect.deepEqual([q.get("quiz_id"), q.get("order"), q.get("limit")], ["eq.vibe-basics", "best_score.desc", "10"], "랭킹 조회 조건");

    const sheet = await answerSheet(page, 6);
    await page.click("#start-button");
    expect.equal(await h.visible("#ranking-section"), false, "문제 푸는 동안 랭킹 숨김");
    expect.equal(await h.text("#progress"), `1 / ${sheet.length}`, "진행 표시");
    // 1번 문제를 틀리면 오답 표시와 정답 안내, 보기는 잠긴다
    await page.click(`#choices .choice:nth-child(${((sheet[0] + 1) % 4) + 1})`);
    await waitFor(page, () => h.visible("#feedback"), "피드백");
    expect.ok((await h.text("#feedback")).startsWith("아쉬워요. 정답은"), "오답 안내");
    expect.equal(await page.evaluate(() => document.querySelectorAll("#choices .choice:disabled").length), 4, "고른 뒤 보기 잠김");
    expect.equal(await page.evaluate(() => document.querySelectorAll("#choices .correct, #choices .wrong").length), 2, "정답·오답 표시");
    expect.equal(await h.text("#score"), "0", "틀리면 0점");
    await page.click("#next-button");
    // 2번 문제를 맞히면 정답 안내와 1점
    await page.click(`#choices .choice:nth-child(${sheet[1] + 1})`);
    await waitFor(page, () => h.visible("#feedback"), "피드백");
    expect.ok((await h.text("#feedback")).startsWith("정답!"), "정답 안내");
    expect.equal(await h.text("#score"), "1", "맞히면 1점");

    // 처음부터 다시: 결과 화면의 [다시 풀기]를 쓰기 위해 새로 열어 답안대로 끝까지 푼다
    await h.goto(APP);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await playToEnd(page, h, sheet), 6, "최종 점수");
    expect.equal(await h.text("#save-message"), LOGIN_NOTICE, "비로그인 안내");
    expect.equal(await playToEnd(page, h, sheet, "#restart-button"), 6, "다시 풀기 최종 점수");
    expect.equal(await h.text("#result-total"), String(sheet.length), "전체 문제 수");
    expect.equal(await h.text("#save-message"), LOGIN_NOTICE, "비로그인 안내");
    expect.ok(await h.visible("#ranking-section"), "결과 화면에서 랭킹 보임");
    await page.waitForTimeout(500);
    expect.equal((await scorePosts(h)).length, 0, "비로그인 quiz_scores POST");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");

    await page.click("#login-button");
    await waitFor(page, () => page.evaluate(() => location.pathname.endsWith("/auth/v1/authorize")), "authorize 이동");
    const href = new URL(await page.evaluate(() => location.href));
    expect.equal(href.searchParams.get("provider"), "google", "provider");
    expect.equal(href.searchParams.get("redirect_to"), h.url(APP), "redirect_to");
  });

  test("로그인: 끝나면 quiz_scores POST 정확히 1회(본문)·랭킹 갱신, 다시 풀면 1회 더·랭킹은 최고 점수", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.server(`/__seed?table=quiz_scores&${new URLSearchParams(OTHER)}`);
    await plantSession(page);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
    expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
    await waitFor(page, async () => (await rankingItems(page)).length === 1, "처음 랭킹");

    const sheet = await answerSheet(page, 8);
    expect.equal(await playToEnd(page, h, sheet), 8, "최종 점수");
    await waitFor(page, async () => (await h.text("#save-message")) === "기록을 저장했어요! 아래 랭킹을 확인해 보세요.", "저장 성공 문구");
    await page.waitForTimeout(800); // 더 저장하지 않는지 본다
    const posts = await scorePosts(h);
    expect.equal(posts.length, 1, "quiz_scores POST 수");
    expect.deepEqual(JSON.parse(posts[0].body), { quiz_id: "vibe-basics", player_name: "김영남", score: 8 }, "POST 본문(user_id는 DB 기본값)");
    await waitFor(page, async () => (await rankingGets(h)).length >= 2, "저장 뒤 랭킹 다시 불러오기");
    await waitFor(page, async () => (await rankingItems(page)).length === 2, "랭킹 2줄");
    expect.deepEqual(await rankingItems(page), ["1 김영남 8점", "2 박친구 5점"], "랭킹 갱신");

    // 다시 풀기 → 3점 → 저장 1회 더(총 2회), 랭킹은 사용자별 최고 점수라 그대로
    expect.equal(await playToEnd(page, h, await answerSheet(page, 3), "#restart-button"), 3, "두 번째 점수");
    await waitFor(page, async () => (await scorePosts(h)).length === 2, "두 번째 저장");
    await page.waitForTimeout(800);
    expect.equal((await scorePosts(h)).length, 2, "두 번 풀면 저장 2번");
    await waitFor(page, async () => (await rankingGets(h)).length >= 3, "두 번째 랭킹 갱신");
    expect.deepEqual(await rankingItems(page), ["1 김영남 8점", "2 박친구 5점"], "랭킹은 최고 점수");

    // 앱을 거치지 않은 비로그인(공개 키) 추가는 401(RLS 본인 추가 흉내)
    const res = await fetch(h.url("/__mock-supabase/rest/v1/quiz_scores"), {
      method: "POST",
      headers: { apikey: "mock-publishable-key", authorization: "Bearer mock-publishable-key", "content-type": "application/json" },
      body: JSON.stringify({ quiz_id: "vibe-basics", player_name: "익명", score: 10 }),
    });
    expect.equal(res.status, 401, "비로그인 추가");

    await page.click("#logout-button");
    await waitFor(page, () => h.visible("#login-button"), "로그아웃 후 로그인 버튼");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  test("Supabase 요청이 실패하면 랭킹·저장 실패 문구가 보이고 결과 화면은 그대로다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock&supabase=fail");
    await plantSession(page);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
    await waitFor(page, async () => (await h.text("#ranking-message")) === "랭킹을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.", "랭킹 실패 문구");
    expect.equal(await playToEnd(page, h, await answerSheet(page, 5)), 5, "최종 점수");
    await waitFor(page, async () => (await h.text("#save-message"))?.startsWith("기록 저장에 실패했어요"), "저장 실패 문구");
    expect.equal((await scorePosts(h)).length, 1, "저장 시도 1번");
    expect.ok(await page.evaluate(() => document.getElementById("save-message").classList.contains("error")), "실패는 빨간 상자");
    expect.ok(await h.visible("#result-section"), "결과 화면 유지");
    expect.equal(await h.text("#final-score"), "5", "점수 유지");
    expect.ok(await h.visible("#restart-button"), "다시 풀기 버튼");
    await h.screenshot("quiz-ranking-save-fail");
    expect.deepEqual(await pageErrors(h, { allowMock500: true }), [], "페이지 오류(의도한 500 제외)");
  });

  test("390px 폭: 자리표시·비로그인·로그인(문제·결과·랭킹) 화면 모두 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto(APP);
    expect.equal(await h.hasHorizontalScroll(), false, "자리표시 화면");

    await h.server("/__mode?config=mock");
    await h.server(`/__seed?table=quiz_scores&${new URLSearchParams({ ...OTHER, player_name: "띄어쓰기없는아주긴이름".repeat(4) })}`);
    await h.goto(APP);
    await waitFor(page, async () => (await rankingItems(page)).length === 1, "랭킹");
    expect.equal(await h.hasHorizontalScroll(), false, "비로그인 시작 화면(긴 이름 랭킹)");

    await plantSession(page);
    await h.goto(APP);
    await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
    const sheet = await answerSheet(page, 7);
    await page.click("#start-button");
    await page.click(`#choices .choice:nth-child(${sheet[0] + 1})`);
    await waitFor(page, () => h.visible("#feedback"), "피드백");
    expect.equal(await h.hasHorizontalScroll(), false, "문제 화면(피드백 포함)");
    await h.screenshot("quiz-ranking-390-question");
    await h.goto(APP);
    await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
    await playToEnd(page, h, sheet);
    await waitFor(page, async () => (await rankingItems(page)).length === 2, "랭킹 2줄");
    expect.equal(await h.hasHorizontalScroll(), false, "결과·랭킹 화면");
    await h.screenshot("quiz-ranking-390-result");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });
});
