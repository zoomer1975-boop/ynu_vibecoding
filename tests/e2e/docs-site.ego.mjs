// FR-030·TD-005: 실습 가이드 사이트(VitePress 빌드 결과) — 콘솔 오류 0, 1366px·390px 가로 스크롤 없음,
// 코드 블록마다 복사 버튼, 사이드바 순서가 curriculum.yaml과 같음. 1~3일차 실습 페이지의 캡처 이미지 로드 실패 0.
//
// 실행 전 빌드가 필요하다(실행기는 빌드하지 않는다). 정적 서버가 저장소 루트를 서비스하므로 base를 dist 경로로 맞춰 빌드한다.
//   PowerShell: $env:DOCS_BASE = "/docs-site/.vitepress/dist/"; npx vitepress build docs-site; Remove-Item Env:DOCS_BASE
//   (Git Bash는 "/..." 환경변수를 Windows 경로로 바꾸므로 MSYS_NO_PATHCONV=1 DOCS_BASE=/docs-site/.vitepress/dist/ npx vitepress build docs-site)
//   그다음: node tests/e2e/run-e2e.mjs local docs-site
/* global document, getComputedStyle */
const { suite } = await import(new URL("./ego-lib.mjs", import.meta.url));
const { loadDays, buildSidebar } = await import(new URL("../../docs-site/.vitepress/curriculum.mjs", import.meta.url));

const DIST = "/docs-site/.vitepress/dist";
const PAGES = [
  { name: "홈", path: `${DIST}/` },
  { name: "1일차 로또", path: `${DIST}/day1/lotto.html` },
  { name: "3일차 보안(자물쇠 점검 블록)", path: `${DIST}/day3/supabase-security.html`, minCodeBlocks: 1 },
];
const WIDTHS = [1366, 390];
// phase-05-task-04: 1~3일차 실습 페이지 — 기대 결과 캡처가 모두 로드되고, "막혔나요?" 상자 2개 이상
const PRACTICE_PAGES = [
  { name: "1일차 로또", path: `${DIST}/day1/lotto.html`, minImages: 4 },
  { name: "2일차 두더지 잡기", path: `${DIST}/day2/mole.html`, minImages: 5 },
  { name: "3일차 Google OAuth", path: `${DIST}/day3/google-oauth.html`, minImages: 4 },
  { name: "3일차 To-Do DB(자물쇠 점검 블록)", path: `${DIST}/day3/todo-db.html`, minImages: 3, lock: true },
];
// phase-05-task-05: 4~5일차 대표 페이지 — AI 디자인 전/후 캡처, 스킬 예시 2종 코드 포함, 종합 제작 구현(자물쇠 점검 블록)
const DAY45_PAGES = [
  { name: "4일차 AI 디자인", path: `${DIST}/day4/ai-design.html`, minImages: 6, minCodeBlocks: 5 },
  { name: "4일차 나만의 스킬", path: `${DIST}/skills/`, minImages: 0, minCodeBlocks: 4 },
  { name: "5일차 구현(자물쇠 점검 블록)", path: `${DIST}/capstone/build.html`, minImages: 0, minCodeBlocks: 3, lock: true },
];
// 본문 이미지가 다 로드될 때까지 기다린 뒤 깨진 이미지(naturalWidth 0) 목록을 돌려준다
const docImages = (page) =>
  page.evaluate(async () => {
    const imgs = [...document.querySelectorAll(".vp-doc img")];
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.addEventListener("load", r); i.addEventListener("error", r); }))));
    return { total: imgs.length, broken: imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.getAttribute("src")) };
  });
// 외부 서체 CDN 오류는 네트워크 사정이라 무시
const pageErrors = async (h) => (await h.errors()).filter((e) => !/cdn\.jsdelivr/.test(e));
// 본문 코드 블록 수와, 그중 복사 버튼(button.copy)이 있는 수
const codeBlocks = (page) =>
  page.evaluate(() => {
    const blocks = [...document.querySelectorAll('.vp-doc div[class*="language-"]')];
    return { total: blocks.length, withCopy: blocks.filter((b) => b.querySelector(":scope > button.copy")).length };
  });

