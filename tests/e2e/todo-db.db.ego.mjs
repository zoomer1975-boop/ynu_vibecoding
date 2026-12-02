// FR-017·phase-03-task-04 수용 기준 2: To-Do DB 완성본(04 final)이 실제 강사 Supabase에서
// 새로고침·로그아웃 후 재로그인해도 데이터를 유지하고, 다른 사용자(B)에게는 보이지 않는지 확인한다(RLS).
// 로그인: Google 대신 테스트 사용자(이메일·비밀번호)로 실제 Supabase Auth 세션을 받아
//         supabase-js v2가 읽는 localStorage(sb-<프로젝트 ref>-auth-token)에 심는다.
// config.js: 저장소 파일은 그대로 두고 정적 서버의 /__mode?config=real 이 실제 주소·공개 키로 바꿔 준다.
// 값(주소·키·이메일·비밀번호)은 출력하지 않는다. 화면 이름도 이메일이 드러나지 않게 e2e-A·e2e-B로 바꿔 심는다.
// 정리: 이 스펙이 만든 할 일(content가 "e2e-db-"로 시작)은 테스트 끝에 A·B 각자 토큰으로 지운다.
/* global document, window */
const { suite, skipAll } = await import(new URL("./ego-lib.mjs", import.meta.url));

const NAME = "todo-db.db";
const PAGE = "/examples/04-todo-db/final/index.html";
const FONT_CDN = /fonts\.googleapis|cdn\.jsdelivr/; // 폰트 CDN 오류는 네트워크 사정이라 무시
const MARK = "e2e-db-";
const env = globalThis.__E2E.env || {};
const REQUIRED = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "TEST_USER_A_EMAIL", "TEST_USER_A_PASSWORD", "TEST_USER_B_EMAIL", "TEST_USER_B_PASSWORD"];
const USERS = { A: { email: env.TEST_USER_A_EMAIL, password: env.TEST_USER_A_PASSWORD, name: "e2e-A" }, B: { email: env.TEST_USER_B_EMAIL, password: env.TEST_USER_B_PASSWORD, name: "e2e-B" } };

// 페이지가 보낸 fetch(supabase-js 포함)를 응답 상태까지 기록한다. 문서마다 한 번만 감싼다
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

// 실제 Supabase Auth: 이메일·비밀번호 로그인으로 세션을 받는다(실패 시 상태 코드만 보고)
async function signIn(who) {
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, "content-type": "application/json" },
    body: JSON.stringify({ email: USERS[who].email, password: USERS[who].password }),
  });
  if (r.status !== 200) throw new Error(`테스트 사용자 ${who} 로그인 실패(HTTP ${r.status})`);
  return r.json();
}

// 실제 PostgREST 호출(본인 토큰). 화면과 별개로 DB 상태를 교차 확인·정리한다
async function rest(session, path, init = {}) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, authorization: `Bearer ${session.access_token}`, "content-type": "application/json", prefer: "return=representation", ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error(`REST ${init.method || "GET"} ${path.split("?")[0]} 실패(HTTP ${r.status})`);
  return r.status === 204 ? [] : r.json();
}
const myTodos = (session, content) => rest(session, `todos?select=id,content,done&content=eq.${encodeURIComponent(content)}`);
const cleanup = async (who) => rest(await signIn(who), `todos?content=like.${encodeURIComponent(MARK + "*")}`, { method: "DELETE" });

// supabase-js v2 저장 키: sb-<주소 첫 마디(프로젝트 ref)>-auth-token
const storageKey = () => `sb-${new URL(env.SUPABASE_URL).hostname.split(".")[0]}-auth-token`;

// 같은 출처(/__health)에서 실제 세션을 심는다. 화면 이름만 e2e-용 이름으로(이메일 앞부분이 화면·캡처에 나오지 않게)
async function plantSession(page, h, session, name) {
  await h.goto("/__health");
  const stored = { ...session, user: { ...session.user, user_metadata: { ...session.user.user_metadata, full_name: name } } };
  await page.evaluate((a) => localStorage.setItem(a.key, a.value), { key: storageKey(), value: JSON.stringify(stored) });
}

async function prepare(page, h) {
  await h.server("/__mode?config=real");
  await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: FETCH_HOOK });
}

// 화면을 열고 로그인 화면 + 할 일 불러오기(GET todos) 응답까지 기다린다
async function openLoggedIn(page, h, name) {
  await h.goto(PAGE);
  await waitFor(page, () => h.visible("#todo-section"), "목록 영역");
  await waitFor(page, () => page.evaluate(() => (window.__e2eFetches || []).some((f) => f.method === "GET" && f.path.endsWith("/rest/v1/todos") && f.status !== null)), "할 일 불러오기 응답");
  const loadStatus = await page.evaluate(() => window.__e2eFetches.find((f) => f.method === "GET" && f.path.endsWith("/rest/v1/todos")).status);
  if (loadStatus !== 200) throw new Error(`할 일 불러오기 HTTP ${loadStatus}`);
  if ((await h.text("#user-name")) !== `${name}님`) throw new Error("사용자 이름 표시가 다릅니다");
}

const texts = (page) => page.evaluate(() => [...document.querySelectorAll("#todo-list .todo-text")].map((e) => e.textContent));
const indexOf = async (page, text) => (await texts(page)).indexOf(text);
const isDone = (page, i) => page.evaluate((n) => document.querySelectorAll("#todo-list li")[n].classList.contains("done"), i);
const pageErrors = async (h) => (await h.errors()).filter((e) => !FONT_CDN.test(e));

