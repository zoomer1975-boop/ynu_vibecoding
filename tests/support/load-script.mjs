// unit 게이트용: 빌드 없는 예제 script.js를 Node vm에서 불러와 순수 함수만 꺼낸다.
// 예제 규칙(ARCHITECTURE §3): 화면 연결 코드는 DOMContentLoaded 안에 있으므로 document 자리표시로 충분하다.
import { readFileSync } from "node:fs";
import vm from "node:vm";

export function loadScript(path, extraGlobals = {}) {
  const code = readFileSync(path, "utf8");
  const noop = () => {};
  const context = {
    console,
    Math,
    Date,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URLSearchParams,
    URL,
    document: { addEventListener: noop, querySelector: () => null, getElementById: () => null },
    window: { addEventListener: noop },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    ...extraGlobals,
  };
  vm.createContext(context);
  // const/let 최상위 선언도 꺼낼 수 있게 function 선언 외 이름을 globalThis로 노출
  vm.runInContext(code + "\n;globalThis.__exports = {};", context, { filename: path });
  return context;
}
