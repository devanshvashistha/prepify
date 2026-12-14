import Link from "next/link";
import { learnerId } from "@/server/services/student";
import { learning } from "@/server/services/learning";
import { db } from "@/server/db";
import { CommunityForm } from "@/components/community-form";
import { LocalTime } from "@/components/assessments/runner";
import { Pager } from "@/components/admin/pager";
import { pageNumber } from "@/validation/community";
import type { Submission } from "@/generated/prisma/client";

export default async function Submissions({ searchParams }: PageProps<"/submissions">) {
  const userId = await learnerId();
  const page = pageNumber.parse((await searchParams).page);
  const courses = await learning();
  const rows = await db.submission.findMany({ where: { userId }, orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    include: { topic: { select: { title: true } }, reviews: { orderBy: { revision: "desc" },
      select: { id: true, createdAt: true, reason: true, decision: true, revision: true } } },
    skip: (page - 1) * 10, take: 11 });
  function editor(row?: Submission) {
    return <CommunityForm action="submit" payload={{ existing: row ? { id: row.id, revision: row.revision } : null }}
      label={row ? "Resubmit for review" : "Submit for review"}>
      <label>Topic<select name="topicId" required defaultValue={row?.topicId ?? ""}>
        <option value="">Select a topic</option>
        {courses.map(c => <optgroup key={c.id} label={c.name}>{c.topics.map(t =>
          <option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>)}
      </select></label>
      <label>Resource title<input name="title" maxLength={120} required defaultValue={row?.title} /></label>
      <label>HTTPS link<input name="url" type="url" maxLength={2048} defaultValue={row?.url ?? ""} /></label>
      <label>Notes<textarea name="notes" rows={4} maxLength={4000} defaultValue={row?.notes ?? ""} /></label>
      <label>Or import notes from a UTF-8 .txt file<input type="file" name="file" accept=".txt,text/plain" /></label>
      <p className="text-muted-foreground">Provide a link or notes. Limit notes to 4,000 characters and files to 8 KB. Only share material you can publish.</p>
    </CommunityForm>;
  }
  return <div className="mx-auto max-w-3xl space-y-5">
    <Link className="text-sm font-semibold text-primary" href="/library">← Resource library</Link>
    <h1>My submissions</h1>
    <p className="text-sm">A reviewer must approve your contribution before it appears in the library.</p>
    <details className="space-y-4 rounded-xl border bg-card p-5">
      <summary className="cursor-pointer font-semibold text-primary">Submit a resource</summary>{editor()}
    </details>
    {!rows.length && <p>No submissions on this page.</p>}
    {rows.slice(0, 10).map(row => <article key={row.id + row.revision} className="space-y-3 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
      <h2 className="text-lg font-semibold">{row.title}</h2>
      <p>{row.topic.title} · {row.state === "CHANGES" ? "Changes requested" : row.state} · <LocalTime iso={row.updatedAt.toISOString()} /></p>
      {row.url && <p>{row.url}</p>}{row.notes && <p className="whitespace-pre-wrap">{row.notes}</p>}
      {row.reviews.map(r => <p key={r.id} className="rounded-lg bg-accent p-3">
        {r.decision} · Revision {r.revision} · <LocalTime iso={r.createdAt.toISOString()} /><br/>{r.reason}</p>)}
      {["CHANGES", "PENDING"].includes(row.state) && <>
        <details className="space-y-3"><summary className="cursor-pointer font-semibold text-primary">Edit submission</summary>{editor(row)}</details>
        <CommunityForm action="withdraw" payload={{ id: row.id, revision: row.revision }} label="Withdraw" />
      </>}
    </article>)}
    <Pager page={page} more={rows.length > 10} />
  </div>;
}
