import { auditHistory } from "@/server/repositories/admin";
import { Pager } from "@/components/admin/pager";

export default async function Audit({ searchParams }: PageProps<"/admin/audit">) {
  const { rows, page, more } = await auditHistory(await searchParams);
  return (
    <>
      <h1>Audit log</h1>
      <ol className="divide-y rounded-xl border bg-card">
        {rows.map(row => {
          const target = row.subject ?? row.target;
          const actor = row.actor?.name ?? (["ADMIN_BOOTSTRAPPED", "CURRICULUM_INSTALLED", "INTERVIEWS_INSTALLED"].includes(row.action) ? "Local setup" : "Former administrator");
          return (
            <li key={row.id} className="space-y-2 p-5 text-sm wrap-anywhere">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold capitalize">{row.action.replaceAll("_", " ").toLowerCase()}</h2>
                <time className="text-xs text-muted-foreground" dateTime={row.createdAt.toISOString()}>
                  {row.createdAt.toUTCString()}
                </time>
              </div>
              <p>{actor} → {target?.name ?? (row.action === "SCHEDULE_UPDATED" ? "Weekly schedule" :
                /^(TIER|BENCHMARK)_/.test(row.action) ? "Placement goals" :
                row.action === "SCORING_UPDATED" ? "Competency scoring" : row.action.startsWith("INTERVIEW") ? "Interview bank" :
                /^(QUESTION|PAPER)_/.test(row.action) ? "Assessment bank" : "Removed account")}</p>
              {row.details && (/^(UNIT|TOPIC|LESSON|PROBLEM|READING|QUESTION|PAPER|INTERVIEW|SCORING|TIER|BENCHMARK)_(UPDATED|CREATED)$/.test(row.action) ?
                <details><summary className="cursor-pointer text-primary">Content changes</summary>
                  <pre className="mt-2 whitespace-pre-wrap text-xs">{JSON.stringify(JSON.parse(row.details), null, 2)}</pre>
                </details> : <p className="text-muted-foreground">{row.details}</p>)}
              <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer">Record identifiers</summary>
                <p className="mt-2">Event {row.id}</p>
                {row.actor && <p>Actor {row.actor.id}</p>}
                {target && <p>Target {target.id}</p>}
              </details>
            </li>
          );
        })}
      </ol>
      {!rows.length && <p>No audit events on this page.</p>}
      <Pager page={page} more={more} />
    </>
  );
}
