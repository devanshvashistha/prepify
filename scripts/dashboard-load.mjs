import { performance } from "node:perf_hooks";

// The caller provisions one disposable learner per client and keeps credentials in memory.
export async function measureDashboard(origin, provision) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error("Use an isolated loopback server");
  const clients = [];
  async function visit({ cookie, email }) {
    const start = performance.now();
    try {
      const response = await fetch(origin + "/", {
        headers: { cookie }, redirect: "error", signal: AbortSignal.timeout(15000),
      });
      const html = await response.text();
      const complete = [email, "Coding activity", "Learning progress", "Recent assessments", "Placement goal"]
        .every(label => html.includes(label));
      if (response.ok && complete && !html.includes('data-dgst=')) return performance.now() - start;
    } catch {
      // Include redirects, timeouts and incomplete bodies in the error count.
    }
    return null;
  }
  for (const concurrency of [1, 5, 10, 25, 50, 100, 250, 500]) {
    while (clients.length < concurrency) {
      const client = await provision(clients.length);
      if (await visit(client) === null) throw Error("Dashboard warmup failed");
      clients.push(client);
    }
    const waves = Math.max(3, Math.ceil(15 / concurrency));
    const start = performance.now();
    const samples = [];
    let slow = 0;
    const percentile = (sorted, p) => Math.round(sorted[Math.ceil(sorted.length * p) - 1]);
    for (let i = 0; i < waves; i++) {
      const wave = (await Promise.all(clients.map(visit))).sort((a, b) => a - b);
      samples.push(...wave);
      if (percentile(wave, 0.95) > 3000) slow++;
      if (wave.includes(null)) break;
    }
    const seconds = (performance.now() - start) / 1000;
    const times = samples.filter(t => t !== null).sort((a, b) => a - b);
    const errors = samples.length - times.length;
    console.log({ concurrency, requests: samples.length, errors,
      ms: times.length ? [0.5, 0.95, 0.99].map(p => percentile(times, p)) : [],
      throughput: Number((times.length / seconds).toFixed(2)), slow });
    if (errors || slow >= 2) break;
  }
}
