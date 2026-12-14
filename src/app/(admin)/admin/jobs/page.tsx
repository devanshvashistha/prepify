import Link from "next/link";
import { requirePermission } from "@/server/services/admin";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { eligible } from "@/server/services/jobs";
import { CommunityForm } from "@/components/community-form";
import { LocalTime } from "@/components/assessments/runner";
import { Pager } from "@/components/admin/pager";
import { pageNumber } from "@/validation/community";

export default async function Jobs({ searchParams }: PageProps<"/admin/jobs">) {
  await requirePermission("ACCESS");
  const params = await searchParams;
  const page = pageNumber.parse(params.page);
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const failed = params.state === "failed";
  const [schedule, jobs, students] = await Promise.all([
    db.schedule.findUniqueOrThrow({ where: { id: 1 } }),
    db.job.findMany({ where: { ...(failed && { state: "FAILED" }),
      ...(q && { user: { OR: [{ email: { contains: q } }, { name: { contains: q } }] } }) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * 15, take: 16,
      include: { runs: { orderBy: { attempt: "asc" } }, user: { select: { name: true } }, profile: { select: { platform: true } } } }),
    db.user.findMany({ where: { ...eligible, OR: [{ email: { contains: q } }, { name: { contains: q } }] },
      orderBy: { email: "asc" }, take: 10, select: {
        id: true, name: true, email: true, notices: { orderBy: { createdAt: "desc" }, take: 5,
          select: { id: true, createdAt: true, readAt: true, path: true } },
        codingProfiles: { where: { disconnectedAt: null }, select: { id: true, platform: true, lastSyncAt: true } },
        competencySnapshots: { take: 5, orderBy: { evaluatedAt: "desc" }, select: { id: true, evaluatedAt: true, configVersion: true } },
      } }),
  ]);
  const retries = await db.job.findMany({
    where: { slot: { in: jobs.filter(j => j.state === "FAILED").map(j => "retry-" + j.id) } },
    select: { slot: true, state: true },
  });
  const retried = new Map(retries.map(job => [job.slot, job.state]));
  return <>
    <h1>Jobs and notifications</h1>
    <section className="space-y-3 rounded-xl border bg-card p-5 text-sm">
      <h2 className="font-semibold">Weekly schedule · Monday UTC</h2>
      <p>{env.JOB_SECRET ? "Trigger configured. Verify calls in your external scheduler." : "Trigger disabled. Set JOB_SECRET and configure an external scheduler."}
        {" "}Settings control new work. Already queued runs can finish.</p>
      <CommunityForm key={schedule.revision} action="schedule" payload={{ revision: schedule.revision }} label="Save schedule">
        <label><input type="checkbox" name="sync" defaultChecked={schedule.sync} /> Sync connected profiles with configured feeds</label>
        <label><input type="checkbox" name="evaluate" defaultChecked={schedule.evaluate} /> Recalculate competency, gaps and roadmaps</label>
      </CommunityForm>
    </section>
    <form className="flex gap-2">
      <input name="q" aria-label="Student name or email" placeholder="Student name or email" defaultValue={q} maxLength={100} className="min-w-0 flex-1 rounded-md border bg-card p-2" />
      <button className="font-semibold text-primary">Search</button>
    </form>
    <h2 className="font-semibold">Student controls · First 10 matches</h2>
    {students.map(s => <details key={s.id} className="space-y-4 rounded-xl border bg-card p-4 text-sm wrap-anywhere">
      <summary className="cursor-pointer font-medium">{s.name} · {s.email}</summary>
      <CommunityForm action="run" payload={{ userId: s.id, profileId: null }} label="Evaluate now" />
      {s.codingProfiles.map(p => <div key={p.id} className="flex flex-wrap items-center gap-3">
        <span>{p.platform} · {p.id.slice(-6)} · Last sync {p.lastSyncAt ? <LocalTime iso={p.lastSyncAt.toISOString()} /> : "unavailable"}</span>
        <CommunityForm action="run" label="Sync now" payload={{ userId: s.id, profileId: p.id }} />
      </div>)}
      <p className="font-medium">Latest evaluations</p>
      {s.competencySnapshots.map(c => <p key={c.id}><LocalTime iso={c.evaluatedAt.toISOString()} /> · Scoring v{c.configVersion}</p>)}
      <p className="font-medium">Recent notifications</p>
      {s.notices.map(n => <p key={n.id}><LocalTime iso={n.createdAt.toISOString()} /> · {n.path} · {n.readAt ? "Read" : "Unread"}</p>)}
      <CommunityForm action="message" label="Send in-app notification" payload={{ userId: s.id }}>
        <label>Message to {s.name}<textarea required name="message" maxLength={500} /></label>
      </CommunityForm>
    </details>)}
    <div className="flex justify-between gap-3"><h2 className="font-semibold">Job history</h2>
      <Link className="text-primary" href={"?" + new URLSearchParams({ q, state: failed ? "all" : "failed" })}>{failed ? "All jobs" : "Failures only"}</Link>
    </div>
    {!jobs.length && <p>No matching jobs.</p>}
    {jobs.slice(0, 15).map(job => <article key={job.id} className="space-y-2 rounded-xl border bg-card p-4 text-sm wrap-anywhere">
      <h3 className="font-medium">{job.user.name} · {job.profile?.platform ?? "Evaluation"} · {job.state}</h3>
      <p>{job.week ? "Scheduled" : "Manual"} · <LocalTime iso={job.createdAt.toISOString()} /> · {job.id}</p>
      {job.runs.map(r => <p key={r.id}>#{r.attempt} · <LocalTime iso={r.startedAt.toISOString()} /> → {r.finishedAt && <LocalTime iso={r.finishedAt.toISOString()} />} · {r.outcome ?? "Running"}</p>)}
      {job.state === "QUEUED" && <p>Due <LocalTime iso={job.dueAt.toISOString()} /></p>}
      {job.state === "FAILED" && (retried.has("retry-" + job.id) ?
        <p>Retry · {retried.get("retry-" + job.id)}</p> :
        <CommunityForm action="retry" payload={{ id: job.id }} label="Retry job" />)}
    </article>)}
    <Pager page={page} more={jobs.length > 15} params={{ q, state: failed ? "failed" : undefined }} />
  </>;
}
