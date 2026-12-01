// 사람이 브라우저로 볼 때: `npm start` (기본 4300번 포트, 다른 포트는 `npm start -- 4301`)
import { startServer } from "../tests/support/server.mjs";

const port = Number(process.argv[2] ?? 4300);
try {
  const { url } = await startServer(port);
  console.log(`${url} 에서 열렸습니다. 끄려면 Ctrl+C`);
} catch (e) {
  if (e.code !== "EADDRINUSE") throw e;
  console.error(`${port}번 포트를 이미 다른 프로그램이 쓰고 있습니다. 다른 번호로: npm start -- ${port + 1}`);
  process.exit(1);
}
