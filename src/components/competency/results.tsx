import Link from "next/link";
import { ChartNoAxesColumn } from "lucide-react";
import { snapshots } from "@/server/services/competency";
import { dimensions, labels, factors } from "@/validation/scoring";
import { platforms } from "@/validation/coding";
import { LocalTime } from "@/components/assessments/runner";

type Snapshot = Awaited<ReturnType<typeof snapshots>>["items"][number];
const format = (value: number) => Number(value.toFixed(2));

function Scores({ row, previous, compact }: { row?: Snapshot; previous?: Snapshot; compact?: boolean }) {
  return <ul className={compact ? "divide-y" : "grid gap-4 lg:grid-cols-2"}>
    {dimensions.map(key => {
      const item = row?.result.scores[key];
      const score = item?.score;
      const prior = previous?.result.scores[key].score;
      const delta = score != null && prior != null ? format(score - prior) : null;
      return <li key={key} className={compact ? "py-3 text-sm" : "min-w-0 space-y-4 rounded-xl border bg-card p-5"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">{labels[key]}</span>
          <span className={score == null ? "text-sm text-muted-foreground" : "font-semibold text-primary tabular-nums"}>
            {score == null ? "Unavailable" : score + " / 100"}
            {!!delta && <span className="ml-2 text-xs">({delta > 0 ? "+" : ""}{delta} vs previous)</span>}
          </span>
        </div>
        {score != null && <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: score + "%" }} />
        </div>}
        {!compact && item && <>
          <p className="text-sm leading-6 text-muted-foreground">
            {item.reason ?? item.count + " " + item.required + "."}
          </p>
          {!item.reason && item.components.some(f => f.weight && f.value === null) &&
            <p className="rounded-lg bg-accent p-3 text-sm">Partial evidence. Missing factors were excluded. The remaining weights increased.</p>}
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold text-primary">How this was calculated</summary>
            <p className="my-3 leading-6">{item.solved} observed solves · {item.rated} rated solves · {item.activeDays} recent active days · {item.topics} topics</p>
            <p className="text-xs leading-5 text-muted-foreground">Values are out of 100. Weights show configured → applied. {item.reason && "No score was assigned."}</p>
            <dl className="mt-2 divide-y">
              {item.components.map((f, i) => <div key={i} className="flex flex-wrap justify-between gap-2 py-2">
                <dt>{factors[i]} · {f.value == null ? "Unavailable" : format(f.value)}</dt>
                <dd className="tabular-nums">{f.weight}% → {format(f.effective * 100)}%
                  {!item.reason && f.contribution !== null && " · " + format(f.contribution) + " pts"}</dd>
              </div>)}
            </dl>
          </details>
        </>}
      </li>;
    })}
  </ul>;
}

export function SnapshotReport({ row }: { row: Snapshot }) {
  const { quality: q } = row.result;
  const s = row.settings;
  return <div className="space-y-4">
    <div className="space-y-2 rounded-xl bg-muted p-5 text-sm leading-6">
      <p className="font-semibold"><LocalTime iso={row.evaluatedAt.toISOString()} /> · Configuration v{row.version} · Algorithm {row.algorithm}</p>
      <p>{q.problems} distinct platform problems · {q.known} known outcomes · {q.solved} solved · {q.rated} rated solves</p>
      <p>{q.tagged} with topics · {q.dated} with dates · {q.activeDays} active days in the last {s.windowDays} UTC days</p>
      <p>Latest practice · {q.latestDay === null ? "Unavailable" : new Date(q.latestDay * 86400000).toISOString().slice(0, 10) + " UTC"}</p>
      <p>{q.platforms.map(p => platforms[p]).join(", ") || "No connected activity"} · {q.file} from unverified files · {q.problems - q.file} from feeds</p>
      <details>
        <summary className="cursor-pointer font-semibold text-primary">Scoring rules for this version</summary>
        <p className="mt-2">Each dimension needs {s.minimum} eligible problems. Volume reaches 100 at {s.solveTarget} solves and coverage at {s.topicTarget} topics. Easy, medium and hard solves contribute {s.easy}, {s.medium} and {s.hard} difficulty points respectively, averaged across rated solves.</p>
        <p className="mt-2">Recency combines active days toward {s.dayTarget} days ({s.frequency}%) and freshness since the latest practice ({100 - s.frequency}%). Freshness falls to zero over {s.windowDays} days. Consistency uses recent evidence only. DSA uses recognized algorithm and data structure tags and counts solved topic families. Breadth includes attempted topics.</p>
      </details>
    </div>
    <Scores row={row} />
  </div>;
}

export async function CompetencySummary() {
  const { items: [row, prior] } = await snapshots(1, 2);
  return <section className="min-w-0 space-y-3 rounded-2xl border bg-card p-5 sm:p-6">
    <h2 className="flex items-center gap-2 font-semibold"><ChartNoAxesColumn className="text-primary" /> Coding competency</h2>
    <p className="text-sm text-muted-foreground">{row ? <>Provisional · v{row.version} · <LocalTime iso={row.evaluatedAt.toISOString()} />
      {!!row.result.quality.file && " · Includes unverified imports"}{row.stale && " · Refresh available"}</> : "Import coding activity or run your first evaluation."}</p>
    {prior && prior.version !== row.version && <p className="text-sm">Scoring rules changed since v{prior.version}.</p>}
    <Scores row={row} previous={prior?.version === row?.version ? prior : undefined} compact />
    <Link href="/competency" className="block text-sm font-semibold text-primary">Evidence and history →</Link>
  </section>;
}
