import assert from "node:assert/strict";
import { weekStart, jobResult } from "../src/lib/schedule";
import { community, review } from "../src/validation/community";

const monday = new Date("2026-12-14T00:00:00Z");
assert.deepEqual(weekStart(monday), monday);
assert.equal(weekStart(new Date(+monday - 1)).toISOString(), "2026-12-07T00:00:00.000Z");
assert.deepEqual(weekStart(new Date("2026-12-21T05:29:59+05:30")), monday);
for (const state of ["TIMEOUT", "BUSY", "FAILED", "RATE_LIMITED", "INTERRUPTED"]) {
  assert.equal(+jobResult(state, 1, monday).dueAt - +monday, 120000);
  assert.equal(+jobResult(state, 2, monday).dueAt - +monday, 600000);
  assert.equal(jobResult(state, 3, monday).state, "FAILED");
}
for (const state of ["SUCCESS", "EVALUATED", "UNCHANGED"]) assert.equal(jobResult(state, 1, monday).state, "SUCCEEDED");
for (const state of ["INACTIVE", "DISCONNECTED", "UNSUPPORTED"]) assert.equal(jobResult(state, 1, monday).state, "SKIPPED");
for (const state of ["DENIED", "INVALID_DATA", "UNAVAILABLE"]) assert.equal(jobResult(state, 1, monday).state, "FAILED");

const draft = { action: "submit", existing: null, topicId: "dsa-arrays", title: "Study notes", notes: "Sample", url: null };
assert.ok(community.safeParse(draft).success);
for (const fields of [{ notes: null }, { userId: "other" }, { state: "APPROVED" }, { notes: "x".repeat(4001) },
  { url: "http://example.org" }, { url: "https://user:pass@example.org" }, { notes: "abc\u0000def" }]) {
  assert.equal(community.safeParse({ ...draft, ...fields }).success, false);
}
const decision = { action: "review", id: "example", revision: 1, decision: "APPROVED", reason: "Useful" };
assert.ok(review.safeParse(decision).success);
assert.equal(review.safeParse({ ...decision, reason: "  " }).success, false);
console.log("UTC week boundaries, retry limits, submission and decision validation passed.");
