// FR-041 강사 체크리스트·수강생 사전 안내문: 항목마다 완료 확인 방법이 있고, 필수 준비 항목이 빠지지 않았는지 검사
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const CHECKLIST = "instructor/checklist.md";
const NOTICE = "instructor/student-notice.md";
const read = (p) => readFileSync(p, "utf8");

test("두 문서가 있다", () => {
  assert.ok(existsSync(CHECKLIST), `${CHECKLIST} 없음`);
  assert.ok(existsSync(NOTICE), `${NOTICE} 없음`);
});

test("체크리스트: 체크 항목(- [ ])마다 '확인:' 문구가 있다", () => {
  const items = read(CHECKLIST).split("\n").filter((l) => /^\s*- \[ \]/.test(l));
  assert.ok(items.length >= 20, `체크 항목이 너무 적음: ${items.length}`);
  const missing = items.filter((l) => !l.includes("확인:"));
  assert.deepEqual(missing, [], "확인 방법이 없는 항목");
});

test("체크리스트: 필수 키워드가 있다", () => {
  const text = read(CHECKLIST);
  for (const k of ["일시정지", "Pretendard", "demo-unlocked", "rls-check", "check.sql", "Pages"])
    assert.ok(text.includes(k), `키워드 없음: ${k}`);
});

test("체크리스트: 1~5일차 준비물 묶음이 있다", () => {
  const text = read(CHECKLIST);
  for (const d of [1, 2, 3, 4, 5]) assert.match(text, new RegExp(`^### ${d}일차`, "m"), `${d}일차 준비물 없음`);
});

test("문서에 시작·종료 시각(예: 09:00)을 넣지 않는다", () => {
  for (const p of [CHECKLIST, NOTICE]) assert.doesNotMatch(read(p), /\b([01]?\d|2[0-3]):[0-5]\d\b/, `${p}에 시각 표기가 있음`);
});

test("안내문: 설치 가이드 링크, 계정, 설치 확인 명령, 비밀 키 주의가 있다", () => {
  const text = read(NOTICE);
  assert.match(text, /\/setup\//);
  for (const k of ["Google", "GitHub", "Supabase", "git --version", "node -v", "claude --version", "비밀 키", "관리자 권한"])
    assert.ok(text.includes(k), `안내문에 없음: ${k}`);
});
