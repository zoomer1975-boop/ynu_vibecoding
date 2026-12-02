// FR-019·NFR-008: 종합 제작 완성본(퀴즈 랭킹)의 순수 함수와 capstone.sql 퀴즈 구획의 자물쇠
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { loadScript } from "../support/load-script.mjs";
import { checkRlsSql, splitSqlStatements } from "../lint/checks/rls-sql.mjs";

const ctx = loadScript(fileURLToPath(new URL("../../examples/capstone/quiz-ranking/app/script.js", import.meta.url)));
const plain = (v) => JSON.parse(JSON.stringify(v));
const readConst = (expr) => JSON.parse(vm.runInContext(`JSON.stringify(${expr})`, ctx));
const QUESTIONS = readConst("QUESTIONS");
const sql = readFileSync(new URL("../../supabase/capstone.sql", import.meta.url), "utf8");
// 같은 파일의 롤링페이퍼 구획과 섞이지 않게 퀴즈 구획만 떼어 본다
const lineStart = (mark) => sql.lastIndexOf("\n", sql.indexOf(mark)) + 1;
const quizSql = sql.slice(lineStart("-- 2) 퀴즈 게임 + 랭킹"), lineStart("-- 마지막 단계"));

// 정답 목록(answers[i] = i번 문제에 고를 보기)대로 끝까지 풀고, 상태 변화마다 저장 여부를 센다
function play(answers) {
  let quiz = ctx.startQuiz();
  let saves = 0;
  for (const choice of answers) {
    quiz = ctx.pickAnswer(quiz, choice);
    const before = quiz;
    quiz = ctx.nextQuestion(quiz);
    if (ctx.justEnded(before, quiz)) saves++;
  }
  return { quiz, saves };
}
const correct = QUESTIONS.map((q) => q.answer);
const wrong = QUESTIONS.map((q) => (q.answer + 1) % 4);

test("QUESTIONS: 5~10문제, 문제마다 보기 4개(중복 없음)·정답 번호 0~3·해설이 있다", () => {
  assert.ok(QUESTIONS.length >= 5 && QUESTIONS.length <= 10, `문제 수 ${QUESTIONS.length}`);
  for (const q of QUESTIONS) {
    assert.ok(q.question.trim().length > 0, "문제 글");
    assert.equal(q.choices.length, 4, q.question);
    assert.equal(new Set(q.choices).size, 4, `보기 중복: ${q.question}`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.question);
    assert.ok(q.explain.trim().length > 0, `해설: ${q.question}`);
  }
  assert.ok(new Set(correct).size >= 3, "정답 위치가 한쪽에 몰리지 않는다");
});

test("채점: 모두 맞히면 문제 수만큼, 모두 틀리면 0점, 섞으면 맞힌 개수", () => {
  assert.equal(play(correct).quiz.score, QUESTIONS.length);
  assert.equal(play(wrong).quiz.score, 0);
  const mixed = correct.map((a, i) => (i < 3 ? (a + 1) % 4 : a));
  const { quiz } = play(mixed);
  assert.equal(quiz.status, "ended");
  assert.equal(quiz.score, QUESTIONS.length - 3);
});

test("pickAnswer: 한 문제에 한 번만 고르고, 시작 전·끝난 뒤에는 무시한다", () => {
  const first = ctx.pickAnswer(ctx.startQuiz(), correct[0]);
  assert.deepEqual(plain(first), { status: "playing", index: 0, score: 1, picked: correct[0] });
  assert.equal(ctx.pickAnswer(first, wrong[0]), first, "다시 골라도 그대로");
  const ready = ctx.createQuiz();
  assert.equal(ctx.pickAnswer(ready, 0), ready, "시작 전");
  const ended = play(correct).quiz;
  assert.equal(ctx.pickAnswer(ended, 0), ended, "끝난 뒤");
});

test("nextQuestion: 고르기 전에는 넘어가지 않고, 마지막 문제 다음은 ended", () => {
  const start = ctx.startQuiz();
  assert.equal(ctx.nextQuestion(start), start, "고르기 전");
  const second = ctx.nextQuestion(ctx.pickAnswer(start, 0));
  assert.equal(second.index, 1);
  assert.equal(second.picked, null);
  const ended = play(correct).quiz;
  assert.equal(ctx.nextQuestion(ended), ended, "끝난 뒤 다시 눌러도 그대로");
});

test("한 번만 저장: 끝까지 풀면 justEnded가 정확히 1번, [결과 보기]를 또 눌러도 0번", () => {
  const { quiz, saves } = play(correct);
  assert.equal(saves, 1);
  const again = ctx.nextQuestion(quiz);
  assert.equal(ctx.justEnded(quiz, again), false);
  assert.equal(ctx.justEnded({ status: "playing" }, { status: "playing" }), false);
  assert.equal(play(wrong).saves, 1, "다시 풀면 또 1번");
});

