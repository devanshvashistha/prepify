import Link from "next/link";
import { requirePermission } from "@/server/services/admin";
import { db } from "@/server/db";
import { CommunityForm } from "@/components/community-form";
import { LocalTime } from "@/components/assessments/runner";
import { Pager } from "@/components/admin/pager";
import { pageNumber } from "@/validation/community";

export default async function Reviews({ searchParams }: PageProps<"/admin/reviews">) {
  await requirePermission("CONTENT");
  const params = await searchParams;
  const page = pageNumber.parse(params.page);
  const all = params.show === "all";
  const rows = await db.submission.findMany({ where: all ? {} : { state: "PENDING" },
    orderBy: [{ updatedAt: all ? "desc" : "asc" }, { id: "asc" }], skip: (page - 1) * 10, take: 11,
    include: { topic: { select: { title: true } }, reviews: { orderBy: { revision: "desc" } } } });
  return <>
    <h1>Student resources</h1>
    <Link className="text-sm font-semibold text-primary" href={all ? "/admin/reviews" : "?show=all"}>
      {all ? "Pending reviews" : "All submissions and review history"} →</Link>
    {!rows.length && <p>No submissions on this page.</p>}
    {await Promise.all(rows.slice(0, 10).map(async row => {
      const { id, revision, title, topicId, url } = row;
      const OR = [{ title, topicId }, ...(url ? [{ url }] : [])];
      const duplicate = row.state === "PENDING" && (
        await db.studyItem.count({ where: { OR } }) ||
        await db.submission.count({ where: { id: { not: id }, state: "PENDING", OR } }));
      return <section key={id + revision} className="space-y-3 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p>{row.topic.title} · {row.state} · Revision {revision} · <LocalTime iso={row.updatedAt.toISOString()} /></p>
        {!!duplicate && <p className="rounded-lg bg-accent p-3 font-semibold">Possible duplicate link or topic title. Check before approving.</p>}
        {url && <p>Submitted link · {url}</p>}
        {row.notes && <p className="whitespace-pre-wrap">{row.notes}</p>}
        {row.reviews.map(r => <details key={r.id}>
          <summary className="cursor-pointer">{r.decision} · Revision {r.revision} · <LocalTime iso={r.createdAt.toISOString()} /></summary>
          <p>Reviewer {r.reviewerId} · {r.reason}</p>
          <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(r.content, null, 2)}</pre>
        </details>)}
        {row.state === "PENDING" && <CommunityForm action="review" payload={{ id, revision }} label="Record decision">
          <label>Decision<select name="decision" required defaultValue="">
            <option value="">Choose a decision</option><option value="CHANGES">Request changes</option>
            <option value="REJECTED">Reject</option><option value="APPROVED">Approve and publish</option>
          </select></label>
          <label>Reason shared with the student<textarea name="reason" required maxLength={500} /></label>
        </CommunityForm>}
      </section>;
    }))}
    <Pager page={page} more={rows.length > 10} params={{ show: all ? "all" : undefined }} />
  </>;
}
