// FR-030 가이드 사이트: 사이드바·일차 탭이 curriculum.yaml 순서를 따르고, 모든 가이드 경로에 페이지가 있는지 검사
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync } from "node:fs";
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

// phase-05-task-05: 4~5일차·스킬·종합 제작 페이지(FR-018~020, FR-022, FR-023, FR-019, FR-014)
const day45 = days.filter((d) => d.day >= 4).flatMap((d) => d.sessions.filter((s) => s.links?.guide).map((s) => ({ s, d, file: pageFile(s.links.guide) })));
const DAY45_OWN = day45.filter(({ s }) => !s.links.guide.startsWith("/plugin")); // /plugin/은 05-03에서 채움
const CAPSTONE_LOCK_PAGES = ["capstone/prd.md", "capstone/build.md", "capstone/presentation.md"];
const LANGUAGES = ["JavaScript", "Node.js", "Python", "Java / Kotlin", "Swift", "SQL"];
const LANG_PARTS = ["- **쓰는 곳:**", "- **장점:**", "- **단점:**", "- **대표 서비스(알려진 사례):**"];

test("4~5일차 페이지에 자리 표시(stub)가 남지 않았고, 제목·목표·시간 줄은 curriculum.yaml과 같다", () => {
  assert.ok(DAY45_OWN.length >= 9, `4~5일차 가이드 페이지 수: ${DAY45_OWN.length}`);
  for (const { s, d, file } of DAY45_OWN) {
    const md = read(file);
    assert.ok(!md.includes(STUB_MARK), `${file}에 ${STUB_MARK}가 남아 있습니다`);
    assert.ok(!md.includes("내용은 다음 태스크에서 채움"), `${file}에 준비 중 문구가 남아 있습니다`);
    assert.ok(md.includes(`\n# ${s.title}\n`), `${file} 제목`);
    assert.ok(md.includes(`**${d.day}일차 · ${d.title}** · 배정 시간 ${formatHours(s.hours)}`), `${file} 일차·시간 줄`);
    for (const g of s.goals) assert.ok(md.includes(`- ${g}\n`), `${file} 목표: ${g}`);
    const boxes = stuckBoxes(md);
    if (!file.startsWith("day4/harness")) assert.ok(boxes.length >= 2, `${file}: 막혔나요 상자 ${boxes.length}개`);
  }
});

test("4~5일차 페이지의 코드 포함(<<<) 경로와 캡처 이미지가 실제 파일을 가리킨다", () => {
  let includes = 0;
  let images = 0;
  for (const { file } of DAY45_OWN) {
    const md = read(file);
    for (const m of md.matchAll(/^<<<\s+(\S+)/gm)) {
      const raw = m[1].replace(/\{[^}]*\}$/, "").replace(/#[\w-]+$/, "");
      assert.ok(raw.startsWith("@/"), `${file}: ${m[1]}은 @/로 시작해야 합니다`);
      assert.ok(existsSync(join(SITE_DIR, raw.slice(2))), `${file}: 포함 경로가 없습니다 ${m[1]}`);
      includes++;
    }
    for (const m of md.matchAll(/!\[[^\]]*\]\((\/captures\/[^)\s]+)\)/g)) {
      assert.ok(existsSync(join(SITE_DIR, "public", m[1])), `${file}: ${m[1]} 파일이 없습니다`);
      images++;
    }
  }
  assert.ok(includes >= 2, `4~5일차 코드 포함 수: ${includes}`);
  assert.ok(images >= 4, `4~5일차 캡처 이미지 수: ${images}`);
});

test("AI 디자인: 12-14 종료 안내, 사용량 공유 경고, 프롬프트 3개 이상(Claude Design/Claude Code 구분), 전/후 캡처", () => {
  const md = read("day4/ai-design.md");
  assert.ok(md.includes("2026-12-14"), "claude.ai/design 2026-12-14 종료 안내");
  assert.ok(md.includes("claude.ai/design"), "단독 사이트 주소 언급");
  assert.ok(/사용량 한도/.test(md), "사용량 공유 경고");
  const designPrompts = md.match(/\*\*🎨 Claude Design에 입력\*\*\n\n```text\n/g) || [];
  const codePrompts = md.match(/\*\*💻 Claude Code에 입력\*\*\n\n```text\n/g) || [];
  assert.ok(designPrompts.length >= 3, `Claude Design 프롬프트 ${designPrompts.length}개`);
  assert.ok(codePrompts.length >= 1, `Claude Code 프롬프트 ${codePrompts.length}개`);
  for (const w of ["Export", "Handoff to Claude Code", "/design"]) assert.ok(md.includes(w), `${w} 안내`);
  for (const img of ["redesign-before-390.png", "redesign-after-390.png"]) assert.ok(md.includes(`/captures/${img}`), `${img} 캡처`);
});

