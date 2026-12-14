import Link from "next/link";
import { learnerId } from "@/server/services/student";
import { db } from "@/server/db";

export async function InboxSummary() {
  const userId = await learnerId();
  const [unread, changes] = await Promise.all([
    db.notice.count({ where: { userId, readAt: null } }),
    db.submission.count({ where: { userId, state: "CHANGES" } }),
  ]);
  return <div className="flex flex-wrap gap-4 text-sm font-semibold text-primary">
    <Link href="/notifications">{unread} unread notifications →</Link>
    <Link href="/submissions">{changes ? changes + " submissions need changes" : "My submissions"} →</Link>
  </div>;
}
