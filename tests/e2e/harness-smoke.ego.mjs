// 하네스 준비 확인용(제품 기능 검증 아님): ego lite e2e 수단이 실제로 동작하는지 본다.
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));

await suite("harness-smoke", (test) => {
  test("정적 서버가 저장소 파일을 http로 서비스하고 ego lite가 화면을 그린다", async ({ h, expect }) => {
    await h.goto("/docs/design/preview/preview.html?t=a");
    expect.ok((await h.text("h1.sheet")).includes("시안 A"), "제목에 '시안 A'가 보여야 합니다");
    expect.ok(await h.visible("img[alt='천마 교표']"), "천마 교표 이미지가 보여야 합니다");
    const errs = (await h.errors()).filter((e) => !/fonts\.googleapis|cdn\.jsdelivr/.test(e));
    expect.deepEqual(errs, [], "페이지 오류");
  });

  test("오류 수집기가 스크립트 오류와 없는 파일을 잡는다", async ({ h, expect }) => {
    await h.goto("/tests/fixtures/broken-page.html");
    const errs = await h.errors();
    expect.ok(errs.some((e) => e.startsWith("error:")), "스크립트 오류가 잡혀야 합니다");
    expect.ok(errs.some((e) => e.startsWith("resource:")), "없는 파일 로드 실패가 잡혀야 합니다");
  });

  test("브라우저 로그 오류(네트워크 404 등)도 잡는다", async ({ h, expect }) => {
    // favicon 404는 브라우저가 출처별로 한 번만 요청해 재현이 흔들리므로 lint(<link rel="icon"> 필수)로 막고,
    // 여기서는 페이지 스크립트의 fetch 404로 브라우저 로그 수집을 확인한다.
    await h.goto("/tests/fixtures/fetch-404.html");
    await new Promise((r) => setTimeout(r, 300));
    const errs = await h.errors();
    expect.ok(errs.some((e) => e.startsWith("log(network)") && e.includes("no-such-file.json")), "fetch 404가 브라우저 로그 오류로 잡혀야 합니다");
  });

  test("390px 폭에서 가로 넘침을 감지한다", async ({ h, expect }) => {
    await h.setViewport(390);
    await h.goto("/tests/fixtures/wide-page.html");
    expect.equal(await h.hasHorizontalScroll(), true, "넓은 페이지는 넘쳐야 합니다");
    await h.goto("/tests/fixtures/broken-page.html");
    expect.equal(await h.hasHorizontalScroll(), false, "좁은 페이지는 넘치지 않아야 합니다");
  });

  test("가짜 Supabase 모드: config.js 교체와 요청 기록·실패 응답", async ({ h, expect }) => {
    await h.server("/__mode?config=mock&supabase=fail");
    await h.goto("/tests/fixtures/config-probe.html");
    expect.ok((await h.text("#url")).endsWith("/__mock-supabase"), "config.js가 가짜 주소로 바뀌어야 합니다");
    expect.equal(await h.text("#status"), "500", "실패 모드면 500이어야 합니다");
    const reqs = await h.server("/__requests");
    expect.equal(reqs.length, 1, "요청 1건이 기록되어야 합니다");
  });

  test("정적 서버는 .env.local을 내주지 않는다", async ({ h, expect }) => {
    const r = await fetch(h.url("/.env.local"));
    expect.equal(r.status, 403, ".env.local 응답 코드");
  });
});
