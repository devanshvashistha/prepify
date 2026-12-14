import "server-only";
import { db } from "@/server/db";
import { interviewMark } from "@/validation/interviews";
import { learnerId, studentAccess } from "./student";

export async function interviews() {
  const userId = await learnerId();
  const rows = await db.interviewQuestion.findMany({
    where: { published: true }, orderBy: [{ category: "asc" }, { difficulty: "asc" }, { id: "asc" }],
    include: { progress: { where: { userId }, select: { saved: true, revision: true, status: true } } },
  });
  return rows.map(({ progress, ...q }) => {
    const mark = progress[0];
    const changed = !!mark && mark.revision !== q.revision && mark.status !== "NEW";
    return { ...q, saved: !!mark?.saved, changed, status: changed ? "REVISIT" as const : mark?.status ?? "NEW" };
  });
}

export async function markInterview(body: unknown) {
  const access = await studentAccess();
  if (access.status !== 200) return access.status;
  const parsed = interviewMark.safeParse(body);
  if (!parsed.success) return 400;
  const { questionId, revision, ...update } = parsed.data;
  const { userId } = access;
  return db.$transaction(async tx => {
    const q = await tx.interviewQuestion.findUnique({ where: { id: questionId, published: true }, select: { revision: true } });
    if (!q) return 404;
    if (q.revision !== revision) return 409;
    await tx.interviewProgress.upsert({
      where: { userId_questionId: { userId, questionId } },
      create: { userId, questionId, revision, ...update },
      update: "status" in update ? { ...update, revision } : update,
    });
    return 204;
  });
}
