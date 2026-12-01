// 비상용: AI 수정이 실패했을 때 app/script.js를 정답(solution/script.js)으로 바꾼다.
import { copyFileSync } from "node:fs";

copyFileSync(new URL("../solution/script.js", import.meta.url), new URL("../app/script.js", import.meta.url));
console.log("app/script.js를 정답으로 바꿨습니다. `npm run gates`를 돌리면 전부 통과해야 합니다.");
