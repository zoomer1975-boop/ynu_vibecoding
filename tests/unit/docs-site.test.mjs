// FR-030 가이드 사이트: 사이드바·일차 탭이 curriculum.yaml 순서를 따르고, 모든 가이드 경로에 페이지가 있는지 검사
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { loadDays, guidePaths, pageFile, formatHours, buildSidebar, buildNav } from "../../docs-site/.vitepress/curriculum.mjs";
import { generate, STUB_MARK, SITE_DIR } from "../../docs-site/scripts/gen-stubs.mjs";

const days = loadDays();
const sessions = days.flatMap((d) => d.sessions).filter((s) => s.links?.guide);

test("사이드바: 일차 그룹과 차시 순서가 curriculum.yaml과 같다", () => {
  const sidebar = buildSidebar(days);
  assert.deepEqual(sidebar.map((g) => g.text), days.map((d) => `${d.day}일차 · ${d.title}`));
  assert.deepEqual(sidebar.flatMap((g) => g.items.map((i) => i.text)), sessions.map((s) => s.title));
  assert.deepEqual(sidebar.flatMap((g) => g.items.map((i) => i.link)), sessions.map((s) => s.links.guide));
});

test("일차 탭: 5개, 각 날의 첫 차시로 이동하고 그 날 차시 경로에서만 활성", () => {
  const nav = buildNav(days);
  assert.deepEqual(nav.map((n) => n.text), ["1일차", "2일차", "3일차", "4일차", "5일차"]);
  days.forEach((d, i) => {
    const re = new RegExp(nav[i].activeMatch);
    assert.equal(nav[i].link, d.sessions[0].links.guide);
    for (const s of d.sessions) assert.ok(re.test(s.links.guide), `${nav[i].text}가 ${s.links.guide}에서 활성이어야 합니다`);
    for (const other of days.filter((x) => x !== d).flatMap((x) => x.sessions))
      assert.ok(!re.test(other.links.guide), `${nav[i].text}가 ${other.links.guide}에서 활성이면 안 됩니다`);
  });
});

test("가이드 경로 → 파일 이름 규칙", () => {
  assert.equal(pageFile("/"), "index.md");
  assert.equal(pageFile("/setup/"), "setup/index.md");
  assert.equal(pageFile("/day1/lotto"), "day1/lotto.md");
  assert.equal(formatHours(0.25), "15분");
  assert.equal(formatHours(1.5), "1시간 30분");
  assert.equal(formatHours(2), "2시간");
});

test("links.guide 모든 경로에 대응하는 md 파일이 있다", () => {
  const paths = guidePaths(days);
  assert.equal(new Set(paths).size, paths.length, "가이드 경로 중복");
  const missing = paths.filter((p) => !existsSync(join(SITE_DIR, pageFile(p))));
  assert.deepEqual(missing, [], "페이지 파일이 없는 경로");
});

test("자리 페이지의 제목·목표·시간이 curriculum.yaml과 같다", () => {
  for (const d of days)
    for (const s of d.sessions.filter((x) => x.links?.guide)) {
      const md = readFileSync(join(SITE_DIR, pageFile(s.links.guide)), "utf8");
      if (!md.includes(STUB_MARK)) continue; // 내용을 채운 페이지는 이 검사 대상이 아니다
      const heading = s.links.guide === "/" ? `## ${s.title}` : `# ${s.title}`;
      assert.ok(md.includes(`\n${heading}\n`), `${s.id} 제목`);
      for (const g of s.goals) assert.ok(md.includes(`- ${g}\n`), `${s.id} 목표: ${g}`);
      assert.ok(md.includes(`배정 시간 ${formatHours(s.hours)}`), `${s.id} 시간`);
    }
  const home = readFileSync(join(SITE_DIR, "index.md"), "utf8");
  for (const d of days) assert.ok(home.includes(`### ${d.day}일차 · ${d.title}`), `홈 시간표에 ${d.day}일차`);
});

test("gen-stubs: 표시 주석이 없는(내용을 채운) 페이지는 덮어쓰지 않는다", () => {
  const dir = mkdtempSync(join(tmpdir(), "docs-site-"));
  try {
    const filled = join(dir, pageFile("/day1/lotto"));
    mkdirSync(dirname(filled), { recursive: true });
    writeFileSync(filled, "# 로또 추첨기 만들기\n\n직접 쓴 내용\n");
    const stale = join(dir, pageFile("/day1/todo"));
    writeFileSync(stale, `${STUB_MARK}\n옛 자리 페이지\n`);

    const { written, kept } = generate(days, dir);
    assert.deepEqual(kept, ["day1/lotto.md"]);
    assert.equal(written.length, sessions.length - 1);
    assert.equal(readFileSync(filled, "utf8"), "# 로또 추첨기 만들기\n\n직접 쓴 내용\n");
    assert.ok(readFileSync(stale, "utf8").includes("# To-Do\n"), "자리 페이지는 다시 만든다");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
