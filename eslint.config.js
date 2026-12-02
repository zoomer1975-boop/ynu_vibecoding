import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/**", "docs-site/.vitepress/cache/**", "docs-site/.vitepress/dist/**", ".venv/**"] },
  // 예제·시연 앱: 빌드 없는 브라우저 스크립트(모듈 아님). supabase는 CDN 전역, 설정값은 config.js 전역.
  {
    files: ["examples/**/*.js", "demo/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: { ...globals.browser, supabase: "readonly", SUPABASE_URL: "readonly", SUPABASE_PUBLISHABLE_KEY: "readonly" },
    },
    rules: {
      ...js.configs.recommended.rules,
      // 함수는 다른 파일(script.js)이나 테스트가 쓰므로 최상위 선언의 미사용은 허용
      "no-unused-vars": ["error", { vars: "local", args: "none" }],
      "no-redeclare": "off",
    },
  },
  // 저장소 도구·테스트(Node ESM)
  {
    files: ["tests/**/*.mjs", "supabase/**/*.mjs", "slides/**/*.mjs", "harness_setup/**/*.mjs", "curriculum/**/*.mjs", "docs-site/**/*.mjs", "*.config.{js,mjs}", "eslint.config.js"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: { ...globals.node } },
    rules: { ...js.configs.recommended.rules },
  },
];
