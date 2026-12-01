// curriculum.yaml(단일 원본) → curriculum.md(사람이 읽는 시간표) 생성 (FR-001)
// 사용: node curriculum/gen-curriculum.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load } from "js-yaml";

const HERE = dirname(fileURLToPath(import.meta.url));
export const YAML_PATH = join(HERE, "curriculum.yaml");
export const MD_PATH = join(HERE, "curriculum.md");

const sum = (sessions) => Math.round(sessions.reduce((a, s) => a + s.hours, 0) * 100) / 100;

function linkCell({ slides, guide, examples }) {
  const parts = [];
  if (slides) {
    // "day1:2-6" → 슬라이드 `day1.pptx` 2-6장 (덱 이름만 있으면 덱만 표시)
    const [deck, range] = String(slides).split(":");
    parts.push(range ? `슬라이드 \`${deck}.pptx\` ${range}장` : `슬라이드 \`${deck}.pptx\``);
  }
  if (guide) parts.push(`가이드 \`${guide}\``);
  for (const e of examples ?? []) parts.push(`예제 \`${e}\``);
  return parts.length ? parts.join("<br>") : "-";
}

export function renderCurriculum(yamlText) {
  const { days } = load(yamlText);
  const out = [
    "<!-- 자동 생성 파일: curriculum/curriculum.yaml을 고친 뒤 `node curriculum/gen-curriculum.mjs`로 다시 만든다. 직접 고치지 않는다. -->",
    "",
    "# 바이브코딩 5일 강의 시간표",
    "",
    `하루 6시간, 5일 총 ${sum(days.flatMap((d) => d.sessions))}시간. 시각 배치는 강사가 정한다.`,
    "",
  ];
  for (const d of days) {
    out.push(`## ${d.day}일차 — ${d.title} (합계 ${sum(d.sessions)}시간)`, "");
    out.push("| 차시 | 시간 | 학습 목표 | 연결 산출물 |", "|---|---|---|---|");
    d.sessions.forEach((s, i) => {
      const goals = s.goals.map((g) => `• ${g}`).join("<br>");
      out.push(`| ${i + 1}. ${s.title} | ${s.hours}시간 | ${goals} | ${linkCell(s.links)} |`);
    });
    out.push("");
  }
  return out.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(MD_PATH, renderCurriculum(readFileSync(YAML_PATH, "utf8")));
  console.log(`생성: ${MD_PATH}`);
}
