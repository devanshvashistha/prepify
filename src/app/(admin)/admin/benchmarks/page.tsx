import { requirePermission } from "@/server/services/admin";
import { db } from "@/server/db";
import { PlacementEditor } from "@/components/admin/placement-editor";
import { LocalTime } from "@/components/assessments/runner";
import { dimensions, labels } from "@/validation/scoring";
import { targets } from "@/validation/benchmarks";

export default async function Benchmarks() {
  await requirePermission("ACCESS");
  const tiers = await db.placementTier.findMany({
    orderBy: { name: "asc" }, include: { benchmarks: { orderBy: { version: "desc" } } },
  });
  return <>
    <h1>Placement benchmarks</h1>
    <p className="text-sm leading-6">Set provisional targets from 0 to 100. Publishing takes effect immediately for future comparisons. Earlier reports keep their original version. Deactivating a tier pauses comparisons for students who selected it.</p>
    <details className="space-y-4 rounded-xl border bg-card p-5">
      <summary className="cursor-pointer font-semibold text-primary">Create a tier</summary>
      <PlacementEditor />
    </details>
    {tiers.map(({ benchmarks, ...tier }) => {
      const latest = benchmarks[0];
      return <section key={tier.id + tier.revision} className="space-y-4 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
        <h2 className="text-lg font-semibold">{tier.name} · {tier.active ? "Active" : "Inactive"}</h2>
        <p>{tier.description}</p>
        <details className="space-y-3"><summary className="cursor-pointer font-semibold text-primary">Edit tier and availability</summary>
          <PlacementEditor tier={tier} />
        </details>
        {!latest && <p>No targets published yet.</p>}
        {benchmarks.map(b => {
          const values = targets.parse(b.targets);
          return <details key={b.id} open={b === latest} className="space-y-2 rounded-lg bg-accent p-4">
            <summary className="cursor-pointer font-medium">Version {b.version} · <LocalTime iso={b.effectiveAt.toISOString()} /></summary>
            <p>{b.description}</p>
            <div className="grid gap-2 sm:grid-cols-2">{dimensions.map(k =>
              <p key={k}>{labels[k]} · <strong>{values[k]}</strong></p>)}</div>
            <p>Rationale · {b.rationale}</p>
          </details>;
        })}
        <details className="space-y-3"><summary className="cursor-pointer font-semibold text-primary">Publish new targets</summary>
          <PlacementEditor tier={tier} publish={{ version: (latest?.version ?? 0) + 1,
            targets: latest && targets.parse(latest.targets), description: latest?.description }} />
        </details>
      </section>;
    })}
  </>;
}
