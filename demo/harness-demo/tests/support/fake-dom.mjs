// e2e용 아주 작은 가짜 화면(DOM). 실제 index.html에 있는 id 요소만 만들고,
// 앱이 쓰는 기능(getElementById, createElement, appendChild, 클릭)만 흉내 낸다.
class FakeElement {
  constructor(tagName, attrs = {}) {
    this.tagName = tagName.toUpperCase();
    this.id = attrs.id ?? "";
    this.className = attrs.class ?? "";
    this.disabled = "disabled" in attrs;
    this.children = [];
    this.text = "";
    this.listeners = {};
  }
  appendChild(child) {
    this.children.push(child);
    return child;
  }
  set innerHTML(value) {
    if (value !== "") throw new Error("가짜 DOM은 innerHTML 비우기('')만 지원한다");
    this.children = [];
    this.text = "";
  }
  set textContent(value) {
    this.children = [];
    this.text = String(value);
  }
  get textContent() {
    return this.children.length ? this.children.map((c) => c.textContent).join(" ") : this.text;
  }
  addEventListener(type, fn) {
    (this.listeners[type] ??= []).push(fn);
  }
  dispatch(type) {
    for (const fn of this.listeners[type] ?? []) fn({ type, target: this });
  }
  click() {
    if (!this.disabled) this.dispatch("click");
  }
}

// html 문자열에서 id가 있는 태그를 찾아 가짜 요소로 만든다
export function createFakeDocument(html) {
  const byId = new Map();
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/gi)) {
    const attrs = Object.fromEntries([...m[2].matchAll(/([a-z-]+)(?:="([^"]*)")?/gi)].map((a) => [a[1], a[2] ?? ""]));
    if (attrs.id) byId.set(attrs.id, new FakeElement(m[1], attrs));
  }
  const doc = new FakeElement("#document");
  doc.getElementById = (id) => byId.get(id) ?? null;
  doc.createElement = (tag) => new FakeElement(tag);
  return doc;
}