test("스킬: SKILL.md 형식·위치·호출, 예시 2종 코드 포함, 실험 결과는 단정하지 않고 1회 실행 한계를 밝힌다", () => {
  const md = read("skills/index.md");
  for (const w of [".claude/skills/", "SKILL.md", "name:", "description:", "/skills"]) assert.ok(md.includes(w), `${w} 설명`);
  for (const s of ["team-design-rules", "supabase-rls-guard"])
    assert.ok(md.includes(`<<< @/../examples/07-skill-sample/.claude/skills/${s}/SKILL.md`), `${s} 예시 포함`);
  assert.ok(md.includes("매번 같은 규칙을 따르도록 돕는"), "효과 표현은 '돕는다' 수준");
  assert.ok(/한 번씩만/.test(md), "1회 실행 한계");
});

test("개념: 스킬·SDD·TDD·하네스, 게이트 lint→unit→e2e→독립 검증, 한도 소진 경고(팀 Loop 금지)", () => {
  const md = read("day4/harness-concepts.md");
  for (const w of ["스킬", "SDD", "TDD", "하네스", "독립 검증", "Loop"]) assert.ok(md.includes(w), `${w} 설명`);
  assert.ok(/lint → unit → e2e → 독립 검증/.test(md), "게이트 순서");
  assert.ok(/::: danger[^\n]*Loop[\s\S]*?한도/.test(md), "한도 소진 경고 상자");
  assert.ok(md.includes("팀 실습(종합 제작)에서는"), "팀 실습에서 실행하지 않음");
});

test("개발 언어: 언어마다 쓰는 곳·장단점·대표 서비스, 비교표, 후보 주제(퀴즈+랭킹)로 고르는 TRD 예시", () => {
  const md = read("capstone/trd.md");
  const sections = md.split(/\n### /).slice(1);
  for (const lang of LANGUAGES) {
    const sec = sections.find((s) => s.startsWith(lang));
    assert.ok(sec, `${lang} 절`);
    const body = sec.split(/\n## /)[0];
    for (const p of LANG_PARTS) assert.ok(body.includes(p), `${lang}: ${p}`);
  }
  assert.ok(md.includes("## 2. 어떤 프로젝트에 어떤 언어?"), "비교표");
  assert.ok(md.includes("## 3. TRD 판단 예시: 퀴즈 게임 + 랭킹"), "후보 주제로 고르는 예시");
  assert.ok(md.includes("안 고른 것과 이유"), "안 고른 대안과 이유");
});

test("종합 제작: 후보 6개·크기 규칙·자유 주제 승인, 역할·교대, 스킬 호출, 예시 문서, 중간 점검, 발표 필수 4개", () => {
  const idea = read("capstone/idea.md");
  for (const t of ["롤링페이퍼", "맛집 리뷰 보드", "독서 기록장", "투표·설문", "퀴즈 게임 + 랭킹", "동아리 일정 공유"]) assert.ok(idea.includes(t), `후보: ${t}`);
  for (const w of ["화면 | 3개 이하", "2개 이하", "자유 주제 승인", "드라이버", "기획", "디자인", "테스트", "발표"]) assert.ok(idea.includes(w), `IDEA 페이지: ${w}`);
  const flow = { "capstone/idea.md": "idea-brainstorm", "capstone/prd.md": "prd-generator", "capstone/trd.md": "trd-generator", "capstone/plan.md": "plan-generator" };
  for (const [file, skill] of Object.entries(flow)) {
    const md = read(file);
    assert.ok(md.includes(`/harness-loop-fullstack-kor:${skill}`), `${file}: ${skill} 호출 예`);
    assert.ok(/examples\/capstone\/(rolling-paper|quiz-ranking)\/docs\//.test(md), `${file}: 완성본 예시 문서 위치`);
  }
  const build = read("capstone/build.md");
  for (let i = 1; i <= 4; i++) assert.ok(build.includes(`**점검 ${i}:**`), `구현 중간 점검 ${i}`);
  assert.ok(build.includes("## 드라이버 교대"), "드라이버 교대");
  const pres = read("capstone/presentation.md");
  const required = pres.split("\n").filter((l) => /^- \[ \] \*\*필수/.test(l));
  assert.equal(required.length, 4, "발표 체크리스트 필수 항목 수");
  assert.ok(required.some((l) => l.includes("자물쇠 잠금")), "필수 항목에 자물쇠 잠금");
});

test("종합 제작 페이지(PRD·구현·발표) 끝에 자물쇠 점검 블록이 있다", () => {
  for (const file of CAPSTONE_LOCK_PAGES) {
    const lines = read(file).trimEnd().split("\n");
    assert.equal(lines.at(-1), LOCK_INCLUDE, `${file}의 마지막 줄`);
  }
});

test("가이드 사이트 전체에 자리 표시(stub)와 준비 중 문구가 남지 않았다(홈 포함, 07-02 발견)", () => {
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === ".vitepress" || name === "public" || name === "node_modules") continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".md")) files.push(p);
    }
  };
  walk(SITE_DIR);
  assert.ok(files.length >= 29, `md 파일 수: ${files.length}`);
  for (const f of files) {
    const md = readFileSync(f, "utf8");
    assert.ok(!md.includes("<!-- stub -->"), `${f}에 stub 표시`);
    assert.ok(!md.includes("내용은 다음 태스크에서 채움"), `${f}에 준비 중 문구`);
  }
});
