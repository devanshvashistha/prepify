import Link from "next/link";
import { z } from "zod";
import { Pager } from "@/components/admin/pager";
import { LocalTime } from "@/components/assessments/runner";
import { MissingBenchmark } from "@/components/competency/gaps";
import { RoadmapReport } from "@/components/roadmap";
import { studentRoadmap } from "@/server/services/competency";

export default async function Roadmap({ searchParams }: PageProps<"/roadmap">) {
  const page = z.coerce.number().int().min(1).max(100000).catch(1).parse((await searchParams).page);
  const { latest, history, more } = await studentRoadmap(page);
  return <div className="mx-auto max-w-4xl space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1>Personal roadmap</h1>
      <Link className="text-sm font-semibold text-primary" href="/gaps">Review skill gaps →</Link>
    </div>
    <p className="text-sm leading-6 text-muted-foreground">Your largest measured coding gaps come first, with prerequisites before dependent topics.
      Finish the required lessons and practice for each step. Lesson completion unlocks dependent topics in Learn.
      Manual checkmarks do not change coding scores.</p>
    {latest ? <RoadmapReport row={latest} /> : <MissingBenchmark />}
    <h2 className="text-lg font-semibold">Previous roadmaps</h2>
    {!history.length && <p className="text-sm text-muted-foreground">No earlier versions on this page.</p>}
    {history.map(row => <details className="space-y-4 rounded-xl border bg-card p-4" key={row.version}>
      <summary className="cursor-pointer text-sm font-semibold text-primary wrap-anywhere">
        v{row.version} · {row.plan.tierName} · <LocalTime iso={row.createdAt.toISOString()} />
      </summary>
      <RoadmapReport row={row} historical />
    </details>)}
    <Pager page={page} more={more} />
  </div>;
}
