const { APP_URL, JOB_SECRET } = process.env;
if (!APP_URL || !JOB_SECRET) throw Error("Set APP_URL and JOB_SECRET in the scheduler environment.");
const url = new URL(APP_URL);
if (url.origin !== APP_URL || (url.protocol !== "https:" && !["127.0.0.1", "localhost"].includes(url.hostname))) {
  throw Error("Use an HTTPS application origin or a local development server.");
}
const res = await fetch(new URL("/api/jobs", url), {
  method: "POST", headers: { Authorization: "Bearer " + JOB_SECRET }, redirect: "error", signal: AbortSignal.timeout(90000),
});
if (!res.ok) throw Error("Scheduler request failed with status " + res.status);
const { queued, outcomes } = await res.json();
console.log("Queued", queued, "jobs. Outcomes", outcomes);
