// FR-001 커리큘럼 원본(curriculum.yaml)과 생성 시간표(curriculum.md) 검사
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { renderCurriculum, YAML_PATH, MD_PATH } from "../../curriculum/gen-curriculum.mjs";

const yamlText = readFileSync(YAML_PATH, "utf8");
const { days } = load(yamlText);
const sessions = days.flatMap((d) => d.sessions);

// docs/PRD.md §2 표(사용자 확정)를 그대로 옮긴 기대값: [차시 제목, 시간]
const PRD_TABLE = {
  1: [
    ["오리엔테이션·바이브코딩이란", 0.5],
    ["환경 세팅(VS Code, Git, Node.js, Claude Code CLI 설치·로그인, 터미널 기초)", 1.5],
    ["프롬프트·AI 디버깅", 1], // PRD 추가 2(2026-12-04): 0.5 → 1.0
    ["웹 기초", 0.5],
    ["로또", 1],
    ["To-Do", 1], // PRD 추가 2(2026-12-04): 1.5 → 1.0
    ["정리", 0.5],
  ],
  2: [
    ["웹의 세 가지 재료(HTML·CSS·JS)", 2], // PRD 추가 1(2026-12-02): 2일차 1차시 이름 대체(옛 이름 "HTML/CSS/JS 설명")
    ["두더지 잡기", 2],
    ["Git/GitHub", 0.75],
    ["배포", 1],
    ["정리", 0.25],
  ],
  3: [
    ["Supabase·DB 개념·보안", 1.25],
    ["Google OAuth", 1.5],
    ["게임 랭킹 저장", 1.25],
    ["To-Do DB", 1.5],
    ['"어떻게 검증할까?" 연결', 0.5],
  ],
  4: [
    ["AI 디자인", 1.5],
    ["스킬·하네스·SDD/TDD 개념 + 하네스·Loop 시연", 1],
    ["플러그인 설치", 0.5],
    ["나만의 스킬 만들기", 0.75],
    ["팀 구성 + IDEA", 1],
    ["PRD", 1.25],
  ],
  5: [
    ["개발 언어 소개 + TRD", 1],
    ["Plan", 0.5],
    ["구현", 3],
    ["발표", 1.5],
  ],
};

test("일차는 1~5일 5개", () => {
  assert.deepEqual(days.map((d) => d.day), [1, 2, 3, 4, 5]);
});

test("일차별 배정 시간 합계가 6시간", () => {
  for (const d of days) {
    const total = d.sessions.reduce((a, s) => a + s.hours, 0);
    assert.ok(Math.abs(total - 6) < 1e-9, `${d.day}일차 합계 ${total}`);
  }
});

test("모든 차시에 학습 목표 1~3개", () => {
  for (const s of sessions) {
    assert.ok(Array.isArray(s.goals) && s.goals.length >= 1 && s.goals.length <= 3, `${s.id} 목표 수`);
    for (const g of s.goals) assert.ok(typeof g === "string" && g.trim(), `${s.id} 빈 목표`);
  }
});

test("모든 차시에 연결 산출물 필드(slides·guide·examples)가 있다", () => {
  for (const s of sessions) {
    assert.ok(s.links && typeof s.links === "object", `${s.id} links 없음`);
    for (const k of ["slides", "guide", "examples"]) assert.ok(k in s.links, `${s.id} links.${k} 없음`);
    assert.ok(Array.isArray(s.links.examples), `${s.id} links.examples는 배열`);
    for (const e of s.links.examples) assert.match(e, /^examples\//, `${s.id} 예제 경로 ${e}`);
  }
});

test("차시 id 중복 없음", () => {
  const ids = sessions.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("차시 순서·시간이 PRD §2 표와 일치", () => {
  for (const d of days) {
    assert.deepEqual(d.sessions.map((s) => [s.title, s.hours]), PRD_TABLE[d.day], `${d.day}일차`);
  }
});

test("3일차 보안 차시에 RLS 자물쇠 학습 목표가 있다", () => {
  const sec = days.find((d) => d.day === 3).sessions.find((s) => s.title.includes("보안"));
  assert.ok(sec.goals.some((g) => g.includes("RLS") && g.includes("자물쇠")));
});

test("curriculum.md가 curriculum.yaml에서 다시 생성한 결과와 같다", () => {
  assert.equal(readFileSync(MD_PATH, "utf8"), renderCurriculum(yamlText));
});

test("curriculum.md에 모든 차시가 PRD 순서·시간으로 나온다", () => {
  const md = readFileSync(MD_PATH, "utf8");
  for (const [day, rows] of Object.entries(PRD_TABLE)) {
    const section = md.split(/^## /m).find((x) => x.startsWith(`${day}일차`));
    assert.ok(section, `${day}일차 절 없음`);
    let pos = 0;
    rows.forEach(([title, hours], i) => {
      const cell = `| ${i + 1}. ${title} | ${hours}시간 |`;
      const at = section.indexOf(cell, pos);
      assert.ok(at >= 0, `${day}일차 ${cell}`);
      pos = at;
    });
  }
});

test("curriculum.md에 시각 표기와 쉬는 시간이 없다", () => {
  const md = readFileSync(MD_PATH, "utf8");
  // 슬라이드 장 범위(links.slides "day1:16-20")는 시각이 아니므로 dayN: 뒤 숫자는 뺀다
  assert.doesNotMatch(md, /(?<!day)\d{1,2}:\d{2}/, "09:00 같은 시각");
  assert.doesNotMatch(md, /\d\s*시(?!간)/, "9시 같은 시각");
  assert.doesNotMatch(md, /\d\s*분/, "30분 같은 시각");
  assert.doesNotMatch(md, /쉬는 시간|휴식|점심/, "쉬는 시간");
});
