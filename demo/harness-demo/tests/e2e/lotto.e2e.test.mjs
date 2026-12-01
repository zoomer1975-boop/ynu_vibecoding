// e2e 게이트: 실제 http 서버로 app/을 내주고, 받은 index.html·script.js로 화면 흐름을 확인한다.
// 브라우저 대신 가짜 DOM을 쓴다(근거: harness_setup/quality_gates/e2e.md).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "../support/server.mjs";
import { createFakeDocument } from "../support/fake-dom.mjs";
import { loadScript } from "../support/load-script.mjs";

let server;
let url;
before(async () => ({ server, url } = await startServer(0)));
after(() => server.close());

async function get(path) {
  const res = await fetch(url + path);
  assert.equal(res.status, 200, `${path || "index.html"} 응답 ${res.status}`);
  return res.text();
}

// 페이지를 열고 스크립트를 실행한 뒤 HTML을 다 읽은 순간(DOMContentLoaded)까지 진행한다
async function openPage() {
  const html = await get("");
  const document = createFakeDocument(html);
  for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) loadScript(await get(src), document);
  document.dispatch("DOMContentLoaded");
  return { html, document };
}

test("첫 화면: 페이지·스타일·스크립트가 열리고 안내 문구와 뽑기 버튼이 보인다", async () => {
  const { html, document } = await openPage();
  for (const [, href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) await get(href);
  assert.match(html, /아직 뽑은 번호가 없어요/);
  assert.ok(document.getElementById("draw-button"), "번호 뽑기 버튼(#draw-button)이 없다");
  assert.ok(document.getElementById("numbers"), "결과 칸(#numbers)이 없다");
});

test("번호 뽑기를 50번 누르면 매번 겹치지 않는 공 6개가 오름차순으로 보인다", async () => {
  const { document } = await openPage();
  const button = document.getElementById("draw-button");
  const box = document.getElementById("numbers");
  for (let i = 1; i <= 50; i++) {
    button.click();
    const balls = box.children.filter((el) => el.className.split(" ").includes("ball"));
    const numbers = balls.map((b) => Number(b.textContent));
    assert.equal(balls.length, 6, `${i}번째 클릭: 공이 ${balls.length}개`);
    assert.equal(new Set(numbers).size, 6, `${i}번째 클릭: [${numbers.join(", ")}]에 겹치는 숫자`);
    assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b), `${i}번째 클릭: 정렬 안 됨`);
    assert.ok(numbers.every((n) => n >= 1 && n <= 45), `${i}번째 클릭: 범위 밖 숫자`);
  }
});

test("없는 주소는 404로 답한다(서버가 실제 파일만 내주는지 확인)", async () => {
  const res = await fetch(url + "nope.js");
  assert.equal(res.status, 404);
});
