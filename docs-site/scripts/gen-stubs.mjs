// curriculum.yaml의 links.guide 경로마다 자리 페이지를 만든다. 홈(/)에는 5일 전체 시간표를 넣는다.
// 사용: node docs-site/scripts/gen-stubs.mjs
// 표시 주석 STUB_MARK가 있는 파일만 다시 쓴다. 표시가 없는 파일(내용을 채운 페이지)은 건드리지 않는다.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { loadDays, pageFile, formatHours } from "../.vitepress/curriculum.mjs";

export const SITE_DIR = fileURLToPath(new URL("..", import.meta.url));
export const STUB_MARK = "<!-- stub -->";
const LOCK_PARTIAL = "_partials/lock-check.md";

const sum = (sessions) => sessions.reduce((a, s) => a + s.hours, 0);

function sessionBody(session, day, file, h = "##") {
  const lines = [
    `**${day.day}일차 · ${day.title}** · 배정 시간 ${formatHours(session.hours)}`,
    "",
    `${h} 학습 목표`,
    "",
    ...session.goals.map((g) => `- ${g}`),
    "",
    "::: info 준비 중",
    "내용은 다음 태스크에서 채움",
    ":::",
  ];
  // 목표에 자물쇠(RLS)가 나오는 차시는 공통 점검 블록을 붙인다(overview §6-1)
  if (session.goals.some((g) => g.includes("자물쇠"))) {
    let rel = posix.relative(posix.dirname(file), LOCK_PARTIAL);
    if (!rel.startsWith(".")) rel = `./${rel}`;
    lines.push("", `<!--@include: ${rel}-->`);
  }
  return lines;
}

function timetable(days) {
  const lines = ["## 5일 전체 시간표", ""];
  for (const d of days) {
    lines.push(`### ${d.day}일차 · ${d.title} (${formatHours(sum(d.sessions))})`, "", "| 차시 | 시간 |", "|---|---|");
    for (const s of d.sessions) {
      const title = s.title.replace(/\|/g, "\\|");
      lines.push(`| ${s.links?.guide ? `[${title}](${s.links.guide})` : title} | ${formatHours(s.hours)} |`);
    }
    lines.push("");
  }
  return lines;
}

// 페이지 하나의 내용. 홈("/")은 그 차시 내용 + 전체 시간표
export function renderPage(session, day, days) {
  const guide = session.links.guide;
  const file = pageFile(guide);
  const title = guide === "/" ? "바이브코딩 실습 가이드" : session.title;
  const lines = ["---", `title: ${JSON.stringify(title)}`, "---", "", STUB_MARK, "", `# ${title}`, ""];
  if (guide === "/") {
    lines.push("영남대학교 바이브코딩 5일 과정의 실습 가이드입니다. 왼쪽 목록이나 위의 일차 탭에서 차시를 고르세요.", "", `## ${session.title}`, "");
  }
  lines.push(...sessionBody(session, day, file, guide === "/" ? "###" : "##"));
  if (guide === "/") lines.push("", ...timetable(days));
  while (lines.at(-1) === "") lines.pop();
  return lines.join("\n") + "\n";
}

export function generate(days = loadDays(), siteDir = SITE_DIR) {
  const written = [];
  const kept = [];
  for (const day of days) {
    for (const session of day.sessions) {
      if (!session.links?.guide) continue;
      const file = pageFile(session.links.guide);
      const path = join(siteDir, file);
      if (existsSync(path) && !readFileSync(path, "utf8").includes(STUB_MARK)) {
        kept.push(file);
        continue;
      }
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, renderPage(session, day, days));
      written.push(file);
    }
  }
  return { written, kept };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { written, kept } = generate();
  console.log(`[gen-stubs] 자리 페이지 ${written.length}개 작성, 내용 있는 페이지 ${kept.length}개 유지`);
  for (const f of kept) console.log(`  유지: ${f}`);
}
