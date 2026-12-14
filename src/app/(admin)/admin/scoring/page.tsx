import { requirePermission } from "@/server/services/admin";
import { db } from "@/server/db";
import { ScoringEditor } from "@/components/admin/scoring-editor";
import { LocalTime } from "@/components/assessments/runner";
import { rubric, dimensions, factors, labels, parameters } from "@/validation/scoring";

export default async function Scoring() {
  await requirePermission("ACCESS");
  const [current, ...older] = await db.scoringConfig.findMany({ orderBy: { version: "desc" } });
  return <>
    <h1>Competency scoring</h1>
    <div className="space-y-2 rounded-xl bg-accent p-5 text-sm leading-6">
      <h2 className="font-semibold">Provisional configuration v{current.version} · Algorithm {current.algorithm}</h2>
      <p className="wrap-anywhere">{current.rationale}</p>
      <p>Publishing creates an audited version for future evaluations. Students can recalculate immediately. Existing snapshots retain their original values. Expert review and sensitivity analysis are pending.</p>
    </div>
    <ScoringEditor key={current.version} version={current.version} settings={rubric.parse(current.settings)} />
    <h2 className="font-semibold">Previous configurations</h2>
    {!older.length && <p className="text-sm text-muted-foreground">No earlier versions.</p>}
    {older.map(row => {
      const settings = rubric.parse(row.settings);
      return <details key={row.version} className="space-y-3 rounded-xl border bg-card p-5 text-sm">
        <summary className="cursor-pointer font-semibold">v{row.version} · <LocalTime iso={row.createdAt.toISOString()} /></summary>
        <p className="wrap-anywhere">{row.rationale}</p>
        <p>{factors.join(" / ")}</p>
        {dimensions.map(key => <p key={key}>{labels[key]} · {settings.weights[key].join(" / ")}</p>)}
        <p>{Object.entries(parameters).map(([k, label]) => label + " " + settings[k as keyof typeof parameters]).join(" · ")}</p>
      </details>;
    })}
  </>;
}
