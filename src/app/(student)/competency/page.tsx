import Link from "next/link";
import { z } from "zod";
import { snapshots } from "@/server/services/competency";
import { SnapshotReport } from "@/components/competency/results";
import { RefreshScores } from "@/components/competency/refresh";
import { LocalTime } from "@/components/assessments/runner";
import { Pager } from "@/components/admin/pager";

export default async function Competency({ searchParams }: PageProps<"/competency">) {
  const page = z.coerce.number().int().min(1).max(100000).catch(1).parse((await searchParams).page);
  const { items, more, active } = await snapshots(page, 10);
  const latest = page === 1 ? items[0] : null;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1>Coding competency</h1>
      {page === 1 ? <RefreshScores /> : <Link href="/competency" className="text-primary">Latest evaluation →</Link>}
    </div>
    <section className="space-y-2 rounded-2xl bg-[#083d3b] p-6 text-sm leading-6 text-white">
      <h2 className="text-lg font-semibold">Provisional estimates · Current configuration v{active}</h2>
      <p>Only coding activity on connected profiles contributes. Profile ownership is unverified. Missing data can raise or lower estimates when weights change. These scores have not been validated against hiring outcomes.</p>
      <Link className="font-semibold text-[#acf1d4]" href="/coding">Check sources and sync status →</Link>
    </section>
    {latest?.stale && <p className="rounded-xl border bg-card p-4 text-sm">Recalculate to use today’s practice window and the latest configuration.</p>}
    {latest && <SnapshotReport row={latest} />}
    {!items.length && <p>{page === 1 ? "No evaluation yet. Import activity or recalculate to check which evidence is available." : "No earlier evaluations."}</p>}
    <h2 className="text-lg font-semibold">Previous evaluations</h2>
    {page === 1 && items.length < 2 && <p className="text-sm text-muted-foreground">Earlier snapshots will appear here.</p>}
    {items.slice(page === 1 ? 1 : 0).map(row =>
      <details key={row.id} className="rounded-xl border bg-card p-4">
        <summary className="cursor-pointer text-sm font-semibold text-primary open:mb-3">
          <LocalTime iso={row.evaluatedAt.toISOString()} /> · v{row.version} · {row.result.quality.problems} problems
        </summary>
        <SnapshotReport row={row} />
      </details>)}
    <Pager page={page} more={more} />
  </div>;
}