await suite("docs-site", (test) => {
  test("빌드 결과가 있다(DOCS_BASE 로컬 빌드)", async ({ h, expect }) => {
    await h.goto(`${DIST}/`);
    expect.ok(await h.visible(".VPNavBar"), `상단 바가 보여야 합니다. 스펙 상단 주석대로 DOCS_BASE=${DIST}/ 로 빌드했는지 확인하세요`);
  });

  for (const p of PAGES) {
    for (const width of WIDTHS) {
      test(`${p.name} ${width}px: 콘솔 오류 0, 가로 스크롤 없음, 코드 블록마다 복사 버튼`, async ({ page, h, expect }) => {
        await h.setViewport(width);
        await h.goto(p.path);
        expect.ok(await h.visible(".vp-doc h1"), "본문 제목이 보여야 합니다");
        expect.equal(await h.hasHorizontalScroll(), false, `${width}px 가로 스크롤`);
        const { total, withCopy } = await codeBlocks(page);
        expect.ok(total >= (p.minCodeBlocks || 0), `코드 블록이 ${p.minCodeBlocks}개 이상이어야 합니다(실제 ${total})`);
        expect.equal(withCopy, total, "복사 버튼이 있는 코드 블록 수");
        await h.screenshot(`docs-${p.path.split("/").pop().replace(/\.html$/, "") || "home"}-${width}`);
        expect.deepEqual(await pageErrors(h), [], "페이지 오류");
      });
    }
  }

  for (const p of PRACTICE_PAGES) {
    for (const width of WIDTHS) {
      test(`${p.name} ${width}px: 캡처 이미지 로드 실패 0, 콘솔 오류 0, 가로 스크롤 없음, 막혔나요 상자 2개 이상`, async ({ page, h, expect }) => {
        await h.setViewport(width);
        await h.goto(p.path);
        expect.ok(await h.visible(".vp-doc h1"), "본문 제목이 보여야 합니다");
        const { total, broken } = await docImages(page);
        expect.ok(total >= p.minImages, `캡처 이미지가 ${p.minImages}개 이상이어야 합니다(실제 ${total})`);
        expect.deepEqual(broken, [], "로드되지 않은 이미지");
        expect.equal(await h.hasHorizontalScroll(), false, `${width}px 가로 스크롤`);
        const stuck = await page.evaluate(() => [...document.querySelectorAll(".vp-doc .custom-block.tip .custom-block-title")].filter((t) => t.textContent.trim().startsWith("막혔나요?")).length);
        expect.ok(stuck >= 2, `막혔나요 상자 2개 이상(실제 ${stuck})`);
        const { total: blocks, withCopy } = await codeBlocks(page);
        expect.equal(withCopy, blocks, "복사 버튼이 있는 코드 블록 수");
        if (p.lock) expect.ok(await h.visible(".vp-doc .custom-block.lock"), "자물쇠 점검 블록이 보여야 합니다");
        await h.screenshot(`docs-${p.path.split("/").pop().replace(/\.html$/, "")}-images-${width}`);
        expect.deepEqual(await pageErrors(h), [], "페이지 오류");
      });
    }
  }

  for (const p of DAY45_PAGES) {
    for (const width of WIDTHS) {
      test(`${p.name} ${width}px: 이미지 로드 실패 0, 콘솔 오류 0, 가로 스크롤 없음, 코드 블록마다 복사 버튼`, async ({ page, h, expect }) => {
        await h.setViewport(width);
        await h.goto(p.path);
        expect.ok(await h.visible(".vp-doc h1"), "본문 제목이 보여야 합니다");
        const { total, broken } = await docImages(page);
        expect.ok(total >= p.minImages, `이미지가 ${p.minImages}개 이상이어야 합니다(실제 ${total})`);
        expect.deepEqual(broken, [], "로드되지 않은 이미지");
        expect.equal(await h.hasHorizontalScroll(), false, `${width}px 가로 스크롤`);
        const { total: blocks, withCopy } = await codeBlocks(page);
        expect.ok(blocks >= p.minCodeBlocks, `코드 블록이 ${p.minCodeBlocks}개 이상이어야 합니다(실제 ${blocks})`);
        expect.equal(withCopy, blocks, "복사 버튼이 있는 코드 블록 수");
        if (p.lock) expect.ok(await h.visible(".vp-doc .custom-block.lock"), "자물쇠 점검 블록이 보여야 합니다");
        await h.screenshot(`docs-${p.path.split("/").slice(-2).join("-").replace(/\.html$/, "")}-${width}`);
        expect.deepEqual(await pageErrors(h), [], "페이지 오류");
      });
    }
  }

  for (const width of [1366, 1280, 1024, 768, 390]) {
    test(`${width}px: 상단 바 요소(로고, 사이트 이름, 검색, 일차 탭)가 서로 겹치지 않는다`, async ({ page, h, expect }) => {
      await h.setViewport(width);
      await h.goto(`${DIST}/day3/supabase-security.html`);
      const boxes = await page.evaluate(() => {
        const parts = [
          ["로고", ".VPNavBarTitle .logo"],
          ["사이트 이름", ".VPNavBarTitle .title > span"],
          ["검색", ".VPNavBar .DocSearch-Button"],
          ...[...document.querySelectorAll(".VPNavBar .VPNavBarMenuLink")].map((el, i) => [`탭 ${i + 1}(${el.textContent.trim()})`, el]),
        ];
        return parts
          .map(([name, sel]) => [name, typeof sel === "string" ? document.querySelector(sel) : sel])
          .filter(([, el]) => el && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden")
          .map(([name, el]) => {
            const r = el.getBoundingClientRect();
            return { name, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
          })
          .filter((b) => b.right - b.left > 0 && b.bottom - b.top > 0);
      });
      expect.ok(boxes.some((b) => b.name === "로고"), "로고가 보여야 합니다");
      const overlaps = [];
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps.push(`${a.name} ↔ ${b.name}`);
        }
      await h.screenshot(`docs-navbar-${width}`);
      expect.deepEqual(overlaps, [], `겹침(보이는 요소: ${boxes.map((b) => b.name).join(", ")})`);
    });
  }

  test("사이드바 일차·차시 순서가 curriculum.yaml과 같다", async ({ page, h, expect }) => {
    await h.setViewport(1366);
    await h.goto(`${DIST}/day1/lotto.html`);
    const shown = await page.evaluate(() =>
      [...document.querySelectorAll(".VPSidebar .VPSidebarItem.level-0")].map((g) => ({
        text: g.querySelector(":scope > .item .text")?.textContent.trim(),
        items: [...g.querySelectorAll(".VPSidebarItem.level-1 .text")].map((t) => t.textContent.trim()),
      })),
    );
    const expected = buildSidebar(loadDays()).map((g) => ({ text: g.text, items: g.items.map((i) => i.text) }));
    // curriculum.yaml 일차 그룹이 순서대로 먼저 오고, 그 뒤에는 curriculum에 없는 "참고" 그룹만 올 수 있다(05-02에서 opencode 추가)
    expect.deepEqual(shown.slice(0, expected.length), expected, "사이드바(일차 그룹)");
    expect.deepEqual(shown.slice(expected.length).map((g) => g.text), shown.length > expected.length ? ["참고"] : [], "사이드바(참고 그룹)");
  });
});
