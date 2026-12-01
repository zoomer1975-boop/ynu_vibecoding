// curriculum/curriculum.yaml(단일 원본)에서 가이드 사이트의 사이드바·상단 내비·페이지 경로를 만든다.
// config.mjs, scripts/gen-stubs.mjs, tests/unit/docs-site.test.mjs가 함께 쓴다.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

export const YAML_PATH = fileURLToPath(new URL("../../curriculum/curriculum.yaml", import.meta.url));

export function loadDays(path = YAML_PATH) {
  return load(readFileSync(path, "utf8")).days;
}

// 가이드 경로가 있는 차시만
const guided = (sessions) => sessions.filter((s) => s.links?.guide);

export function guidePaths(days) {
  return guided(days.flatMap((d) => d.sessions)).map((s) => s.links.guide);
}

// 가이드 경로 → docs-site 안의 md 파일 경로. "/" → index.md, "/setup/" → setup/index.md, "/day1/lotto" → day1/lotto.md
export function pageFile(guide) {
  const p = guide.replace(/^\//, "");
  return p === "" || p.endsWith("/") ? `${p}index.md` : `${p}.md`;
}

// 0.5 → "30분", 1.5 → "1시간 30분", 2 → "2시간"
export function formatHours(hours) {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h ? `${h}시간` : "", m ? `${m}분` : ""].filter(Boolean).join(" ");
}

export function buildSidebar(days) {
  return days.map((d) => ({
    text: `${d.day}일차 · ${d.title}`,
    collapsed: false,
    items: guided(d.sessions).map((s) => ({ text: s.title, link: s.links.guide })),
  }));
}

// 일차 탭: 그 날 첫 차시 가이드로 이동. 그 날 차시 페이지에 있으면 탭이 활성화된다.
// VitePress는 현재 페이지 경로를 "/day1/lotto.md" → "/day1/lotto", "/setup/index.md" → "/setup/"로 바꿔 activeMatch와 비교한다.
export function buildNav(days) {
  return days.map((d) => {
    const sessions = guided(d.sessions);
    const paths = sessions.map((s) => s.links.guide.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return { text: `${d.day}일차`, link: sessions[0].links.guide, activeMatch: `^(${paths.join("|")})$` };
  });
}
