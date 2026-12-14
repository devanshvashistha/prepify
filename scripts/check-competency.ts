import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluate, type Evidence } from "../src/lib/competency";
import { dimensions, rubric } from "../src/validation/scoring";
import { targets } from "../src/validation/benchmarks";
import { compare } from "../src/lib/gaps";
import { buildPlan } from "../src/lib/roadmap";
import type { Topic } from "../src/server/repositories/courses";

const migration = readFileSync("prisma/migrations/20261214210000_competency/migration.sql", "utf8");
const config = rubric.parse(JSON.parse(migration.match(/VALUES \(1, 1, '([^']+)'/)![1]));
const at = new Date("2026-12-14T12:00:00Z");
const ago = (days: number) => new Date(+at - days * 86400000).toISOString();
const topics = ["Arrays", "Graphs", "Trees", "Stacks", "Queues", "Recursion",
  "Sliding Window", "DP", "Sorting", "Binary Search", "Heaps", "Hashing"];
const make = (count: number) => Array.from({ length: count }, (_, i): Evidence => ({
  eventId: String(i), profileId: "test", platform: "LEETCODE", source: "FEED",
  problemId: String(i), outcome: "SOLVED", topics: [topics[i % topics.length]],
  difficulty: (["EASY", "MEDIUM", "HARD"] as const)[i % 3],
  occurredAt: ago(i % 14), retrievedAt: at.toISOString(),
}));
function run(name: string, events: Evidence[]) {
  const output = evaluate(events, config, at);
  const replay = JSON.parse(JSON.stringify({ events, config, at }));
  assert.deepEqual(evaluate(replay.events, replay.config, new Date(replay.at)), output);
  assert.deepEqual(evaluate([...events].reverse(), config, at), output);
  console.log(name, dimensions.map(key => output.scores[key].score ?? "N/A").join(" / "));
  return output.scores;
}
const base = make(30);
const balanced = run("Balanced", base);
assert.deepEqual(dimensions.map(key => balanced[key].score), [88.5, 100, 65.5, 100]);
const stricter = evaluate(base, { ...config, minimum: 31 }, at);
for (const key of dimensions) assert.equal(stricter.scores[key].score, null);
const repeated = base.map(e => ({ ...e, eventId: "retry-" + e.eventId, outcome: "ATTEMPTED" as const }));
assert.deepEqual(run("Repeated attempts", [...base, ...repeated]), balanced);
for (const key of dimensions) {
  const score = balanced[key].score;
  assert.ok(score !== null && score >= 0 && score <= 100);
}
assert.equal(balanced.breadth.score, 100);
assert.equal(balanced.consistency.score, 100);
const narrow = run("Narrow", make(60).map(e => ({ ...e, topics: ["Array"] })));
assert.ok(narrow.breadth.score! < balanced.breadth.score!);
assert.ok(narrow.dsa.score! < balanced.dsa.score!);
const sparse = run("Low frequency", base.map(e => ({ ...e, occurredAt: ago(0) })));
assert.ok(sparse.consistency.score! < balanced.consistency.score!);
const easy = run("Easy", base.map(e => ({ ...e, difficulty: "EASY" })));
assert.ok(easy.depth.score! < balanced.depth.score!);
const partialPlatforms = { LEETCODE: base, HACKERRANK: [], CODECHEF: [], GEEKSFORGEEKS: [] };
assert.deepEqual(run("Single platform", Object.values(partialPlatforms).flat()), balanced);
const stale = run("Stale", base.map(e => ({ ...e, occurredAt: ago(40) })));
assert.equal(stale.consistency.score, null);
assert.equal(stale.depth.score, balanced.depth.score);
assert.equal(stale.dsa.components[2].value, 0);
const missing = run("Missing dates and difficulty", base.map(e => ({ ...e, occurredAt: null, difficulty: null })));
assert.equal(missing.consistency.score, null);
assert.equal(missing.depth.score, null);
assert.equal(missing.dsa.components[0].effective, 0.5);
assert.equal(missing.dsa.components[3].effective, 0.5);
assert.equal(missing.dsa.score, 100);
const noTopics = run("Missing topics", base.map(e => ({ ...e, topics: [] })));
assert.equal(noTopics.breadth.score, null);
assert.equal(noTopics.dsa.score, null);
for (const goal of ["product-sde", "service-sde", "core-analyst"]) {
  assert.deepEqual(run(goal, base.map(e => ({ ...e, goal }))), balanced);
}
for (const set of [[], make(2), base.map(e => ({ ...e, outcome: null }))]) {
  const scores = run("Insufficient", set);
  for (const key of dimensions) assert.equal(scores[key].score, null);
}
const attempted = run("Recent attempts only", base.map(e => ({ ...e, outcome: "ATTEMPTED" })));
assert.equal(attempted.dsa.components[0].value, 0);
assert.equal(attempted.dsa.components[3].value, 0);
assert.equal(attempted.dsa.score, 14.29);
assert.equal(run("Observed zero", base.map(e => ({ ...e, outcome: "ATTEMPTED", occurredAt: ago(40) }))).dsa.score, 0);
assert.deepEqual(run("Duplicates", base.concat(base)), balanced);
const other = { ...base[0], platform: "CODECHEF" as const };
assert.equal(evaluate([...base, other], config, at).quality.problems, 31);
assert.deepEqual(run("Feed priority", [...base, { ...base[0], source: "FILE", difficulty: "HARD" }]), balanced);
const changed = rubric.parse({ ...config, weights: { ...config.weights, depth: [0, 100, 0, 0] } });
assert.notEqual(evaluate(base, changed, at).scores.depth.score, balanced.depth.score);
assert.ok(!rubric.safeParse({ ...config, dayTarget: 40 }).success);
assert.ok(!rubric.safeParse({ ...config, weights: { ...config.weights, dsa: [10, 20, 20, 10] } }).success);
assert.equal(evaluate(make(3).map(e => ({ ...e, occurredAt: ago(28) })), config, at).scores.consistency.score, null);
assert.equal(evaluate(make(3).map(e => ({ ...e, occurredAt: ago(27) })), config, at).scores.consistency.count, 3);
const later = evaluate(base, config, new Date(+at + 35 * 86400000));
assert.equal(later.scores.consistency.score, null);
assert.equal(later.scores.depth.score, balanced.depth.score);
// Exercise the score → gap → recommendation boundary with the original benchmarks.
const sql = readFileSync("prisma/migrations/20261214220000_benchmarks/migration.sql", "utf8");
const [service, product] = [...sql.matchAll(/'(\{"dsa".*?\})'/g)].map(m => targets.parse(JSON.parse(m[1])));
const catalog: Topic[] = (["EASY", "HARD"] as const).map(difficulty => ({
  id: difficulty, title: difficulty, complete: false, blocked: false, requires: [], count: 0, total: 1,
  items: [{ id: difficulty, kind: "PROBLEM", difficulty, url: null, title: difficulty,
    done: false, saved: false, revised: false, revision: 1 }],
}));
function recommend(scores: typeof balanced, goal = product) {
  const rows = compare(scores, goal);
  const plan = buildPlan("fixture", "Fixture", rows, catalog);
  assert.deepEqual(plan.unknown, dimensions.filter(key => scores[key].score === null));
  assert.ok(plan.priorities.every(([key]) => scores[key].score !== null));
  return plan;
}
assert.equal(recommend(narrow).steps[0].key, "breadth");
assert.equal(recommend(sparse).steps[0].key, "consistency");
assert.equal(recommend(easy).steps[0].id, "HARD");
assert.equal(recommend(balanced, service).steps.length, 0);
assert.equal(recommend(balanced).steps[0].key, "depth");
assert.deepEqual(recommend(evaluate(Object.values(partialPlatforms).flat(), config, at).scores), recommend(balanced));
assert.deepEqual(recommend(stale).unknown, ["consistency"]);
assert.equal(recommend(missing).priorities.length, 0);
assert.deepEqual(recommend(noTopics).unknown, ["dsa", "breadth"]);
console.log("All synthetic scoring and recommendation checks passed.");
