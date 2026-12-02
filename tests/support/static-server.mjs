// e2e용 정적 서버(의존성 없음). 저장소 루트를 http로 서비스한다(수강생 Live Server와 같은 환경).
// 사용: node tests/support/static-server.mjs [port]
// 상태 확인: GET /__health → "ok <루트 경로>"
// 테스트 제어(로컬 e2e 전용, 저장소 파일은 바꾸지 않음):
//   GET /__mode?config=original|mock      config.js 응답을 원본 그대로 / 가짜 Supabase 주소로 바꿈
//   GET /__mode?config=real               config.js 응답을 실제 강사 Supabase 값으로 바꿈(e2e:db 전용, phase-03-task-04)
//                                         값은 run-e2e.mjs가 넘긴 환경 변수 E2E_SUPABASE_URL·E2E_SUPABASE_PUBLISHABLE_KEY. 없으면 500
//   GET /__mode?supabase=ok|fail          가짜 Supabase 응답을 정상 / 500 오류로
//   GET /__requests                       가짜 Supabase가 받은 요청 목록(JSON)
//   GET /__reset                          모드와 요청 기록 초기화
//   /__mock-supabase/*                    가짜 Supabase(아래 경로 외 기본 응답: 200 []). 모든 요청을 /__requests에 기록한다.
// 가짜 Supabase 확장(phase-03-task-02, supabase-js v2가 실제로 부르는 경로만 흉내):
//   GET  /auth/v1/authorize?provider=…    로그인 이동 대상. 실제 Google로 나가지 않고 "가짜 로그인 화면" HTML(200)을 돌려준다
//   GET  /auth/v1/user                    Authorization: Bearer가 있으면 가짜 사용자(MOCK_USER), 없으면 401
//   POST /auth/v1/logout                  204(세션 정리는 브라우저 쪽 supabase-js가 한다)
//   /rest/v1/todos                        메모리 저장소(/__reset 때 비움). user_id는 MOCK_USER.id로 채운다
//     GET     → 행 전체(created_at·id 순)        POST   → 본문(객체 또는 배열)을 추가하고 추가된 행 배열
//     PATCH   → ?id=eq.N 행의 값을 바꾸고 바뀐 행 배열     DELETE → ?id=eq.N 행을 지우고 지운 행 배열
//   supabase=fail 모드는 /auth/v1/* 를 뺀 모든 가짜 Supabase 요청에 500을 준다(DB 저장 실패 흉내. 로그인 상태는 유지)
//   로그인 상태 흉내: 테스트가 localStorage["sb-127-auth-token"]에 세션 JSON을 심는다(tests/e2e/todo-db.ego.mjs 참고)
// 가짜 Supabase 확장(phase-03-task-03, 두더지 랭킹):
//   /rest/v1/scores                       메모리 저장소(/__reset 때 비움)
//     GET  → 행 전체          POST → 본문(객체 또는 배열)을 추가. user_id는 MOCK_USER.id, 201 + 추가된 행 배열
//     POST를 공개 키(Bearer mock-publishable-key, 비로그인)로 보내면 401(RLS "본인 추가" 정책 흉내, 저장하지 않음)
//   GET  /rest/v1/leaderboard             scores에서 사용자별 최고 점수 상위 10개 [{ player_name, best_score }], best_score 내림차순
// 가짜 Supabase 확장(phase-04-task-03, 종합 제작 롤링페이퍼):
//   /rest/v1/messages                     메모리 저장소(/__reset 때 비움)
//     GET    → 행 전체, created_at 내림차순(같으면 id 내림차순)
//     POST   → 본문(객체 또는 배열)을 추가. user_id는 MOCK_USER.id, 201 + 추가된 행 배열
//              공개 키(Bearer mock-publishable-key, 비로그인)로 보내면 401(RLS "본인 추가" 정책 흉내, 저장하지 않음)
//     DELETE → ?id=eq.N 행 중 user_id가 MOCK_USER.id인 것만 지우고 지운 행 배열(남의 행은 그대로, 200 [] = RLS "본인 삭제" 흉내)
//   GET /__seed?table=messages&user_id=…&author_name=…&content=…&color=…
//                                         테스트 전용: 다른 사람 쪽지를 미리 심는다(요청 기록에는 남기지 않음). 심은 행을 돌려준다
//                                         user_id 기본값은 다른 사용자(OTHER_USER_ID), color 기본값 yellow
// 가짜 Supabase 확장(phase-04-task-04, 종합 제작 퀴즈 랭킹):
//   /rest/v1/quiz_scores                  메모리 저장소(/__reset 때 비움)
//     GET  → 행 전체          POST → 본문(객체 또는 배열)을 추가. user_id는 MOCK_USER.id, 201 + 추가된 행 배열
//     POST를 공개 키(Bearer mock-publishable-key, 비로그인)로 보내면 401(RLS "본인 추가" 정책 흉내, 저장하지 않음). 수정·삭제는 405
//   GET  /rest/v1/quiz_leaderboard        quiz_scores에서 (quiz_id, user_id, player_name)별 최고 점수 [{ quiz_id, player_name, best_score }]
//                                         ?quiz_id=eq.X 로 거르고, best_score 내림차순, ?limit=N 개(기본 전부)
//   GET /__seed?table=quiz_scores&user_id=…&quiz_id=…&player_name=…&score=…
//                                         테스트 전용: 다른 사람 점수를 미리 심는다(요청 기록에는 남기지 않음). 심은 행을 돌려준다
//                                         user_id 기본값은 OTHER_USER_ID, quiz_id 기본값 vibe-basics
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, normalize, extname } from "node:path";

