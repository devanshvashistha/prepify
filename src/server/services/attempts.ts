import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { Prisma, type Attempt } from "@/generated/prisma/client";
import { answers, attemptCommand, snapshot } from "@/validation/assessment";
import { db } from "@/server/db";
import { learnerId, studentAccess } from "./student";
import { draw } from "./papers";

export { learnerId };

// Optimistic version checks serialize answer changes and finalization across tabs.
async function finish(row: Attempt, at: Date) {
  const choices = answers.parse(row.answers);
  const score = snapshot.parse(row.questions).filter((q, i) => choices[i] === q.correct).length;
  return db.attempt.updateMany({
    where: { id: row.id, userId: row.userId, active: true, version: row.version },
    data: { active: null, finishedAt: row.deadline && at >= row.deadline ? row.deadline : at,
      score, version: { increment: 1 } },
  });
}

async function expire(userId: string, paperId?: string) {
  const now = new Date();
  const expired = await db.attempt.findMany({ where: { userId, paperId, active: true, deadline: { lte: now } } });
  for (const row of expired) await finish(row, now);
}

export const history = cache(async (limit?: number) => {
  const userId = await learnerId();
  await expire(userId);
  return db.attempt.findMany({
    where: { userId }, orderBy: { startedAt: "desc" }, take: limit,
    select: { id: true, paperId: true, title: true, kind: true, score: true, total: true,
      startedAt: true, finishedAt: true, deadline: true },
  });
});

export async function activeQuizzes(paperIds: string[]) {
  const userId = await learnerId();
  return db.attempt.findMany({
    where: { userId, paperId: { in: paperIds }, active: true,
      OR: [{ deadline: null }, { deadline: { gt: new Date() } }] },
    select: { id: true, paperId: true, total: true },
  });
}

export async function ownedAttempt(id: string) {
  const userId = await learnerId();
  const where = { id, userId };
  let row = await db.attempt.findFirst({ where });
  if (!row) notFound();
  if (row.active && row.deadline && row.deadline <= new Date()) {
    await finish(row, new Date());
    row = await db.attempt.findFirstOrThrow({ where });
  }
  const remaining = row.deadline ? Math.max(0, +row.deadline - Date.now()) : null;
  return { ...row, remaining, questions: snapshot.parse(row.questions), answers: answers.parse(row.answers) };
}

export async function attemptAction(body: unknown) {
  const user = await studentAccess();
  if (user.status !== 200) return { status: user.status };
  const parsed = attemptCommand.safeParse(body);
  if (!parsed.success) return { status: 400 };
  const input = parsed.data;
  const userId = user.userId;
  if (input.action === "start") {
    const { paperId, timed, revision } = input;
    await expire(userId, paperId);
    try {
      return await db.$transaction(async tx => {
        const paper = await tx.paper.findFirst({ where: { id: paperId, published: true } });
        if (!paper) return { status: 404 };
        if (paper.revision !== revision || (timed ? !paper.minutes : !paper.allowUntimed)) return { status: 409 };
        const existing = await tx.attempt.findFirst({ where: { userId, paperId, active: true } });
        if (existing) return { status: 200, id: existing.id };
        const questions = await draw(tx, paper);
        if (!questions) return { status: 422 };
        const startedAt = new Date();
        const deadline = timed && paper.minutes ? new Date(+startedAt + paper.minutes * 60000) : null;
        const { id } = await tx.attempt.create({ data: {
          userId, paperId: paper.id, paperRevision: revision, kind: paper.kind, title: paper.title,
          instructions: paper.instructions, startedAt, deadline, questions, total: questions.length,
          answers: questions.map(() => null),
        } });
        return { status: 201, id };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2034"].includes(error.code)) {
        return { status: 409 };
      }
      throw error;
    }
  }
  const row = await db.attempt.findFirst({ where: { id: input.id, userId } });
  if (!row) return { status: 404 };
  const now = new Date();
  if (!row.active) return { status: input.action === "submit" ? 200 : 409, finished: true };
  if (row.deadline && now >= row.deadline) {
    await finish(row, now);
    return { status: input.action === "submit" ? 200 : 409, finished: true };
  }
  if (input.version !== row.version) return { status: 409 };
  if (input.action === "submit") {
    const result = await finish(row, now);
    return { status: result.count ? 200 : 409, finished: !!result.count };
  }
  if (input.answers.length !== row.total) return { status: 400 };
  const result = await db.attempt.updateMany({
    where: { id: row.id, userId, version: input.version, active: true, OR: [{ deadline: null }, { deadline: { gt: new Date() } }] },
    data: { answers: input.answers, version: { increment: 1 } },
  });
  return { status: result.count ? 200 : 409, version: row.version + 1 };
}
