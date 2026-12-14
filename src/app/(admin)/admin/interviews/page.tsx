import Link from "next/link";
import { requirePermission } from "@/server/services/admin";
import { db } from "@/server/db";
import { InterviewBank } from "@/components/admin/interview-bank";

export default async function ManageInterviews() {
  await requirePermission("CONTENT");
  const questions = await db.interviewQuestion.findMany({ orderBy: [{ category: "asc" }, { prompt: "asc" }] });
  return <>
    <Link href="/admin/content" className="font-semibold text-primary">← Subject catalog</Link>
    <h1>Interview bank</h1>
    <p className="text-sm text-muted-foreground">Only published questions appear to students. Saving a new revision preserves bookmarks and flags previously prepared questions for review.</p>
    <InterviewBank questions={questions} />
  </>;
}
