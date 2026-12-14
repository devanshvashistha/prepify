import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { community, note, type ReviewInput } from "@/validation/community";
import { notify } from "./notices";

type Tx = Prisma.TransactionClient;
const visible = { published: true, unit: { published: true, subject: { archived: false } },
  items: { some: { published: true, archived: false } } };

export async function updateCommunity(userId: string, body: unknown) {
  const parsed = community.safeParse(body);
  if (!parsed.success) return 400;
  const input = parsed.data;
  if (input.action === "read") {
    const result = await db.notice.updateMany({ where: { userId, id: input.id, readAt: null }, data: { readAt: new Date() } });
    return result.count ? 204 : 404;
  }
  if (input.action === "withdraw") {
    const result = await db.submission.updateMany({
      where: { userId, id: input.id, revision: input.revision, state: { in: ["PENDING", "CHANGES"] } },
      data: { state: "WITHDRAWN", revision: { increment: 1 } },
    });
    return result.count ? 204 : 409;
  }
  const { topicId, title, existing, file } = input;
  let notes = input.notes;
  if (file) {
    const bytes = Buffer.from(file.data, "base64");
    if (bytes.length > 8192) return 413;
    try {
      notes = note.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    } catch { return 400; }
  }
  const url = input.url ? new URL(input.url).href : null;
  if (url && url.length > 2048) return 400;
  const data = { title, topicId, url, notes };
  try {
    return await db.$transaction(async tx => {
      if (!await tx.studyTopic.findFirst({ where: { id: topicId, ...visible } })) return 409;
      if (existing) {
        const result = await tx.submission.updateMany({
          where: { userId, ...existing, state: { in: ["PENDING", "CHANGES"] } },
          data: { ...data, state: "PENDING", revision: { increment: 1 } },
        });
        return result.count ? 204 : 409;
      }
      if (await tx.submission.count({ where: { userId, state: "PENDING" } }) >= 20) return 429;
      await tx.submission.create({ data: { userId, ...data } });
      return 201;
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") return 409;
    throw error;
  }
}

// CONTENT grant and serializable transaction are established by applyAdminChange.
export async function moderate(tx: Tx, reviewerId: string, input: ReviewInput) {
  const { id, revision, decision, reason } = input;
  const row = await tx.submission.findFirst({ where: { id, revision, state: "PENDING" } });
  if (!row) return 409;
  if (reviewerId === row.userId) return 403;
  const { topicId, title, notes, url } = row;
  const content = { topicId, title, notes, url };
  let itemId = null;
  if (decision === "APPROVED") {
    if (!await tx.studyTopic.findFirst({ where: { id: topicId, ...visible } })) return 409;
    const item = await tx.studyItem.create({
      data: { ...content, kind: "READING", published: true, position: 9999 },
    });
    itemId = item.id;
  }
  await tx.submission.update({ where: { id, revision, state: "PENDING" },
    data: { state: decision, itemId, revision: { increment: 1 } } });
  const saved = await tx.review.create({ data: { submissionId: id, revision, reviewerId, decision, reason, content } });
  await tx.auditEvent.create({ data: { actorId: reviewerId, targetId: row.userId, action: "SUBMISSION_" + decision,
    details: "Review " + saved.id + " · Submission " + id + " · Revision " + revision } });
  const status = { APPROVED: "Approved", REJECTED: "Rejected", CHANGES: "Changes requested" };
  await notify(tx, row.userId, "review-" + saved.id, status[decision] + " · " + title + " · " + reason, "/submissions");
  return 200;
}
