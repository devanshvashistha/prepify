// Synthetic adapter checks only. No database or provider calls.
import assert from "node:assert/strict";
import { adapters } from "../src/server/coding/adapters";
import { requestFeed } from "../src/server/coding/feed";

const name = "example_81";
for (const adapter of Object.values(adapters)) {
  const url = adapter.url(name);
  assert.equal(adapter.parseProfile(url), name);
  assert.equal(adapter.parseProfile(name), name);
  for (const value of [url + "other", url + "?x=1", "https://invalid.example/" + name, "a/b"]) {
    assert.equal(adapter.parseProfile(value), null);
  }
  const data = { platform: adapter.platform, handle: name, records: [
    { problemId: "Task", eventId: "a", topics: ["Arrays"] },
    { problemId: "task", eventId: "a", outcome: "SOLVED" },
    { problemId: "TASK", eventId: "b", occurredAt: "2024-01-01T12:00:00+05:30" },
  ] };
  const batch = adapter.normalize(name, data);
  assert.ok(batch);
  assert.equal(batch.events.length, 2);
  assert.equal(batch.events[0].problemId, adapter.platform === "CODECHEF" ? "TASK" : "task");
  assert.equal(batch.events[0].outcome, "SOLVED");
  assert.deepEqual(batch.events[0].topics, ["Arrays"]);
  assert.equal(batch.events[0].difficulty, null);
  assert.equal(batch.events[0].occurredAt, null);
  assert.equal(batch.events[1].occurredAt?.toISOString(), "2024-01-01T06:30:00.000Z");
  assert.deepEqual(adapter.normalize(name, data), batch);
  assert.equal(adapter.normalize("different", data), null);
  assert.equal(adapter.normalize(name, { ...data, unexpected: true }), null);
  assert.equal(adapter.normalize(name, { ...data, records: [{ title: "missing ID" }] }), null);
}
assert.equal(adapters.GEEKSFORGEEKS.parseProfile("https://www.geeksforgeeks.org/user/" + name), name);

const endpoint = "https://feed.example/activity";
assert.deepEqual(await requestFeed(undefined, undefined, name), { error: "UNSUPPORTED" });
for (const [status, error] of [[403, "DENIED"], [404, "UNAVAILABLE"], [429, "RATE_LIMITED"], [503, "FAILED"]] as const) {
  assert.deepEqual(await requestFeed(endpoint, undefined, name, async () => new Response(null, { status })), { error });
}
assert.deepEqual(await requestFeed(endpoint, undefined, name, async () => {
  throw new DOMException("Timeout", "TimeoutError");
}), { error: "TIMEOUT" });
assert.deepEqual(await requestFeed(endpoint, undefined, name, async () =>
  new Response("invalid", { headers: { "Content-Type": "application/json" } })), { error: "INVALID_DATA" });
assert.deepEqual(await requestFeed(endpoint, undefined, name, async (url, init) => {
  assert.equal(String(url), endpoint + "?handle=" + name);
  assert.equal(init?.redirect, "error");
  return Response.json({ handle: name });
}), { data: { handle: name } });
console.log("Four platform adapters and simulated feed checks passed.");
