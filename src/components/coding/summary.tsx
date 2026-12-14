import Link from "next/link";
import { activity, profiles } from "@/server/coding/read";
import { platforms, messages } from "@/validation/coding";
import { LocalTime } from "@/components/assessments/runner";

export async function CodingSummary() {
  const [connections, recent] = await Promise.all([profiles(), activity({}, 3)]);
  return <section className="space-y-4 rounded-2xl border bg-card p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">Coding activity</h2>
      <Link className="text-sm font-semibold text-primary" href="/coding">Manage profiles →</Link>
    </div>
    {!connections.length ? <p className="text-sm text-muted-foreground">Connect a coding profile to track external practice separately from your lessons.</p> :
      <div className="space-y-2 text-sm">
        {connections.map(p => <p key={p.id} className="wrap-anywhere">
          <strong>{platforms[p.platform]} · {p.handle}</strong> · {p.runs[0] ? (p.runs[0].source === "FILE" ? "File" : "Sync") + " · " + messages[p.runs[0].state] : "No runs"}
          {p.lastSyncAt ? <> · Last sync <LocalTime iso={p.lastSyncAt.toISOString()} /></> : " · Never synced"}
          {p.lastImportAt && <> · Last file <LocalTime iso={p.lastImportAt.toISOString()} /></>}
          {p.stale && <strong> · Data may be stale (over 7 days since last update)</strong>}
        </p>)}
        <p className="pt-2 font-medium">{recent.count ? `${recent.count} distinct problems across connected profiles` : "No imported activity available"}</p>
        {recent.items.map(item => <p className="wrap-anywhere text-muted-foreground" key={item.key}>
          {platforms[item.platform]} · {item.title ?? item.problemId} · {item.source === "FILE" ? "Unverified file" : "Feed"} · {item.occurredAt ?
            <LocalTime iso={item.occurredAt.toISOString()} /> : "Date unavailable"}
        </p>)}
      </div>}
  </section>;
}
