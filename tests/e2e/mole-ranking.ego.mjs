// FR-016·FR-002: 두더지 랭킹 예제의 실제 브라우저 동작(ego lite + 가짜 Supabase)
// 가짜 Supabase(tests/support/static-server.mjs)의 scores·leaderboard를 쓰므로 실제 Google·실제 DB로는 나가지 않는다.
// 로그인 상태 흉내: supabase-js v2가 읽는 localStorage 세션(sb-127-auth-token)을 심는다(todo-db.ego.mjs와 같은 방식).
// 게임은 ?seconds=3(테스트용 짧은 게임)으로 돌린다.
/* global document */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

const BASE = "/examples/05-mole-ranking";
const STEPS = ["step-1", "step-2", "step-3", "final"];
const SAVE_STEPS = ["step-2", "step-3", "final"];
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/; // 폰트 CDN 오류는 네트워크 사정이라 무시
const STORAGE_KEY = "sb-127-auth-token";
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "student@example.com", user_metadata: { full_name: "김영남" } };
const LOGIN_NOTICE = "로그인하면 기록이 저장됩니다";

const isMock500 = (e) => e.includes("/__mock-supabase/") && e.includes("500");
async function pageErrors(h, { allowMock500 = false } = {}) {
  return (await h.errors()).filter((e) => !FONT_CDN.test(e) && !(allowMock500 && isMock500(e)));
}

