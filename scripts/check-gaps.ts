import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compare } from "../src/lib/gaps";
import { targets } from "../src/validation/benchmarks";

const sql = readFileSync("prisma/migrations/20261214220000_benchmarks/migration.sql", "utf8");
const [service, product, core] = [...sql.matchAll(/'(\{"dsa".*?\})'/g)].map(m => targets.parse(JSON.parse(m[1])));
const scores = { dsa: { score: 70 }, consistency: { score: 60 }, depth: { score: 65 }, breadth: { score: 75 } };
const copy = structuredClone(scores);
const a = compare(scores, product);
assert.deepEqual(a.map(r => [r.key, r.gap, r.priority]), [
  ["dsa", 15, 1], ["consistency", 15, 1], ["depth", 15, 1], ["breadth", 0, null],
]);
assert.deepEqual(compare(scores, service).map(r => r.gap), [10, -10, -10, -15]);
assert.equal(compare(scores, core).filter(r => r.priority).length, 0);
assert.deepEqual(scores, copy);
const mixed = compare({ ...scores, breadth: { score: null }, depth: { score: 70.01 } }, { ...product, breadth: 0 });
assert.deepEqual(mixed.map(r => [r.gap, r.priority]), [[15,1], [15,1], [9.99,3], [null,null]]);
assert.equal(compare({ ...scores, depth: { score: 0 } }, product)[0].gap, 80);
for (const dsa of [-1, 101, null, "60", undefined, 0.001, NaN]) {
  assert.equal(targets.safeParse({ ...product, dsa }).success, false);
}
assert.equal(targets.safeParse({ ...product, extra: 5 }).success, false);
assert.ok(targets.safeParse({ ...product, dsa: 0, consistency: 100, depth: 50.01 }).success);
console.log("Gap signs, missing evidence, goal switches, ties, precision and target validation passed.");