const missing = REQUIRED.filter((k) => !env[k]);
if (missing.length) {
  skipAll(NAME, `미검증(차단: phase-03-task-04) — .env.local 값 없음: ${missing.join(", ")}`);
} else {
  await suite(NAME, (test) => {
    test("A: 추가한 할 일이 새로고침·완료 체크·로그아웃 후 재로그인 뒤에도 실제 DB에 남는다", async ({ page, h, expect }) => {
      const marker = `${MARK}${Date.now()}`;
      try {
        await prepare(page, h);
        let a = await signIn("A");
        await plantSession(page, h, a, USERS.A.name);
        await openLoggedIn(page, h, USERS.A.name);
        expect.equal(await indexOf(page, marker), -1, "추가 전에는 없음");

        // 추가 → 화면과 DB에 생긴다
        await page.fill("#todo-input", marker);
        await page.click("#add-button");
        await waitFor(page, async () => (await indexOf(page, marker)) >= 0, "추가한 할 일 표시");
        expect.deepEqual((await myTodos(a, marker)).map((t) => t.done), [false], "DB에 1행(미완료)");

        // 새로고침 → 그대로 보인다
        await openLoggedIn(page, h, USERS.A.name);
        expect.ok((await indexOf(page, marker)) >= 0, "새로고침 뒤에도 보여야 합니다");
        expect.equal(await isDone(page, await indexOf(page, marker)), false, "새로고침 뒤 미완료");

        // 완료 체크 → 새로고침 뒤에도 완료
        await page.click(`#todo-list li:nth-child(${(await indexOf(page, marker)) + 1}) .todo-toggle`);
        await waitFor(page, async () => isDone(page, await indexOf(page, marker)), "완료 표시");
        await waitFor(page, async () => (await myTodos(a, marker))[0]?.done === true, "DB 완료 반영");
        await openLoggedIn(page, h, USERS.A.name);
        expect.equal(await isDone(page, await indexOf(page, marker)), true, "새로고침 뒤에도 완료 유지");

        // 로그아웃 → 목록이 사라지고 세션이 지워진다
        await page.click("#logout-button");
        await waitFor(page, () => h.visible("#login-button"), "로그아웃 후 로그인 버튼");
        expect.equal(await h.visible("#todo-section"), false, "로그아웃 후 목록 숨김");
        expect.equal(await page.evaluate((k) => localStorage.getItem(k), storageKey()), null, "세션 삭제");

        // 다시 로그인(새 세션) → 완료 상태 그대로 보인다
        a = await signIn("A");
        await plantSession(page, h, a, USERS.A.name);
        await openLoggedIn(page, h, USERS.A.name);
        const i = await indexOf(page, marker);
        expect.ok(i >= 0, "재로그인 뒤에도 보여야 합니다");
        expect.equal(await isDone(page, i), true, "재로그인 뒤에도 완료 유지");
        await h.screenshot("todo-db-db-A-relogin");
        expect.deepEqual(await pageErrors(h), [], "페이지 오류");
      } finally {
        await cleanup("A");
      }
    });

    test("B: 다른 사용자(A)의 할 일은 보이지 않고, B의 할 일도 A에게 보이지 않는다(RLS)", async ({ page, h, expect }) => {
      const markerA = `${MARK}A-${Date.now()}`;
      const markerB = `${MARK}B-${Date.now()}`;
      try {
        const a = await signIn("A");
        expect.equal((await rest(a, "todos", { method: "POST", body: JSON.stringify({ content: markerA }) })).length, 1, "A의 할 일 준비");

        await prepare(page, h);
        const b = await signIn("B");
        await plantSession(page, h, b, USERS.B.name);
        await openLoggedIn(page, h, USERS.B.name);
        expect.equal(await indexOf(page, markerA), -1, "B 화면에 A의 할 일이 없어야 합니다");

        // B가 직접 추가 → 새로고침 뒤 B의 것만 보인다(불러오기가 실제로 끝났음을 B의 할 일로 확인)
        await page.fill("#todo-input", markerB);
        await page.press("#todo-input", "Enter");
        await waitFor(page, async () => (await indexOf(page, markerB)) >= 0, "B 할 일 표시");
        await openLoggedIn(page, h, USERS.B.name);
        expect.ok((await indexOf(page, markerB)) >= 0, "새로고침 뒤 B의 할 일");
        expect.equal(await indexOf(page, markerA), -1, "새로고침 뒤에도 A의 할 일은 없음");
        await h.screenshot("todo-db-db-B-isolated");

        // DB에서도 교차 확인: 서로의 행이 조회되지 않고, B는 A의 행을 지울 수 없다
        expect.equal((await myTodos(b, markerA)).length, 0, "B 토큰으로 A 행 조회 0건");
        expect.equal((await myTodos(a, markerB)).length, 0, "A 토큰으로 B 행 조회 0건");
        expect.equal((await rest(b, `todos?content=eq.${encodeURIComponent(markerA)}`, { method: "DELETE" })).length, 0, "B가 A 행 삭제 시도 0건");
        expect.equal((await myTodos(a, markerA)).length, 1, "A 행은 그대로");
        expect.deepEqual(await pageErrors(h), [], "페이지 오류");
      } finally {
        await cleanup("A");
        await cleanup("B");
      }
    });
  });
}
