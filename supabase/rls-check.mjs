// NFR-008·FR-016·FR-017: 강사 프로젝트에서 테스트 사용자 A·B로 자물쇠(RLS)가 실제로 막는지 확인한다.
// 사용: node supabase/rls-check.mjs            (.env.local 사용)
//       node supabase/rls-check.mjs --env <파일>
// 종료 코드: 0 자동 항목 모두 통과 · 1 실패 · 3 .env.local 값 없음(판정 불가, 통과 아님)
// 키·비밀번호 같은 값은 출력하지 않는다. npm 패키지 없이 fetch로 Supabase REST를 부른다.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const REQUIRED = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "TEST_USER_A_EMAIL", "TEST_USER_A_PASSWORD", "TEST_USER_B_EMAIL", "TEST_USER_B_PASSWORD"];
const CHECK_SQL = "select tablename, rowsecurity from pg_tables where schemaname = 'public';";

function readEnvFile(path) {
  const env = {};
  if (!existsSync(path)) return env;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2]) env[m[1]] = m[2];
  }
  return env;
}

const argi = process.argv.indexOf("--env");
const envPath = argi > 0 ? process.argv[argi + 1] : fileURLToPath(new URL("../.env.local", import.meta.url));
const env = readEnvFile(envPath);

// 출력에 값이 섞여 들어가지 않도록 모든 출력에서 .env 값을 가린다
const secrets = Object.values(env).filter((v) => v.length >= 4);
const say = (s) => console.log(secrets.reduce((t, v) => t.split(v).join("***"), String(s)));

const missing = REQUIRED.filter((k) => !env[k]);
if (missing.length) {
  say(`[rls-check] 판정 불가 — .env.local에 값이 없습니다: ${missing.join(", ")}`);
  say("[rls-check] .env.local.example을 .env.local로 복사해 강사 프로젝트 값을 채운 뒤 다시 실행하세요. 통과가 아닙니다.");
  process.exit(3);
}

const BASE = env.SUPABASE_URL.replace(/\/$/, "");
const KEY = env.SUPABASE_ANON_KEY;

