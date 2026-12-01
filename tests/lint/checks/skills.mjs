// FR-020: SKILL.md는 1행부터 YAML 머리말이 있고 name·description이 있어야 한다.
import { load as yamlLoad } from "js-yaml";

export function checkSkill(text, fileLabel = "SKILL.md") {
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) return [`${fileLabel}: 1행이 --- 로 시작하지 않습니다`];
  const end = text.indexOf("\n---", 4);
  if (end < 0) return [`${fileLabel}: 머리말 끝(---)이 없습니다`];
  let fm;
  try {
    fm = yamlLoad(text.slice(4, end));
  } catch (e) {
    return [`${fileLabel}: 머리말 YAML 오류 ${e.message}`];
  }
  const problems = [];
  if (!fm || typeof fm.name !== "string" || !fm.name.trim()) problems.push(`${fileLabel}: name이 없습니다`);
  if (!fm || typeof fm.description !== "string" || !fm.description.trim()) problems.push(`${fileLabel}: description이 없습니다`);
  return problems;
}
