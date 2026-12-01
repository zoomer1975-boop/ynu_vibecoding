// 전 산출물 일치 점검 (phase-07-task-02, FR-001·FR-030·FR-040)
// curriculum/curriculum.yaml(정본)의 일차·차시 순서·시간이
//   ① 슬라이드 slides/out/day1~5.pptx의 section 장(차시명·시간)과 links.slides 장 범위
//   ② 가이드 사이드바(buildSidebar)와 각 가이드 페이지의 제목·시간 줄, 홈의 5일 전체 시간표
//   ③ 사람이 읽는 시간표 curriculum/curriculum.md
// 와 모두 같은지 본다. pptx는 .venv 파이썬의 check_slides.py --dump로 읽는다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadDays, buildSidebar, pageFile, formatHours } from "../../docs-site/.vitepress/curriculum.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (rel) => readFileSync(root + rel, "utf8");
const days = loadDays();
const python = root + ".venv/Scripts/python.exe";

function dumpDecks() {
  const out = execFileSync(python, [root + "tests/slides/check_slides.py", "--dump"], { cwd: root, encoding: "utf8" });
  return JSON.parse(out);
}

test("curriculum.yaml: 5일, 일차별 합계 6시간, 차시 id가 dN-sK 순서", () => {
  assert.deepEqual(days.map((d) => d.day), [1, 2, 3, 4, 5]);
  for (const d of days) {
    assert.equal(d.sessions.reduce((a, s) => a + s.hours, 0), 6, `${d.day}일차 합계`);
    assert.deepEqual(d.sessions.map((s) => s.id), d.sessions.map((_, k) => `d${d.day}-s${k + 1}`), `${d.day}일차 id 순서`);
  }
});

test("슬라이드: day1~5 덱의 section 장 차시 순서·차시명·시간과 links.slides 장 범위가 curriculum.yaml과 같다", () => {
  assert.ok(existsSync(python), ".venv 파이썬이 없습니다 — setup.ps1로 준비하세요");
  const decks = dumpDecks();
  assert.deepEqual(Object.keys(decks).sort(), ["day1", "day2", "day3", "day4", "day5"]);
  for (const d of days) {
    const deck = decks[`day${d.day}`];
    assert.deepEqual(deck.sections.map((s) => s.id), d.sessions.map((s) => s.id), `day${d.day} section 순서`);
    deck.sections.forEach((sec, k) => {
      const s = d.sessions[k];
      assert.equal(sec.title, s.title, `day${d.day} ${sec.slide}장 차시명`);
      assert.equal(sec.hours, `${s.hours}시간`, `day${d.day} ${sec.slide}장 시간`);
      const end = k + 1 < deck.sections.length ? deck.sections[k + 1].slide - 1 : deck.slides;
      assert.equal(s.links.slides, `day${d.day}:${sec.slide}-${end}`, `${s.id} links.slides`);
    });
    assert.equal(deck.sections[0].slide, 2, `day${d.day}: 1장은 표지, 첫 section은 2장`);
  }
});

test("가이드 사이드바: 일차 그룹·차시 순서·이름·경로가 curriculum.yaml과 같고 config가 그대로 쓴다", () => {
  const sidebar = buildSidebar(days);
  assert.deepEqual(sidebar.map((g) => g.text), days.map((d) => `${d.day}일차 · ${d.title}`));
  sidebar.forEach((g, i) => {
    assert.deepEqual(g.items, days[i].sessions.map((s) => ({ text: s.title, link: s.links.guide })), `${g.text} 항목`);
  });
  assert.match(read("docs-site/.vitepress/config.mjs"), /sidebar: \[\.\.\.buildSidebar\(days\),/);
});

test("가이드 페이지: 차시마다 제목과 '일차·배정 시간' 줄이 curriculum.yaml과 같다", () => {
  for (const d of days) {
    for (const s of d.sessions) {
      const file = `docs-site/${pageFile(s.links.guide)}`;
      const md = read(file);
      const heading = s.links.guide === "/" ? `## ${s.title}` : `# ${s.title}`;
      assert.ok(md.split("\n").includes(heading), `${file}: 제목 '${heading}'`);
      assert.ok(md.includes(`**${d.day}일차 · ${d.title}** · 배정 시간 ${formatHours(s.hours)}`), `${file}: 시간 줄`);
    }
  }
});

test("가이드 홈의 5일 전체 시간표가 차시 순서·시간과 같다", () => {
  const md = read("docs-site/index.md");
  for (const d of days) {
    const part = md.split(`### ${d.day}일차 · ${d.title} (6시간)`)[1];
    assert.ok(part, `${d.day}일차 표 제목`);
    const rows = part.split("\n### ")[0].split("\n").filter((l) => l.startsWith("| ["));
    assert.deepEqual(rows, d.sessions.map((s) => `| [${s.title}](${s.links.guide}) | ${formatHours(s.hours)} |`), `${d.day}일차 표`);
  }
});

test("curriculum.md(생성된 시간표)가 curriculum.yaml과 같다 — 차시 순서·시간·슬라이드 장 범위·가이드", () => {
  const md = read("curriculum/curriculum.md");
  for (const d of days) {
    const part = md.split(`## ${d.day}일차 — ${d.title} (합계 6시간)`)[1];
    assert.ok(part, `${d.day}일차 절`);
    const rows = part.split("\n## ")[0].split("\n").filter((l) => /^\| \d+\. /.test(l));
    assert.equal(rows.length, d.sessions.length, `${d.day}일차 행 수`);
    d.sessions.forEach((s, k) => {
      const [deck, range] = s.links.slides.split(":");
      assert.ok(rows[k].startsWith(`| ${k + 1}. ${s.title} | ${s.hours}시간 |`), `${s.id} 행`);
      assert.ok(rows[k].includes(`슬라이드 \`${deck}.pptx\` ${range}장`), `${s.id} 장 범위`);
      assert.ok(rows[k].includes(`가이드 \`${s.links.guide}\``), `${s.id} 가이드`);
    });
  }
});
