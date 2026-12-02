// FR-016·phase-03-task-04 수용 기준 2: 두더지 랭킹 완성본(05 final)이 실제 강사 Supabase에
// 로그인 상태의 점수를 저장하고 새로고침 뒤 랭킹에 반영하는지, 비로그인이면 랭킹만 보이고 저장하지 않는지 확인한다.
// 로그인: 테스트 사용자 A(이메일·비밀번호)의 실제 세션을 localStorage(sb-<프로젝트 ref>-auth-token)에 심는다.
//         화면·랭킹 이름은 식별용 "e2e-db"(user_metadata.full_name만 바꿔 심음 → player_name = e2e-db, user_id는 실제 A).
// config.js: 저장소 파일은 그대로 두고 /__mode?config=real 이 실제 주소·공개 키로 바꿔 준다. 게임은 ?seconds=3.
// 정리 불가: scores에는 삭제 정책이 없다(schema.sql). 실행할 때마다 A의 "e2e-db" 행이 1개씩 남는다.
/* global document, window */
const { suite, skipAll } = await import(new URL("./ego-lib.mjs", import.meta.url));

const NAME = "mole-ranking.db";
const PAGE = "/examples/05-mole-ranking/final/index.html?seconds=3";
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/;
const PLAYER = "e2e-db";
const LOGIN_NOTICE = "로그인하면 기록이 저장됩니다";
const env = globalThis.__E2E.env || {};
const REQUIRED = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "TEST_USER_A_EMAIL", "TEST_USER_A_PASSWORD"];

const FETCH_HOOK = `
  if (!window.__e2eFetches) {
    window.__e2eFetches = [];
    const _fetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === "string" ? input : input.url;
      const rec = { method: String((init && init.method) || (input && input.method) || "GET").toUpperCase(), path: new URL(url, location.href).pathname, status: null };
      window.__e2eFetches.push(rec);
      return _fetch(input, init).then((r) => { rec.status = r.status; return r; }, (e) => { rec.status = "error"; throw e; });
    };
  }
`;

async function waitFor(page, fn, what, timeout = 10000) {
  const until = Date.now() + timeout;
  for (;;) {
    let value = null;
    try { value = await fn(); } catch { /* 페이지 이동 중이면 다시 시도 */ }
    if (value) return value;
    if (Date.now() > until) throw new Error(`시간 초과: ${what}`);
    await page.waitForTimeout(150);
  }
}

async function signInA() {
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, "content-type": "application/json" },
    body: JSON.stringify({ email: env.TEST_USER_A_EMAIL, password: env.TEST_USER_A_PASSWORD }),
  });
  if (r.status !== 200) throw new Error(`테스트 사용자 A 로그인 실패(HTTP ${r.status})`);
  return r.json();
}

// 공개 키(비로그인)로 PostgREST 조회: scores·leaderboard는 누구나 조회 가능
async function publicGet(path, headers = {}) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, ...headers } });
  if (!r.ok) throw new Error(`REST GET ${path.split("?")[0]} 실패(HTTP ${r.status})`);
  return r;
}
const myRows = async (userId) => (await publicGet(`scores?select=id,score&user_id=eq.${userId}&player_name=eq.${PLAYER}&order=id.asc`)).json();
const totalScores = async () => Number((await publicGet("scores?select=id", { prefer: "count=exact", range: "0-0" })).headers.get("content-range").split("/")[1]);
const leaderboard = async () => (await publicGet("leaderboard?select=player_name,best_score&order=best_score.desc&limit=10")).json();

const storageKey = () => `sb-${new URL(env.SUPABASE_URL).hostname.split(".")[0]}-auth-token`;
async function plantSession(page, h, session) {
  await h.goto("/__health");
  const stored = { ...session, user: { ...session.user, user_metadata: { ...session.user.user_metadata, full_name: PLAYER } } };
  await page.evaluate((a) => localStorage.setItem(a.key, a.value), { key: storageKey(), value: JSON.stringify(stored) });
}

const fetches = (page) => page.evaluate(() => window.__e2eFetches || []);
const scorePosts = async (page) => (await fetches(page)).filter((f) => f.method === "POST" && f.path.endsWith("/rest/v1/scores"));
const rankingItems = (page) => page.evaluate(() => [...document.querySelectorAll("#ranking-list li")].map((li) => [...li.children].map((c) => c.textContent.trim()).join(" ")));
const score = async (h) => Number(await h.text("#score"));
const pageErrors = async (h) => (await h.errors()).filter((e) => !FONT_CDN.test(e));

