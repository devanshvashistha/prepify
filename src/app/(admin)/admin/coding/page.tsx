import { monitor } from "@/server/coding/read";
import { configured } from "@/server/coding/sync";
import { platforms, messages } from "@/validation/coding";
import { CodingPlatform } from "@/generated/prisma/enums";
import { LocalTime } from "@/components/assessments/runner";

export default async function CodingMonitor() {
  const { counts, runs } = await monitor();
  return <>
    <h1>Platform monitoring</h1>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Object.values(CodingPlatform).map(key => <section key={key} className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">{platforms[key]}</h2>
        <p className="mt-3 text-xl font-semibold">{counts.find(c => c.platform === key)?._count ?? 0} profiles</p>
        <p className="mt-2 text-sm text-muted-foreground">{configured(key) ? "Feed configured" : "File import only"}</p>
      </section>)}
    </div>
    <h2 className="font-semibold">Latest 50 runs</h2>
    {!runs.length ? <p>No runs yet.</p> : <ul className="divide-y rounded-xl border bg-card">
      {runs.map(r => <li key={r.id} className="space-y-1 p-4 text-sm">
        <p className="font-medium">{platforms[r.profile.platform]} · {r.source} · {messages[r.state]}</p>
        <p className="text-muted-foreground"><LocalTime iso={r.startedAt.toISOString()} />
          {r.finishedAt && " · " + (+r.finishedAt - +r.startedAt) + " ms"}
          {r.received !== null && " · " + r.received + " received · " + r.added + " new"}</p>
      </li>)}
    </ul>}
  </>;
}
