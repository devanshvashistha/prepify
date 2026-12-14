import Link from "next/link";
import { LocalTime } from "@/components/assessments/runner";
import { goalComparison } from "@/server/services/competency";
import { getStudent } from "@/server/services/student";
import { labels } from "@/validation/scoring";

type Report = NonNullable<Awaited<ReturnType<typeof goalComparison>>["current"]>;
const names = { dsa: "DSA", consistency: "Consistency", depth: "Practice depth", breadth: "Topic breadth" };
function status({ gap, priority }: Report["result"][number]) {
  if (gap === null) return "Unavailable";
  if (gap === 0) return "Target met";
  return priority ? "Priority " + priority + " · +" + gap : "Strength · −" + Math.abs(gap);
}

export async function MissingBenchmark() {
  const { profile } = await getStudent();
  return <p className="text-sm">{profile?.tier?.active ? "This goal has no published targets yet." :
    "This goal is inactive. Comparisons are paused."} <Link className="font-semibold text-primary" href="/goal">Review goals →</Link></p>;
}

export async function GapSummary() {
  const { current } = await goalComparison();
  return <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold">Skill gaps</h2>
      <Link className="text-sm font-semibold text-primary" href="/gaps">Comparison and history →</Link>
    </div>
    {current ? <>
      <p className="text-sm text-muted-foreground">Latest scores / provisional targets · Benchmark v{current.benchmark.version}</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{current.result.map(row =>
        <div key={row.key} className="rounded-xl bg-muted/50 p-4 text-sm">
          <p>{names[row.key]}</p>
          <p className="my-1 tabular-nums"><strong className="text-xl">{row.current ?? "—"}</strong> / {row.target}</p>
          <p className="font-medium text-primary">{status(row)}</p>
        </div>)}</div>
    </> : <MissingBenchmark />}
  </section>;
}

export function GapReport({ row, current = false }: { row: Report; current?: boolean }) {
  const { benchmark, competency, result } = row;
  return <div className="space-y-4 text-sm leading-6 wrap-anywhere">
    <div className="rounded-xl bg-accent p-5">
      <h2 className="text-lg font-semibold">{current ? row.selection.tier.name : row.tierName} · Benchmark v{benchmark.version}</h2>
      {current && row.selection.tier.name !== row.tierName && <p>Named {row.tierName} when evaluated.</p>}
      <p>{benchmark.description}</p>
      <p className="mt-2">Why these targets? {benchmark.rationale}</p>
      <p className="mt-3 text-xs leading-5">Goal selected <LocalTime iso={row.selection.evaluationRequestedAt.toISOString()} /> · Benchmark effective <LocalTime iso={benchmark.effectiveAt.toISOString()} /><br/>
        Scoring v{competency.configVersion} · Scores from <LocalTime iso={competency.evaluatedAt.toISOString()} /> · Compared <LocalTime iso={row.evaluatedAt.toISOString()} /></p>
    </div>
    <div className="divide-y rounded-xl border bg-card px-5">
      {result.map(item => <div key={item.key} className="py-4">
        <div className="flex flex-wrap justify-between gap-x-4">
          <h3 className="font-semibold">{labels[item.key]}</h3>
          <span className="font-semibold text-primary">{status(item)}</span>
        </div>
        <p className="text-muted-foreground tabular-nums">Score {item.current ?? "unavailable"} · Target {item.target}
          {item.gap === null ? " · Insufficient evidence to compare" :
            item.gap !== 0 && " · " + Math.abs(item.gap) + " points " + (item.gap > 0 ? "below" : "above") + " target"}</p>
        <div aria-hidden className="relative my-2 h-2 rounded-full bg-muted">
          {item.current !== null && <div className="h-full rounded-full bg-primary" style={{ width: item.current + "%" }} />}
          <span className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded bg-amber-600" style={{ left: item.target + "%" }} />
        </div>
      </div>)}
    </div>
  </div>;
}