// 페이지를 열고 랭킹(GET leaderboard) 응답까지 기다린다
async function open(page, h) {
  await h.goto(PAGE);
  await waitFor(page, async () => (await fetches(page)).some((f) => f.method === "GET" && f.path.endsWith("/rest/v1/leaderboard") && f.status !== null), "랭킹 불러오기 응답");
  const st = (await fetches(page)).find((f) => f.path.endsWith("/rest/v1/leaderboard")).status;
  if (st !== 200) throw new Error(`랭킹 불러오기 HTTP ${st}`);
}

// 화면 랭킹이 DB의 leaderboard(상위 10)와 같아질 때까지 기다린다
async function expectRankingMatchesDb(page, expect, what) {
  const rows = await leaderboard();
  const want = rows.map((r, i) => `${i + 1} ${r.player_name} ${r.best_score}점`);
  await waitFor(page, async () => JSON.stringify(await rankingItems(page)) === JSON.stringify(want), `${what}: 화면 랭킹 = DB 랭킹`).catch(async (e) => {
    expect.deepEqual(await rankingItems(page), want, `${what}: 화면 랭킹`);
    throw e;
  });
  return want;
}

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

async function playToEnd(page, h) {
  await page.click("#start-button");
  await hitOneMole(page, h);
  await waitFor(page, () => h.visible("#result"), "종료 화면");
  return score(h);
}

const missing = REQUIRED.filter((k) => !env[k]);
if (missing.length) {
  skipAll(NAME, `미검증(차단: phase-03-task-04) — .env.local 값 없음: ${missing.join(", ")}`);
} else {
  await suite(NAME, (test) => {
    test("로그인(A): 게임이 끝나면 점수를 실제 DB에 한 번 저장하고, 새로고침 뒤 랭킹에 반영된다", async ({ page, h, expect }) => {
      await h.server("/__mode?config=real");
      await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: FETCH_HOOK });
      const a = await signInA();
      const before = await myRows(a.user.id);
      await plantSession(page, h, a);
      await open(page, h);
      await waitFor(page, () => h.visible("#logout-button"), "로그인 상태");
      expect.equal(await h.text("#user-name"), `${PLAYER}님`, "사용자 이름");

      const finalScore = await playToEnd(page, h);
      await waitFor(page, async () => (await h.text("#save-message"))?.startsWith("기록을 저장했어요"), "저장 성공 문구");
      await page.waitForTimeout(1500); // 타이머가 더 돌아도 다시 저장하지 않는지 본다
      expect.deepEqual((await scorePosts(page)).map((f) => f.status), [201], "scores 저장 요청 1번(201)");

      const after = await myRows(a.user.id);
      expect.equal(after.length, before.length + 1, "A의 e2e-db 행 1개 증가");
      expect.equal(after[after.length - 1].score, finalScore, "저장된 점수 = 화면 최종 점수");

      // 새로고침 → 랭킹이 DB와 같고, e2e-db의 최고 점수가 올라 있다
      await open(page, h);
      const shown = await expectRankingMatchesDb(page, expect, "새로고침 뒤");
      const best = Math.max(...after.map((r) => r.score));
      expect.ok(shown.some((s) => s.endsWith(` ${PLAYER} ${best}점`)), `랭킹에 ${PLAYER} ${best}점이 보여야 합니다`);
      await page.evaluate(() => document.getElementById("ranking-list").scrollIntoView({ block: "center" })); // 캡처에 랭킹이 보이게
      await h.screenshot("mole-ranking-db-A-after-reload");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });

    test("비로그인: 랭킹은 보이지만 게임이 끝나도 저장하지 않는다", async ({ page, h, expect }) => {
      await h.server("/__mode?config=real");
      await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: FETCH_HOOK });
      const totalBefore = await totalScores();
      await open(page, h);
      await waitFor(page, () => h.visible("#login-button"), "로그인 버튼");
      expect.equal(await h.visible("#logout-button"), false, "로그아웃 버튼 숨김");
      const shown = await expectRankingMatchesDb(page, expect, "비로그인");
      expect.ok(shown.length > 0, "비로그인도 랭킹 목록이 보여야 합니다");

      await playToEnd(page, h);
      await waitFor(page, async () => (await h.text("#save-message")) === LOGIN_NOTICE, "로그인 안내 문구");
      await page.waitForTimeout(1500);
      expect.equal((await scorePosts(page)).length, 0, "비로그인 scores 저장 요청 수");
      expect.equal(await totalScores(), totalBefore, "DB scores 행 수 변화 없음");
      await page.evaluate(() => document.getElementById("ranking-list").scrollIntoView({ block: "center" })); // 캡처에 랭킹이 보이게
      await h.screenshot("mole-ranking-db-anon");
      expect.deepEqual(await pageErrors(h), [], "페이지 오류");
    });
  });
}
