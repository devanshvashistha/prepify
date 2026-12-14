import Link from "next/link";
import { learnerId } from "@/server/services/student";
import { db } from "@/server/db";
import { CommunityForm } from "@/components/community-form";
import { LocalTime } from "@/components/assessments/runner";
import { Pager } from "@/components/admin/pager";
import { pageNumber } from "@/validation/community";

export default async function Notifications({ searchParams }: PageProps<"/notifications">) {
  const userId = await learnerId();
  const page = pageNumber.parse((await searchParams).page);
  const rows = await db.notice.findMany({ where: { userId }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * 15, take: 16 });
  return <div className="mx-auto max-w-3xl space-y-4">
    <h1>Notifications</h1>
    <Link className="text-sm font-semibold text-primary" href="/submissions">Review my submissions →</Link>
    {!rows.length && <p>No notifications on this page.</p>}
    {rows.slice(0, 15).map(row => <article key={row.id} className="space-y-3 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
      <p className="text-xs font-medium text-primary">{row.readAt ? "Read" : "New"} · <LocalTime iso={row.createdAt.toISOString()} /></p>
      <p className="leading-6">{row.message}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {row.path !== "/notifications" && <Link className="font-semibold text-primary" href={row.path}>View details →</Link>}
        {!row.readAt && <CommunityForm action="read" label="Mark read" payload={{ id: row.id }} />}
      </div>
    </article>)}
    <Pager page={page} more={rows.length > 15} />
  </div>;
}
