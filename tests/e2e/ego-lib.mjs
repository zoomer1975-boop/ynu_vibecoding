// ego lite(ego-browser) 위에서 도는 e2e 도우미. 이 모듈은 `ego-browser nodejs` 안에서만 실행된다.
// taskSpace 등 ego 전역 API를 쓰고, 결과를 "E2E_RESULT <json>" 한 줄로 출력한다. run-e2e.mjs가 이를 모은다.
/* global taskSpace, window, document, getComputedStyle */
const CTX = globalThis.__E2E; // { baseURL, spec, evidenceDir, env }
if (!CTX) throw new Error("run-e2e.mjs를 통해 실행해야 합니다");

// 페이지 오류 수집 스크립트: 모든 문서 로드 전에 심는다(콘솔 오류·스크립트 오류·리소스 로드 실패)
const ERROR_HOOK = `
  window.__e2eErrors = [];
  window.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t !== window && (t.src || t.href)) window.__e2eErrors.push('resource: ' + (t.src || t.href));
    else window.__e2eErrors.push('error: ' + (e.message || e));
  }, true);
  window.addEventListener('unhandledrejection', (e) => window.__e2eErrors.push('rejection: ' + (e.reason && e.reason.message || e.reason)));
  const _err = console.error.bind(console);
  console.error = (...a) => { window.__e2eErrors.push('console: ' + a.map(String).join(' ')); _err(...a); };
`;

class AssertionError extends Error {}
export const expect = {
  equal(actual, expected, msg) { if (actual !== expected) throw new AssertionError(`${msg || "값 비교"}: 기대 ${JSON.stringify(expected)}, 실제 ${JSON.stringify(actual)}`); },
  deepEqual(actual, expected, msg) { const a = JSON.stringify(actual), b = JSON.stringify(expected); if (a !== b) throw new AssertionError(`${msg || "값 비교"}: 기대 ${b}, 실제 ${a}`); },
  ok(value, msg) { if (!value) throw new AssertionError(msg || "참이어야 합니다"); },
};

export function createHelpers(page) {
  const url = (p) => new URL(p, CTX.baseURL).toString();
  let logErrors = [];
  return {
    url,
    // 서버 제어(/__mode, /__requests, /__reset)
    async server(path) {
      const r = await fetch(url(path));
      return r.json();
    },
    async goto(p) {
      await page.events(); // 이전 페이지의 브라우저 로그는 버린다
      logErrors = [];
      await page.goto(url(p));
      await page.waitForLoadState();
      await page.waitForTimeout(300); // favicon 같은 자동 요청의 결과 로그를 기다린다
    },
    // 페이지 안 수집기(스크립트 오류·console.error·리소스 실패) + 브라우저 로그(CDP Log: 네트워크 404, favicon 등)
    // 브라우저 로그는 마지막 goto 이후 것만 모은다.
    async errors() {
      const inPage = await page.evaluate(() => window.__e2eErrors || ["error-hook-missing"]);
      const events = await page.events();
      for (const e of events) {
        // 사용자 브라우저 확장 프로그램(chrome-extension://)이 남기는 로그는 페이지 오류가 아니므로 제외
        if (e.method === "Log.entryAdded" && e.params?.entry?.level === "error" && !String(e.params.entry.url || "").startsWith("chrome-extension://")) {
          logErrors.push(`log(${e.params.entry.source}): ${e.params.entry.text}${e.params.entry.url ? " " + e.params.entry.url : ""}`);
        }
      }
      return [...inPage, ...logErrors];
    },
    async setViewport(width, height = 900) {
      await page.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    },
    async hasHorizontalScroll() {
      return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    },
    async text(selector) {
      return page.evaluate((s) => document.querySelector(s)?.textContent?.trim() ?? null, selector);
    },
    async visible(selector) {
      return page.evaluate((s) => {
        const el = document.querySelector(s);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
      }, selector);
    },
    async screenshot(name) {
      return page.screenshot({ path: `${CTX.evidenceDir}/${name}.png` });
    },
  };
}

// 스펙 실행: 스펙 파일 하나 = 태스크 공간 하나. 테스트 사이에는 테스트 출처(127.0.0.1:포트)의 저장소만 지운다.
export async function suite(name, define) {
  const tests = [];
  define((title, fn) => tests.push({ title, fn }));
  const results = [];
  const task = await taskSpace(`e2e ${CTX.spec} ${Date.now()}`);
  const page = task.page("p1");
  try {
    // 브라우저 로그(Log.entryAdded)를 받으려면 ego의 자동화 숨김을 끈다(로컬 테스트 서버만 대상이므로 감지돼도 무방)
    await page.cdp("egoAutomated.disable");
    await page.cdp("Log.enable");
    await page.cdp("Page.enable");
    await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: ERROR_HOOK });
    const origin = new URL(CTX.baseURL).origin;
    for (const t of tests) {
      const h = createHelpers(page);
      const started = Date.now();
      try {
        await h.server("/__reset");
        await page.goto(`${origin}/__health`);
        await page.cdp("Storage.clearDataForOrigin", { origin, storageTypes: "local_storage,session_storage,cookies,indexeddb" });
        await page.cdp("Emulation.clearDeviceMetricsOverride");
        await t.fn({ page, task, h, expect, env: CTX.env || {} });
        results.push({ suite: name, title: t.title, status: "pass", ms: Date.now() - started });
      } catch (e) {
        let shot = null;
        try { shot = await h.screenshot(`FAIL-${t.title.replace(/[^\w가-힣-]+/g, "_").slice(0, 60)}`); } catch { /* 스크린샷 실패는 무시 */ }
        results.push({ suite: name, title: t.title, status: "fail", ms: Date.now() - started, error: String(e && e.message || e), screenshot: shot });
      }
    }
  } finally {
    await task.finish({ keep: [] });
  }
  console.log("E2E_RESULT " + JSON.stringify(results));
}

// DB 연동 스펙에서 .env.local 값이 없을 때: 실행하지 않고 skip으로 보고(통과 아님)
export function skipAll(name, reason) {
  console.log("E2E_RESULT " + JSON.stringify([{ suite: name, title: "(전체)", status: "skip", reason }]));
}