async function call(method, path, { token, body } = {}) {
  const headers = { apikey: KEY, "Content-Type": "application/json", Prefer: "return=representation" };
  // 사용자 토큰이 있으면 그 권한으로, 없으면 비로그인(anon). 새 형식 공개 키(JWT 아님)는 apikey 헤더만 보낸다.
  if (token) headers.Authorization = `Bearer ${token}`;
  else if (KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${KEY}`;
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* JSON이 아닌 응답 */ }
  return { ok: res.ok, status: res.status, data };
}
const rest = (method, table, opts) => call(method, `/rest/v1/${table}`, opts);
const rows = (r) => (r.ok && Array.isArray(r.data) ? r.data : null);
const zeroOrDenied = (r) => !r.ok || (Array.isArray(r.data) && r.data.length === 0);
const desc = (r) => (r.ok ? `${Array.isArray(r.data) ? r.data.length : "?"}행` : `거부 ${r.status}${r.data?.code ? ` ${r.data.code}` : ""}`);

async function login(email, password) {
  const r = await call("POST", "/auth/v1/token?grant_type=password", { body: { email, password } });
  return r.ok && r.data?.access_token ? r.data.access_token : null;
}

// 확인 항목(database.md 표 순서). 각 항목은 하위 확인 [설명, 통과 여부, 관찰값] 목록을 만든다.
const results = [];
const record = (no, title, subs, manual = false) => {
  const pass = subs.every((s) => s[1]);
  results.push({ no, title, status: !pass ? "FAIL" : manual ? "MANUAL" : "PASS", subs });
};
const createdTodoIds = [];
let createdScore = false;

async function run() {
  const tokenA = await login(env.TEST_USER_A_EMAIL, env.TEST_USER_A_PASSWORD);
  const tokenB = await login(env.TEST_USER_B_EMAIL, env.TEST_USER_B_PASSWORD);
  if (!tokenA || !tokenB) {
    say(`[rls-check] FAIL — 테스트 사용자 로그인 실패 (A: ${tokenA ? "성공" : "실패"}, B: ${tokenB ? "성공" : "실패"}). 이메일·비밀번호·이메일 로그인 설정을 확인하세요.`);
    return 1;
  }
  const stamp = `rls-check ${new Date().toISOString()}`;

  // 1) A가 todo 추가 → B가 조회하면 0행
  const ins = await rest("POST", "todos", { token: tokenA, body: { content: stamp } });
  const todo = rows(ins)?.[0];
  if (todo) createdTodoIds.push(todo.id);
  const seenByA = todo ? await rest("GET", `todos?id=eq.${todo.id}`, { token: tokenA }) : null;
  const seenByB = todo ? await rest("GET", `todos?id=eq.${todo.id}`, { token: tokenB }) : null;
  record(1, "A가 todo 추가 → B가 조회하면 0행", [
    ["A의 추가 성공", !!todo, desc(ins)],
    ["A는 자기 행을 봄(1행)", rows(seenByA ?? {})?.length === 1, seenByA ? desc(seenByA) : "건너뜀"],
    ["B에게 0행", !!seenByB && zeroOrDenied(seenByB), seenByB ? desc(seenByB) : "건너뜀"],
  ]);

  // 2) B가 A의 todo id로 update/delete → 영향 0행, A의 행은 그대로
  if (todo) {
    const upd = await rest("PATCH", `todos?id=eq.${todo.id}`, { token: tokenB, body: { content: "B가 고침" } });
    const del = await rest("DELETE", `todos?id=eq.${todo.id}`, { token: tokenB });
    const after = rows(await rest("GET", `todos?id=eq.${todo.id}`, { token: tokenA })) ?? [];
    record(2, "B가 A의 todo를 update/delete → 영향 0행", [
      ["B의 update 영향 0행", zeroOrDenied(upd), desc(upd)],
      ["B의 delete 영향 0행", zeroOrDenied(del), desc(del)],
      ["A의 행이 바뀌지 않고 남아 있음", after.length === 1 && after[0].content === stamp, `${after.length}행`],
    ]);
  } else record(2, "B가 A의 todo를 update/delete → 영향 0행", [["1번에서 만든 행 필요", false, "건너뜀"]]);

  // 3) 비로그인으로 todos select → 0행 / scores insert → 거부
  const anonSel = await rest("GET", "todos?select=id");
  const anonScore = await rest("POST", "scores", { body: { player_name: "rls-check-anon", score: 0 } });
  record(3, "비로그인으로 todos select / scores insert", [
    ["todos select 0행(또는 거부)", zeroOrDenied(anonSel), desc(anonSel)],
    ["scores insert 거부", !anonScore.ok, desc(anonScore)],
  ]);

  // 4) 공백만 있는 content insert → check 제약으로 거부
  const blank = await rest("POST", "todos", { token: tokenA, body: { content: "   " } });
  const blankRow = rows(blank)?.[0];
  if (blankRow) createdTodoIds.push(blankRow.id);
  record(4, '빈 content("   ") insert → 거부', [["insert 거부(check 제약 23514)", !blank.ok, desc(blank)]]);

  // 5) A가 scores insert 후 update/delete → 영향 0행
  const sIns = await rest("POST", "scores", { token: tokenA, body: { player_name: "rls-check", score: 0 } });
  const score = rows(sIns)?.[0];
  createdScore = !!score;
  if (score) {
    const sUpd = await rest("PATCH", `scores?id=eq.${score.id}`, { token: tokenA, body: { score: 1000 } });
    const sDel = await rest("DELETE", `scores?id=eq.${score.id}`, { token: tokenA });
    const sAfter = rows(await rest("GET", `scores?id=eq.${score.id}`, { token: tokenA })) ?? [];
    record(5, "A가 scores insert 후 update/delete → 영향 0행", [
      ["A의 insert 성공", true, desc(sIns)],
      ["update 영향 0행(또는 거부)", zeroOrDenied(sUpd), desc(sUpd)],
      ["delete 영향 0행(또는 거부)", zeroOrDenied(sDel), desc(sDel)],
      ["점수가 그대로 남아 있음", sAfter.length === 1 && sAfter[0].score === 0, `${sAfter.length}행`],
    ]);
  } else record(5, "A가 scores insert 후 update/delete → 영향 0행", [["A의 insert 성공", false, desc(sIns)]]);

  // 6) 비로그인으로 leaderboard select → 조회됨(최대 10행)
  const lb = await rest("GET", "leaderboard?select=player_name,best_score");
  record(6, "비로그인으로 leaderboard select → 최대 10행", [["조회 성공, 10행 이하", !!rows(lb) && rows(lb).length <= 10, desc(lb)]]);

  // 7) public 전체 테이블 rowsecurity = true — REST로 pg_tables를 볼 수 없어 SQL Editor 수동 확인.
  //    대신 비로그인 쓰기가 todos·scores 모두 거부되는지 자동 확인한다.
  const anonTodo = await rest("POST", "todos", { body: { content: "rls-check-anon" } });
  const anonScore2 = await rest("POST", "scores", { body: { player_name: "rls-check-anon", score: 0 } });
  record(7, "public 전체 테이블 rowsecurity = true (수동) + 비로그인 쓰기 거부(자동)", [
    ["비로그인 todos insert 거부", !anonTodo.ok, desc(anonTodo)],
    ["비로그인 scores insert 거부", !anonScore2.ok, desc(anonScore2)],
    ["SQL Editor에서 점검 SQL 실행 → 모든 행 true (supabase/check.sql)", true, "수동 확인 필요"],
  ], true);

  return results.some((r) => r.status === "FAIL") ? 1 : 0;
}

async function cleanup(tokenA) {
  if (createdTodoIds.length && tokenA) {
    const r = await rest("DELETE", `todos?id=in.(${createdTodoIds.join(",")})`, { token: tokenA });
    say(`[rls-check] 정리: 테스트 todo ${createdTodoIds.length}개 삭제 요청 → ${desc(r)}`);
  }
  if (createdScore) {
    say("[rls-check] 정리 안내: scores는 수정·삭제 정책이 없어(FR-016) 본인도 지울 수 없습니다. 테스트 점수(player_name = 'rls-check', 0점)가 남았습니다.");
    say("[rls-check]   지우려면 SQL Editor에서: delete from public.scores where player_name = 'rls-check';");
  }
}

let code;
try {
  code = await run();
} catch (e) {
  say(`[rls-check] FAIL — 연결 오류: ${e?.cause?.code ?? e?.name ?? "알 수 없음"}`);
  code = 1;
}
for (const r of results) {
  say(`${r.status.padEnd(6)} ${r.no}. ${r.title}`);
  for (const [label, ok, seen] of r.subs) say(`         ${ok ? "ok " : "NG "} ${label} — ${seen}`);
}
try {
  await cleanup(createdTodoIds.length ? await login(env.TEST_USER_A_EMAIL, env.TEST_USER_A_PASSWORD) : null);
} catch {
  say("[rls-check] 정리 중 연결 오류 — 테스트 todo가 남았을 수 있습니다(content가 'rls-check'로 시작).");
}
if (results.length) {
  say(`[rls-check] 7번 수동 확인: SQL Editor에서 실행 → ${CHECK_SQL} (모든 행 true)`);
  say(code === 0 ? "[rls-check] PASS — 자동 항목 모두 통과(7번 SQL 확인은 수동)" : "[rls-check] FAIL — 위 NG 항목을 확인하세요");
}
process.exit(code);
