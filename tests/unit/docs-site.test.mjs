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

// phase-05-task-04: 1~3일차 실습 페이지(FR-002 막혔을 때 2개 이상, FR-014 자물쇠 점검, 예제 코드 포함)
const PRACTICE_PAGES = ["day1/lotto.md", "day1/todo.md", "day2/mole.md", "day2/git-github.md", "day2/deploy.md", "day3/google-oauth.md", "day3/mole-ranking.md", "day3/todo-db.md"];
const LOCK_PAGES = ["day3/todo-db.md", "day3/mole-ranking.md"]; // 04-todo-db, 05-mole-ranking
const LOCK_INCLUDE = "<!--@include: ../_partials/lock-check.md-->";
const day123 = days.filter((d) => d.day <= 3).flatMap((d) => d.sessions.filter((s) => s.links?.guide).map((s) => ({ s, d, file: pageFile(s.links.guide) })));
const read = (file) => readFileSync(join(SITE_DIR, file), "utf8");

// "::: tip 막혔나요?" 상자들. 상자 안 코드 블록의 ``` 줄은 컨테이너 끝(:::)과 헷갈리지 않는다
function stuckBoxes(md) {
  const boxes = [];
  let cur = null;
  for (const line of md.split("\n")) {
    if (cur === null && /^::: tip 막혔나요\?/.test(line)) cur = [];
    else if (cur !== null && /^:::\s*$/.test(line)) { boxes.push(cur); cur = null; }
    else if (cur !== null) cur.push(line);
  }
  return boxes;
}

test("1~3일차 페이지에 자리 표시(stub)가 남지 않았고, 제목·목표·시간 줄은 curriculum.yaml과 같다", () => {
  assert.ok(day123.length >= 14, `1~3일차 가이드 페이지 수: ${day123.length}`);
  for (const { s, d, file } of day123) {
    if (s.links.guide === "/" || s.links.guide.startsWith("/setup") || s.links.guide.startsWith("/prompting")) continue;
    const md = read(file);
    assert.ok(!md.includes(STUB_MARK), `${file}에 ${STUB_MARK}가 남아 있습니다`);
    assert.ok(!md.includes("내용은 다음 태스크에서 채움"), `${file}에 준비 중 문구가 남아 있습니다`);
    assert.ok(md.includes(`\n# ${s.title}\n`), `${file} 제목`);
    assert.ok(md.includes(`**${d.day}일차 · ${d.title}** · 배정 시간 ${formatHours(s.hours)}`), `${file} 일차·시간 줄`);
    for (const g of s.goals) assert.ok(md.includes(`- ${g}\n`), `${file} 목표: ${g}`);
  }
});

test("1~3일차 실습 페이지마다 '막혔나요?' 상자가 2개 이상(또는 상자 하나에 항목 2개 이상)", () => {
  for (const file of PRACTICE_PAGES) {
    const boxes = stuckBoxes(read(file));
    const items = boxes.length === 1 ? boxes[0].filter((l) => /^(\s*[-*]|\s*\d+\.)\s/.test(l)).length : 0;
    assert.ok(boxes.length >= 2 || items >= 2, `${file}: 막혔나요 상자 ${boxes.length}개`);
    for (const b of boxes) assert.ok(b.some((l) => l.trim()), `${file}: 빈 막혔나요 상자`);
  }
});

test("1~3일차 실습 페이지는 STEP 프롬프트(코드 블록)·기대 결과·체크포인트를 갖는다", () => {
  for (const file of PRACTICE_PAGES) {
    const md = read(file);
    assert.ok(/```text\n/.test(md), `${file}: 프롬프트 코드 블록`);
    assert.ok(md.includes("기대 결과"), `${file}: 기대 결과`);
    assert.ok(md.includes("## 체크포인트 폴더"), `${file}: 체크포인트 폴더`);
  }
});

test("04·05 실습 페이지(To-Do DB, 게임 랭킹) 끝에 자물쇠 점검 블록이 있다", () => {
  for (const file of LOCK_PAGES) {
    const lines = read(file).trimEnd().split("\n");
    assert.equal(lines.at(-1), LOCK_INCLUDE, `${file}의 마지막 줄`);
  }
  assert.ok(existsSync(join(SITE_DIR, "_partials/lock-check.md")), "자물쇠 점검 블록 파일");
});

test("코드 포함(<<<) 경로가 실제 파일을 가리키고, 1~3일차 실습 코드는 examples/ 포함 방식을 쓴다", () => {
  const all = day123.map((x) => x.file);
  let count = 0;
  for (const file of all) {
    for (const m of read(file).matchAll(/^<<<\s+(\S+)/gm)) {
      const raw = m[1].replace(/\{[^}]*\}$/, "").replace(/#[\w-]+$/, "");
      assert.ok(raw.startsWith("@/"), `${file}: ${m[1]}은 @/로 시작해야 합니다`);
      const target = join(SITE_DIR, raw.slice(2));
      assert.ok(existsSync(target), `${file}: 포함 경로가 없습니다 ${m[1]} → ${target}`);
      count++;
    }
  }
  assert.ok(count >= 5, `1~3일차 코드 포함 수: ${count}`);
  for (const file of ["day1/lotto.md", "day1/todo.md", "day2/mole.md", "day2/html-css-js.md", "day3/google-oauth.md"])
    assert.ok(/^<<< @\/\.\.\/(examples|supabase)\//m.test(read(file)), `${file}: examples/ 또는 supabase/ 코드 포함이 있어야 합니다`);
});

test("1~3일차 페이지의 캡처 이미지(/captures/…)가 public/에 있다", () => {
  let count = 0;
  for (const { file } of day123) {
    for (const m of read(file).matchAll(/!\[[^\]]*\]\((\/captures\/[^)\s]+)\)/g)) {
      assert.ok(existsSync(join(SITE_DIR, "public", m[1])), `${file}: ${m[1]} 파일이 없습니다`);
      count++;
    }
  }
  assert.ok(count >= 20, `캡처 이미지 수: ${count}`);
  for (const file of PRACTICE_PAGES.filter((f) => f !== "day2/git-github.md"))
    assert.ok(/!\[[^\]]*\]\(\/captures\//.test(read(file)), `${file}: 기대 결과 캡처가 있어야 합니다`);
});
