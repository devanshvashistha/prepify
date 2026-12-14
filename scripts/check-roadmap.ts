import assert from "node:assert/strict";
import { buildPlan, explain, nextStep } from "../src/lib/roadmap";
import { compare } from "../src/lib/gaps";
import type { Topic } from "../src/server/repositories/courses";

function topic(id: string, requires: string[], difficulty: "EASY" | "MEDIUM" | "HARD" | null, done = false): Topic {
  const item = { done, saved: false, revised: false, revision: 1, title: id };
  return { id, title: id, requires, complete: done, count: Number(done), total: 1, blocked: false, items: [
    { ...item, id: id + "-lesson", kind: "LESSON", url: null, difficulty: null },
    { ...item, id: id + "-problem", kind: "PROBLEM", url: "https://example.org/" + id, difficulty },
  ] };
}
const course = [topic("advanced", ["left", "right"], "HARD"), topic("left", ["root"], "MEDIUM"),
  topic("right", ["root"], "MEDIUM"), topic("root", [], "EASY"), topic("other", [], null)];
const plan = (dsa: number | null, consistency: number | null, depth: number | null, breadth: number | null, topics = course) =>
  buildPlan("test", "Test", compare({
    dsa: { score: dsa }, consistency: { score: consistency }, depth: { score: depth }, breadth: { score: breadth },
  }, { dsa: 70, consistency: 70, depth: 70, breadth: 70 }), topics);
const depth = plan(80, 80, 20, 80);
assert.deepEqual(depth.steps.map(t => t.id), ["root", "left", "right", "advanced"]);
assert.equal(nextStep(depth)?.id, "root");
assert.ok(depth.steps.slice(1).every(t => t.blocked));
assert.deepEqual(depth, plan(81, 80, 25, 80));
assert.deepEqual(plan(80, 20, 80, 80).steps.map(t => t.id), ["root"]);
assert.equal(plan(null, null, null, 20).steps.length, 5);
assert.ok(plan(20, 20, 20, 20).steps.every(t => t.key === "dsa" && t.priority === 1));
assert.equal(plan(80, 80, 80, 80).steps.length, 0);
assert.equal(plan(null, null, null, null).unknown.length, 4);
const broken = plan(10, 80, 80, 80, [
  topic("a", ["b"], null), topic("b", ["a"], null), topic("c", ["b"], null),
  topic("d", ["missing"], null), topic("valid", [], null),
]);
assert.deepEqual(broken.unavailable, ["a", "b", "c", "d"]);
assert.equal(nextStep(broken)?.id, "valid");
const complete = plan(80, 80, 20, 80, [...course.slice(0, 3), topic("root", [], "EASY", true)]);
assert.equal(nextStep(complete)?.id, "left");
assert.equal(complete.steps.at(-1)?.blocked, true);
assert.ok(explain(complete, depth).some(line => line.includes("Waiting")));
assert.ok(explain(depth, plan(80, 20, 80, 80)).some(line => line.includes("removed")));
assert.ok(explain(plan(50, 80, 30, 80), plan(20, 80, 30, 80)).some(line => line.includes("Priority")));
assert.deepEqual(plan(80, 80, 20, 80, []).missing, ["depth"]);
console.log("Roadmap profiles, priorities, prerequisites, eligibility and changes passed.");
