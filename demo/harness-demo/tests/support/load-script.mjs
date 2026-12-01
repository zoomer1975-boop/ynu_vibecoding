// 빌드 없는 브라우저 스크립트를 Node vm에 불러와 최상위 함수(drawLotto 등)를 꺼내 쓴다.
import { readFileSync } from "node:fs";
import vm from "node:vm";

export function loadScript(source, document = { addEventListener() {} }) {
  const context = vm.createContext({ document, Math, console });
  vm.runInContext(source, context);
  return context;
}

export function loadAppScript() {
  return loadScript(readFileSync(new URL("../../app/script.js", import.meta.url), "utf8"));
}