test("choiceClass: 고르기 전 기본, 고른 뒤 정답 초록·내 오답 빨강", () => {
  const q0 = QUESTIONS[0];
  const start = ctx.startQuiz();
  assert.equal(ctx.choiceClass(start, q0.answer), "choice");
  const wrongPick = ctx.pickAnswer(start, wrong[0]);
  assert.equal(ctx.choiceClass(wrongPick, q0.answer), "choice correct");
  assert.equal(ctx.choiceClass(wrongPick, wrong[0]), "choice wrong");
  const other = [0, 1, 2, 3].find((i) => i !== q0.answer && i !== wrong[0]);
  assert.equal(ctx.choiceClass(wrongPick, other), "choice");
});

test("playerName·scoreRow: 프로필 이름 → 이메일 앞부분 → 플레이어, 40자, user_id는 보내지 않는다", () => {
  assert.equal(ctx.playerName({ user_metadata: { full_name: "김영남" } }), "김영남");
  assert.equal(ctx.playerName({ email: "student@example.com", user_metadata: { full_name: "   " } }), "student");
  assert.equal(ctx.playerName(null), "플레이어");
  assert.equal(ctx.playerName({ user_metadata: { full_name: "가".repeat(50) } }).length, 40);
  assert.deepEqual(plain(ctx.scoreRow({ id: "u-1", user_metadata: { full_name: "김영남" } }, 7)), { quiz_id: "vibe-basics", player_name: "김영남", score: 7 });
});

test("isPlaceholderConfig·redirectUrl", () => {
  assert.equal(ctx.isPlaceholderConfig("여기에_프로젝트_URL", "여기에_공개_키"), true);
  assert.equal(ctx.isPlaceholderConfig("abcd.supabase.co", "sb_publishable_example"), true);
  assert.equal(ctx.isPlaceholderConfig("https://abcd.supabase.co", "sb_publishable_example"), false);
  assert.equal(ctx.redirectUrl({ origin: "https://me.github.io", pathname: "/quiz/" }), "https://me.github.io/quiz/");
});

test("config.js는 자리표시 값(비밀 키 없음)", () => {
  const config = readFileSync(new URL("../../examples/capstone/quiz-ranking/app/config.js", import.meta.url), "utf8");
  assert.match(config, /const SUPABASE_URL = "여기에_프로젝트_URL";/);
  assert.match(config, /const SUPABASE_PUBLISHABLE_KEY = "여기에_공개_키";/);
});

test("capstone.sql 퀴즈 구획: quiz_scores가 잠겨 있고 정책은 누구나 조회·본인 추가뿐, 점수 범위 = 문제 수", () => {
  assert.ok(quizSql.length > 0, "퀴즈 구획");
  assert.deepEqual(checkRlsSql(sql, "capstone.sql").problems, []);
  assert.deepEqual(checkRlsSql(quizSql, "capstone.sql#quiz").tables, ["quiz_scores"], "퀴즈 테이블은 1개(2개 이하 규칙)");
  const st = splitSqlStatements(quizSql);
  assert.match(st[0], /^create table public\.quiz_scores /);
  assert.equal(st[1], "alter table public.quiz_scores enable row level security", "create table 바로 다음 문장이 자물쇠");
  const policies = st.filter((s) => s.startsWith("create policy"));
  assert.deepEqual(policies, [
    'create policy "quiz_scores: 누구나 조회" on public.quiz_scores for select to anon, authenticated using (true)',
    'create policy "quiz_scores: 본인 추가" on public.quiz_scores for insert to authenticated with check (auth.uid() = user_id)',
  ]);
  assert.ok(st.includes("grant select on public.quiz_scores to anon, authenticated"));
  assert.ok(st.includes("grant insert on public.quiz_scores to authenticated"), "anon에게는 insert 권한 없음");
  assert.doesNotMatch(quizSql.replace(/--.*$/gm, ""), /for update|for delete|grant [^;]*(update|delete)/, "수정·삭제는 열지 않는다");
  assert.match(st[0], /user_id uuid not null default auth\.uid\(\)/);
  const range = st[0].match(/score integer not null check \(score between 0 and (\d+)\)/);
  assert.ok(range, "score check 제약");
  assert.equal(Number(range[1]), QUESTIONS.length, "점수 상한 = 문제 수");
});

test("capstone.sql 퀴즈 구획: quiz_leaderboard 뷰는 security_invoker이고 조회 권한만 있다", () => {
  const st = splitSqlStatements(quizSql);
  const view = st.find((s) => s.startsWith("create view public.quiz_leaderboard"));
  assert.ok(view, "뷰");
  assert.match(view, /with \(security_invoker = true\)/);
  assert.match(view, /max\(score\) as best_score/);
  assert.match(view, /group by quiz_id, user_id, player_name/, "사용자별(user_id로 구분) 최고 점수");
  assert.ok(st.includes("grant select on public.quiz_leaderboard to anon, authenticated"));
});
