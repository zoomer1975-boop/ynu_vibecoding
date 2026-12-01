// 게이트를 lint → unit → e2e 순서로 돌린다. 앞 게이트가 실패하면 뒤 게이트는 열지 않는다.
// 테스트가 0건이면 종료 코드가 0이어도 통과로 세지 않는다.
import { spawnSync } from "node:child_process";

const GATES = ["lint", "unit", "e2e"];
const started = Date.now();

for (const [i, gate] of GATES.entries()) {
  console.log(`\n===== [${i + 1}/${GATES.length}] ${gate} 게이트 =====`);
  const r = spawnSync(`npm run --silent ${gate}`, { shell: true, encoding: "utf8" });
  const out = (r.stdout ?? "") + (r.stderr ?? "");
  process.stdout.write(out);
  const zeroTests = gate !== "lint" && !/^[#ℹ] pass [1-9]/m.test(out);
  if (r.status !== 0 || zeroTests) {
    const why = r.status !== 0 ? `종료 코드 ${r.status}` : "실행된 테스트 0건";
    const rest = GATES.slice(i + 1);
    console.log(`\n✗ ${gate} 게이트 FAIL (${why})${rest.length ? ` → ${rest.join(", ")} 게이트는 열지 않음` : ""}`);
    process.exit(1);
  }
  console.log(`✓ ${gate} 게이트 PASS`);
}
console.log(`\n✓ 게이트 ${GATES.length}개 모두 PASS (${((Date.now() - started) / 1000).toFixed(1)}초)`);
