import Link from "next/link";
import { z } from "zod";
import { LocalTime } from "@/components/assessments/runner";
import { Pager } from "@/components/admin/pager";
import { GapReport, MissingBenchmark } from "@/components/competency/gaps";
import { goalComparison } from "@/server/services/competency";

export default async function Gaps({ searchParams }: PageProps<"/gaps">) {
  const page = z.coerce.number().int().min(1).max(100000).catch(1).parse((await searchParams).page);
  const { current, history, more } = await goalComparison(page);
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1>Skill gaps</h1>
      <Link href="/goal" className="text-sm font-semibold text-primary">Compare goals →</Link>
    </div>
    <section className="space-y-2 rounded-2xl bg-[#083d3b] p-5 text-sm leading-6 text-white">
      <p>Each gap is the provisional target (amber marker) minus your latest saved score (green bar), out of 100. Larger shortfalls come first. Equal gaps share a priority. Negative values show strengths.</p>
      <p>Changing goals keeps your scores and may change your priorities. These practice targets have no validated link to hiring outcomes. Scores may include unverified imports or older activity.</p>
      <Link href="/competency" className="font-semibold text-[#acf1d4]">Review evidence and recalculate scores →</Link>
    </section>
    {current ? <GapReport row={current} current /> : <MissingBenchmark />}
    <h2 className="text-lg font-semibold">Previous comparisons</h2>
    {!history.length && <p className="text-sm text-muted-foreground">No previous comparisons on this page.</p>}
    {history.map(row => <details key={row.id} className="space-y-4 rounded-xl border bg-card p-4">
      <summary className="cursor-pointer text-sm font-semibold text-primary wrap-anywhere">
        {row.tierName} · v{row.benchmark.version} · <LocalTime iso={row.evaluatedAt.toISOString()} />
      </summary>
      <GapReport row={row} />
    </details>)}
    <Pager page={page} more={more} />
  </div>;
}
