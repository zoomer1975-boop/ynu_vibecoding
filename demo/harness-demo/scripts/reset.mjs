// 시연 리셋: app/script.js를 의도된 결함이 있는 처음 상태로 되돌린다.
import { copyFileSync } from "node:fs";

copyFileSync(new URL("defect/script.js", import.meta.url), new URL("../app/script.js", import.meta.url));
console.log("app/script.js를 결함 상태로 되돌렸습니다. `npm run gates`를 돌리면 unit 게이트가 실패해야 합니다.");
