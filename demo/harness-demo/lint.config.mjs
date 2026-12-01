// lint 게이트 설정. 이름을 eslint.config.*로 두지 않는 이유: 상위 저장소의 lint가 이 폴더 파일을 검사할 때
// 이 설정(과 아직 설치 안 됐을 수 있는 node_modules)을 찾아 쓰지 않게 하려고. package.json의 lint가 -c로 지정한다.
import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/**"] },
  // 브라우저 스크립트(빌드 없음, 모듈 아님)
  {
    files: ["**/*.js"],
    languageOptions: { ecmaVersion: 2022, sourceType: "script", globals: { ...globals.browser } },
    rules: {
      ...js.configs.recommended.rules,
      // drawLotto 같은 최상위 함수는 테스트가 불러 쓰므로 최상위 선언의 미사용은 허용
      "no-unused-vars": ["error", { vars: "local", args: "none" }],
    },
  },
  // 테스트·도구(Node ESM)
  {
    files: ["**/*.mjs"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: { ...globals.node } },
    rules: { ...js.configs.recommended.rules },
  },
];
