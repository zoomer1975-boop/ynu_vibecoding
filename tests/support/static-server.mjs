// e2e용 정적 서버(의존성 없음). 저장소 루트를 http로 서비스한다(수강생 Live Server와 같은 환경).
// 사용: node tests/support/static-server.mjs [port]
// 상태 확인: GET /__health → "ok <루트 경로>"
// 테스트 제어(로컬 e2e 전용, 저장소 파일은 바꾸지 않음):
//   GET /__mode?config=original|mock      config.js 응답을 원본 그대로 / 가짜 Supabase 주소로 바꿈
//   GET /__mode?supabase=ok|fail          가짜 Supabase 응답을 정상 / 500 오류로
//   GET /__requests                       가짜 Supabase가 받은 요청 목록(JSON)
//   GET /__reset                          모드와 요청 기록 초기화
//   /__mock-supabase/*                    가짜 Supabase(기본 응답: 200 []). 상세 응답은 예제 태스크에서 확장
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, normalize, extname } from "node:path";

const ROOT = process.cwd();
const PORT = Number(process.argv[2] || process.env.E2E_PORT || 4173);
const BASE = `http://127.0.0.1:${PORT}`;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".ico": "image/x-icon" };

let mode = { config: "original", supabase: "ok" };
let requests = [];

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

createServer(async (req, res) => {
  const url = new URL(req.url, BASE);
  const path = url.pathname;
  if (path === "/__health") return res.end(`ok ${ROOT}`);
  if (path === "/__reset") { mode = { config: "original", supabase: "ok" }; requests = []; return json(res, 200, mode); }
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
    requests.push({ method: req.method, path: path.slice("/__mock-supabase".length), query: url.search, body: await readBody(req) });
    return mode.supabase === "fail" ? json(res, 500, { message: "mock failure" }) : json(res, 200, []);
  }
  if (mode.config === "mock" && path.endsWith("/config.js")) {
    res.setHeader("content-type", TYPES[".js"]);
    return res.end(`const SUPABASE_URL = "${BASE}/__mock-supabase";\nconst SUPABASE_ANON_KEY = "mock-anon-key";\n`);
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