// 조건이 참이 될 때까지 기다린다(비동기 DB 응답·화면 갱신·게임 종료용)
async function waitFor(page, fn, what, timeout = 7000) {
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

const score = async (h) => Number(await h.text("#score"));
const scorePosts = async (h) => (await h.server("/__requests")).filter((r) => r.path === "/rest/v1/scores" && r.method === "POST");
const leaderboardGets = async (h) => (await h.server("/__requests")).filter((r) => r.path === "/rest/v1/leaderboard" && r.method === "GET");
const rankingItems = (page) => page.evaluate(() => [...document.querySelectorAll("#ranking-list li")].map((li) => [...li.children].map((c) => c.textContent.trim()).join(" ")));

// 두더지(.hole.up, 많아야 1개)를 클릭해 점수가 오를 때까지 시도한다. 그 사이 두더지가 옮겨 0개가 되면 click이 실패하므로 다시 시도
async function hitOneMole(page, h) {
  const before = await score(h);
  for (let i = 0; i < 8; i++) {
    if (await page.evaluate(() => Boolean(document.querySelector("#board .hole.up")))) {
      try { await page.click("#board .hole.up"); } catch { /* 다음 시도 */ }
      if ((await score(h)) > before) return true;
    }
    await page.waitForTimeout(150);
  }
  return false;
}

// 시작 → (가능하면) 두더지 1번 잡기 → 종료 화면까지
async function playToEnd(page, h, { hit = true } = {}) {
  await page.click("#start-button");
  if (hit) await hitOneMole(page, h);
  await waitFor(page, () => h.visible("#result"), "종료 화면");
  return score(h);
}

await suite("mole-ranking", (test) => {
  // (1) 원본 config.js(자리표시)면 안내 띠가 보이고 가짜 Supabase 요청이 0건, 게임은 된다
  for (const step of STEPS) {
    test(`${step}: 자리표시 config.js면 안내 띠·요청 0건이고 게임은 끝까지 된다`, async ({ page, h, expect }) => {
      await h.goto(`${BASE}/${step}/index.html?seconds=3`);
      expect.ok(await h.visible("#config-banner"), "안내 띠가 보여야 합니다");
      expect.equal(await h.text("#config-banner"), "config.js에 Supabase 주소와 공개 키를 넣어 주세요", "안내 띠 문구");
      expect.equal(await page.evaluate(() => document.getElementById("login-button").disabled), true, "로그인 버튼은 꺼져 있어야 합니다");
      expect.equal(await page.evaluate(() => document.querySelectorAll("#board .hole").length), 9, "구멍 개수");
      await playToEnd(page, h, { hit: false });
      await page.waitForTimeout(300);
      expect.deepEqual(await h.server("/__requests"), [], "가짜 Supabase 요청");
      if (step === "final") expect.equal(await h.text("#save-message"), LOGIN_NOTICE, "로그인 안내");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  // step-1: 로그인·로그아웃 화면만(저장 없음)
  test("step-1: 로그아웃이면 로그인 버튼, 로그인 상태면 이름과 로그아웃 버튼. 게임이 끝나도 저장 요청이 없다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock");
    await h.goto(`${BASE}/step-1/index.html`);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    expect.equal(await h.visible("#logout-button"), false, "로그아웃 버튼은 숨어 있어야 합니다");

    await plantSession(page);
    await h.goto(`${BASE}/step-1/index.html?seconds=3`);
    await waitFor(page, () => h.visible("#logout-button"), "로그아웃 버튼");
    expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
    expect.equal(await h.visible("#login-button"), false, "로그인 버튼은 숨어야 합니다");
    await playToEnd(page, h, { hit: false });
    await page.waitForTimeout(500);
    expect.equal((await scorePosts(h)).length, 0, "단계 1은 점수를 저장하지 않는다");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });

  // (2) 비로그인으로 게임 끝 → 저장 요청 없음. final은 안내 문구, 랭킹은 로그인 없이도 조회
  for (const step of SAVE_STEPS) {
    test(`${step}: 비로그인으로 게임을 끝내면 scores 저장 요청이 없다${step === "final" ? "(안내 문구 표시)" : ""}`, async ({ page, h, expect }) => {
      await h.server("/__mode?config=mock");
      await h.goto(`${BASE}/${step}/index.html?seconds=3`);
      await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
      if (step !== "step-2") {
        await waitFor(page, async () => (await leaderboardGets(h)).length === 1, "비로그인 랭킹 조회");
        await waitFor(page, async () => (await h.text("#ranking-message")) === "아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요!", "빈 랭킹 안내");
      }
      await playToEnd(page, h);
      await page.waitForTimeout(500);
      expect.equal((await scorePosts(h)).length, 0, "비로그인 scores insert 요청 수");
      if (step === "final") {
        expect.ok(await h.visible("#save-message"), "안내 문구가 보여야 합니다");
        expect.equal(await h.text("#save-message"), LOGIN_NOTICE, "비로그인 안내 문구");
      } else {
        expect.equal(await h.visible("#save-message"), false, "final 전에는 비로그인 안내가 없다");
      }
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  // (3) 로그인 상태로 게임 끝 → scores POST 정확히 1회(본문 score·player_name), 랭킹 갱신
  for (const step of SAVE_STEPS) {
    test(`${step}: 로그인 상태로 게임을 끝내면 점수를 정확히 한 번 저장한다${step === "step-2" ? "" : "(랭킹 갱신)"}`, async ({ page, h, expect }) => {
      await h.server("/__mode?config=mock");
      await plantSession(page);
      await h.goto(`${BASE}/${step}/index.html?seconds=3`);
      await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
      expect.equal(await h.text("#user-name"), "김영남님", "사용자 이름");
      const finalScore = await playToEnd(page, h);
      expect.ok(finalScore >= 1, `최종 점수는 1 이상: ${finalScore}`);
      await waitFor(page, async () => (await h.text("#save-message"))?.startsWith("기록을 저장했어요"), "저장 성공 문구");
      await page.waitForTimeout(1500); // 타이머가 더 돌아도 다시 저장하지 않는지 본다
      const posts = await scorePosts(h);
      expect.equal(posts.length, 1, "scores insert 요청 수");
      expect.deepEqual(JSON.parse(posts[0].body), { score: finalScore, player_name: "김영남" }, "저장 요청 본문(user_id는 DB 기본값)");
      if (step !== "step-2") {
        await waitFor(page, async () => (await leaderboardGets(h)).length >= 2, "저장 뒤 랭킹 다시 불러오기");
        await waitFor(page, async () => (await rankingItems(page)).length === 1, "랭킹 1줄");
        expect.deepEqual(await rankingItems(page), [`1 김영남 ${finalScore}점`], "랭킹 표시");
        expect.equal(await h.visible("#ranking-message"), false, "기록이 있으면 빈 랭킹 안내는 숨는다");
      }
      if (step === "final") {
        // 다시 시작 → 다음 게임이 끝나면 다시 정확히 1번(총 2번)
        await playToEnd(page, h, { hit: false });
        await waitFor(page, async () => (await scorePosts(h)).length === 2, "두 번째 게임 저장");
        await page.waitForTimeout(1500);
        expect.equal((await scorePosts(h)).length, 2, "게임 2번 = 저장 2번");
        expect.deepEqual(await rankingItems(page), [`1 김영남 ${finalScore}점`], "랭킹은 사용자별 최고 점수");
      }
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  }

  // (4) 저장 실패 → 실패 문구, 게임 화면 유지
  test("final: 저장이 실패하면 '기록 저장에 실패했어요'가 보이고 게임 화면이 그대로다", async ({ page, h, expect }) => {
    await h.server("/__mode?config=mock&supabase=fail");
    await plantSession(page);
    await h.goto(`${BASE}/final/index.html?seconds=3`);
    await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
    await waitFor(page, async () => (await h.text("#ranking-message")) === "랭킹을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.", "랭킹 불러오기 실패 문구");
    const finalScore = await playToEnd(page, h);
    await waitFor(page, async () => (await h.text("#save-message"))?.startsWith("기록 저장에 실패했어요"), "저장 실패 문구");
    expect.equal((await scorePosts(h)).length, 1, "저장 시도 1번");
    expect.ok(await h.visible("#result"), "종료 화면 유지");
    expect.equal(Number(await h.text("#final-score")), finalScore, "최종 점수 유지");
    expect.equal(await page.evaluate(() => document.querySelectorAll("#board .hole").length), 9, "게임판 유지");
    expect.equal(await h.text("#start-button"), "다시 시작", "다시 시작 버튼");
    expect.equal(await page.evaluate(() => document.getElementById("start-button").disabled), false, "다시 시작할 수 있어야 합니다");
    await h.screenshot("mole-ranking-final-save-fail");
    expect.deepEqual(await pageErrors(h, { allowMock500: true }), [], "페이지 오류(의도한 500 제외)");
  });

  // (5) 390px
  test("final: 390px 폭에서 비로그인·로그인 화면 모두 가로 스크롤이 없다", async ({ page, h, expect }) => {
    await h.setViewport(390);
    await h.goto(`${BASE}/final/index.html`);
    expect.equal(await h.hasHorizontalScroll(), false, "자리표시 화면 가로 스크롤");

    await h.server("/__mode?config=mock");
    await h.goto(`${BASE}/final/index.html?seconds=3`);
    await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
    await playToEnd(page, h, { hit: false });
    expect.equal(await h.hasHorizontalScroll(), false, "비로그인 종료 화면 가로 스크롤");

    await plantSession(page);
    await h.goto(`${BASE}/final/index.html?seconds=3`);
    await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
    await page.click("#start-button");
    await hitOneMole(page, h);
    expect.equal(await h.hasHorizontalScroll(), false, "로그인 게임 중 가로 스크롤");
    await waitFor(page, () => h.visible("#result"), "종료 화면");
    await waitFor(page, async () => (await rankingItems(page)).length === 1, "랭킹 1줄");
    expect.equal(await h.hasHorizontalScroll(), false, "로그인 종료·랭킹 화면 가로 스크롤");
    await h.screenshot("mole-ranking-final-390");
    expect.deepEqual(await pageErrors(h), [], "페이지 오류");
  });
});