const ROOT = process.cwd();
const PORT = Number(process.argv[2] || process.env.E2E_PORT || 4173);
const BASE = `http://127.0.0.1:${PORT}`;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".ico": "image/x-icon" };

let mode = { config: "original", supabase: "ok" };
let requests = [];
let todos = []; // 가짜 Supabase의 todos 테이블(메모리)
let nextTodoId = 1;
let scores = []; // 가짜 Supabase의 scores 테이블(메모리)
let nextScoreId = 1;
let messages = []; // 가짜 Supabase의 messages 테이블(메모리)
let nextMessageId = 1;
let quizScores = []; // 가짜 Supabase의 quiz_scores 테이블(메모리)
let nextQuizScoreId = 1;
const OTHER_USER_ID = "00000000-0000-4000-8000-000000000002";
const MOCK_USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "student@example.com", user_metadata: { full_name: "김영남" } };

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.setHeader("access-control-allow-origin", "*");
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks).toString("utf8");
}

// 가짜 Supabase 응답(경로 목록은 파일 상단 주석)
function mockSupabase(req, res, sub, params, body) {
  if (sub === "/auth/v1/authorize") {
    res.setHeader("content-type", TYPES[".html"]);
    return res.end(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>가짜 로그인</title></head><body><p id="mock-authorize">가짜 로그인 화면(provider=${params.get("provider") === "google" ? "google" : "기타"})</p></body></html>`);
  }
  if (sub === "/auth/v1/user") {
    return /^Bearer .+/.test(req.headers.authorization || "") ? json(res, 200, MOCK_USER) : json(res, 401, { message: "no session" });
  }
  if (sub.startsWith("/auth/v1/logout")) { res.statusCode = 204; return res.end(); }
  if (mode.supabase === "fail") return json(res, 500, { message: "mock failure" });
  if (sub === "/rest/v1/scores") return mockScores(req, res, body);
  if (sub === "/rest/v1/messages") return mockMessages(req, res, params, body);
  if (sub === "/rest/v1/quiz_scores") return mockQuizScores(req, res, body);
  if (sub === "/rest/v1/quiz_leaderboard") return req.method === "GET" ? json(res, 200, quizLeaderboard(params)) : json(res, 405, { message: "view is read-only" });
  if (sub === "/rest/v1/leaderboard") return req.method === "GET" ? json(res, 200, leaderboard()) : json(res, 405, { message: "view is read-only" });
  if (sub !== "/rest/v1/todos") return json(res, 200, []);
  const idMatch = /^eq\.(\d+)$/.exec(params.get("id") || "");
  const targetId = idMatch ? Number(idMatch[1]) : null;
  const parsed = body ? JSON.parse(body) : null;
  if (req.method === "GET") return json(res, 200, todos);
  if (req.method === "POST") {
    const added = (Array.isArray(parsed) ? parsed : [parsed]).map((row) => ({ id: nextTodoId++, user_id: MOCK_USER.id, content: row.content, done: row.done ?? false, created_at: new Date().toISOString() }));
    todos.push(...added);
    return json(res, 201, added);
  }
  if (req.method === "PATCH") {
    const changed = todos.filter((t) => t.id === targetId);
    for (const t of changed) Object.assign(t, parsed);
    return json(res, 200, changed);
  }
  if (req.method === "DELETE") {
    const removed = todos.filter((t) => t.id === targetId);
    todos = todos.filter((t) => t.id !== targetId);
    return json(res, 200, removed);
  }
  return json(res, 200, []);
}

// scores: 누구나 조회, 로그인한 사람만 추가(수정·삭제 경로는 없음 = 스키마의 정책과 같음)
function mockScores(req, res, body) {
  if (req.method === "GET") return json(res, 200, scores);
  if (req.method !== "POST") return json(res, 405, { message: "not allowed" });
  if ((req.headers.authorization || "") === "Bearer mock-publishable-key") return json(res, 401, { code: "42501", message: 'new row violates row-level security policy for table "scores"' });
  const parsed = body ? JSON.parse(body) : null;
  const added = (Array.isArray(parsed) ? parsed : [parsed]).map((row) => ({ id: nextScoreId++, user_id: MOCK_USER.id, player_name: row.player_name, score: row.score, created_at: new Date().toISOString() }));
  scores.push(...added);
  return json(res, 201, added);
}

// messages: 로그인한 사람 조회, 본인으로만 추가, 본인 것만 삭제(수정 경로 없음 = capstone.sql의 정책과 같음)
function addMessage(row, userId) {
  const added = { id: nextMessageId++, user_id: userId, author_name: row.author_name, content: row.content, color: row.color ?? "yellow", created_at: new Date().toISOString() };
  messages.push(added);
  return added;
}

function mockMessages(req, res, params, body) {
  if (req.method === "GET") return json(res, 200, [...messages].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id));
  if (req.method === "POST") {
    if ((req.headers.authorization || "") === "Bearer mock-publishable-key") return json(res, 401, { code: "42501", message: 'new row violates row-level security policy for table "messages"' });
    const parsed = body ? JSON.parse(body) : null;
    return json(res, 201, (Array.isArray(parsed) ? parsed : [parsed]).map((row) => addMessage(row, MOCK_USER.id)));
  }
  if (req.method === "DELETE") {
    const idMatch = /^eq\.(\d+)$/.exec(params.get("id") || "");
    const removed = messages.filter((m) => idMatch && m.id === Number(idMatch[1]) && m.user_id === MOCK_USER.id);
    messages = messages.filter((m) => !removed.includes(m));
    return json(res, 200, removed);
  }
  return json(res, 405, { message: "not allowed" });
}

// quiz_scores: 누구나 조회, 로그인한 사람만 본인으로 추가(수정·삭제 경로 없음 = capstone.sql의 정책과 같음)
function addQuizScore(row, userId) {
  const added = { id: nextQuizScoreId++, user_id: userId, quiz_id: row.quiz_id ?? "vibe-basics", player_name: row.player_name, score: Number(row.score), created_at: new Date().toISOString() };
  quizScores.push(added);
  return added;
}

function mockQuizScores(req, res, body) {
  if (req.method === "GET") return json(res, 200, quizScores);
  if (req.method !== "POST") return json(res, 405, { message: "not allowed" });
  if ((req.headers.authorization || "") === "Bearer mock-publishable-key") return json(res, 401, { code: "42501", message: 'new row violates row-level security policy for table "quiz_scores"' });
  const parsed = body ? JSON.parse(body) : null;
  return json(res, 201, (Array.isArray(parsed) ? parsed : [parsed]).map((row) => addQuizScore(row, MOCK_USER.id)));
}

// quiz_leaderboard 뷰 흉내: (quiz_id, user_id, player_name)별 최고 점수. ?quiz_id=eq.X 거르기, 내림차순, ?limit=N
function quizLeaderboard(params) {
  const quizMatch = /^eq\.(.+)$/.exec(params.get("quiz_id") || "");
  const best = new Map();
  for (const s of quizScores) {
    if (quizMatch && s.quiz_id !== quizMatch[1]) continue;
    const key = `${s.quiz_id}|${s.user_id}|${s.player_name}`;
    if (!best.has(key) || best.get(key).best_score < s.score) best.set(key, { quiz_id: s.quiz_id, player_name: s.player_name, best_score: s.score });
  }
  const limit = Number(params.get("limit")) || Infinity;
  return [...best.values()].sort((a, b) => b.best_score - a.best_score).slice(0, limit);
}

// leaderboard 뷰 흉내: (user_id, player_name)별 최고 점수, 내림차순 상위 10
function leaderboard() {
  const best = new Map();
  for (const s of scores) {
    const key = `${s.user_id}|${s.player_name}`;
    if (!best.has(key) || best.get(key).best_score < s.score) best.set(key, { player_name: s.player_name, best_score: s.score });
  }
  return [...best.values()].sort((a, b) => b.best_score - a.best_score).slice(0, 10);
}

createServer(async (req, res) => {
  const url = new URL(req.url, BASE);
  const path = url.pathname;
  if (path === "/__health") return res.end(`ok ${ROOT}`);
  if (path === "/__reset") { mode = { config: "original", supabase: "ok" }; requests = []; todos = []; nextTodoId = 1; scores = []; nextScoreId = 1; messages = []; nextMessageId = 1; quizScores = []; nextQuizScoreId = 1; return json(res, 200, mode); }
  if (path === "/__seed") {
    const q = Object.fromEntries(url.searchParams);
    if (q.table === "messages") return json(res, 200, addMessage(q, q.user_id || OTHER_USER_ID));
    if (q.table === "quiz_scores") return json(res, 200, addQuizScore(q, q.user_id || OTHER_USER_ID));
    return json(res, 400, { message: "table=messages 또는 table=quiz_scores만 지원" });
  }
  if (path === "/__mode") {
    for (const k of ["config", "supabase"]) if (url.searchParams.has(k)) mode[k] = url.searchParams.get(k);
    return json(res, 200, mode);
  }
  if (path === "/__requests") return json(res, 200, requests);
  if (path.startsWith("/__mock-supabase/")) {
    if (req.method === "OPTIONS") {
      res.writeHead(204, { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" });
      return res.end();
    }
    const sub = path.slice("/__mock-supabase".length);
    const body = await readBody(req);
    requests.push({ method: req.method, path: sub, query: url.search, body });
    return mockSupabase(req, res, sub, url.searchParams, body);
  }
  if (mode.config === "mock" && path.endsWith("/config.js")) {
    res.setHeader("content-type", TYPES[".js"]);
    return res.end(`const SUPABASE_URL = "${BASE}/__mock-supabase";\nconst SUPABASE_PUBLISHABLE_KEY = "mock-publishable-key";\n`);
  }
  if (mode.config === "real" && path.endsWith("/config.js")) {
    const { E2E_SUPABASE_URL: realUrl, E2E_SUPABASE_PUBLISHABLE_KEY: realKey } = process.env;
    if (!realUrl || !realKey) return json(res, 500, { message: "E2E_SUPABASE_URL·E2E_SUPABASE_PUBLISHABLE_KEY 없음(e2e:db로 실행)" });
    res.setHeader("content-type", TYPES[".js"]);
    res.setHeader("cache-control", "no-store");
    return res.end(`const SUPABASE_URL = ${JSON.stringify(realUrl)};\nconst SUPABASE_PUBLISHABLE_KEY = ${JSON.stringify(realKey)};\n`);
  }
  let p = normalize(join(ROOT, decodeURIComponent(path)));
  if (!p.startsWith(ROOT) || /[\\/](\.env\.local|\.git|node_modules)([\\/]|$)/.test(p)) { res.statusCode = 403; return res.end(); }
  try {
    if ((await stat(p)).isDirectory()) p = join(p, "index.html");
    const body = await readFile(p);
    res.setHeader("content-type", TYPES[extname(p).toLowerCase()] || "application/octet-stream");
    res.setHeader("cache-control", "no-store");
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end("not found");
  }
}).listen(PORT, "127.0.0.1", () => console.log(`static-server ${BASE} root=${ROOT}`));
