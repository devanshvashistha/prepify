import "server-only";
import { createHash } from "node:crypto";
import type { Job, Prisma } from "@/generated/prisma/client";
import { attemptLimit, jobResult, weekStart } from "@/lib/schedule";
import { CodingPlatform } from "@/generated/prisma/enums";
import { db } from "@/server/db";
import { configured, synchronize } from "@/server/coding/sync";
import { refreshCompetency } from "./competency";
import { notify } from "./notices";

export const eligible = {
  role: "STUDENT", status: "ACTIVE", emailVerified: true, studentProfile: { completedAt: { not: null } },
} as const;

async function enqueue(tx: Prisma.TransactionClient, now: Date) {
  // Serialize only weekly slot allocation. Workers claim and run outside this lock.
  await tx.$queryRaw`SELECT id FROM Schedule WHERE id = 1 FOR UPDATE`;
  const week = weekStart(now);
  const settings = await tx.schedule.findUniqueOrThrow({ where: { id: 1 } });
  const profiles = settings.sync ? await tx.codingProfile.findMany({
    where: { platform: { in: Object.values(CodingPlatform).filter(configured) },
      disconnectedAt: null, user: eligible, jobs: { none: { week } } },
    orderBy: { id: "asc" }, take: 100, select: { id: true, userId: true },
  }) : [];
  const students = settings.evaluate ? await tx.user.findMany({
    where: { ...eligible, jobs: { none: { week, profileId: null } } },
    orderBy: { id: "asc" }, take: 100, select: { id: true },
  }) : [];
  const slot = (target: string) => createHash("sha256").update(week.toISOString() + target).digest("hex");
  const data = [
    ...profiles.map(p => ({ userId: p.userId, week, slot: slot("sync-" + p.id), profileId: p.id })),
    ...students.map(u => ({ userId: u.id, week, slot: slot("evaluate-" + u.id), profileId: null })),
  ];
  return data.length ? (await tx.job.createMany({ data, skipDuplicates: true })).count : 0;
}

async function claim(id: string) {
  return db.$transaction(async tx => {
    const now = new Date();
    const lease = new Date(+now + 120000);
    const won = await tx.job.updateMany({
      where: { id, state: { in: ["QUEUED", "RUNNING"] }, dueAt: { lte: now } },
      data: { state: "RUNNING", dueAt: lease },
    });
    if (!won.count) return null;
    const job = await tx.job.findUniqueOrThrow({ where: { id } });
    // The job row is already locked. Only touch the previous attempt on
    // recovery, avoiding range locks on missing rows for concurrent first runs.
    if (job.attempts) await tx.jobRun.updateMany({
      where: { jobId: id, attempt: job.attempts, finishedAt: null },
      data: { finishedAt: now, outcome: "INTERRUPTED" },
    });
    if (job.attempts >= attemptLimit) {
      await tx.job.update({ where: { id }, data: { state: "FAILED", dueAt: now } });
      return null;
    }
    const attempt = job.attempts + 1;
    await tx.job.update({ where: { id }, data: { attempts: attempt } });
    const run = await tx.jobRun.create({ data: { jobId: id, attempt, startedAt: now } });
    return { job, run };
  }, { isolationLevel: "ReadCommitted" });
}

async function perform(job: Job): Promise<string> {
  if (!await db.user.findFirst({ where: { ...eligible, id: job.userId }, select: { id: true } })) return "INACTIVE";
  if (!job.profileId) return await refreshCompetency(job.userId) ? "EVALUATED" : "UNCHANGED";
  const result = await synchronize(job.userId, job.profileId, { source: "FEED" });
  if (result.status === 404) return "DISCONNECTED";
  if (result.status === 429) return "RATE_LIMITED";
  if (result.status === 409) return "BUSY";
  return "state" in result ? result.state : "FAILED";
}

export async function runJob(id: string) {
  const claimed = await claim(id);
  if (!claimed) return "NOT_DUE";
  const { job, run } = claimed;
  const outcome = await perform(job).catch(() => "FAILED");
  const now = new Date();
  const { state, dueAt } = jobResult(outcome, run.attempt, now);
  return db.$transaction(async tx => {
    const saved = await tx.job.updateMany({
      where: { id, state: "RUNNING", attempts: run.attempt }, data: { state, dueAt },
    });
    if (!saved.count) return "SUPERSEDED";
    await tx.jobRun.update({ where: { id: run.id }, data: { outcome, finishedAt: now } });
    if (state === "FAILED" && job.profileId) {
      const profile = await tx.codingProfile.findUnique({ where: { id: job.profileId } });
      if (profile && !profile.disconnectedAt && (!profile.lastSyncAt || profile.lastSyncAt <= run.startedAt)) {
        await notify(tx, job.userId, "sync-" + profile.id + "-" + (profile.lastSyncAt ?? profile.connectedAt).getTime(),
          profile.platform + " sync failed. Check your connection. Earlier activity is preserved.", "/coding");
      }
    }
    return outcome;
  });
}

export async function tick() {
  const now = new Date();
  const queued = await db.$transaction(tx => enqueue(tx, now), { isolationLevel: "ReadCommitted" });
  const jobs = await db.job.findMany({
    where: { state: { in: ["RUNNING", "QUEUED"] }, dueAt: { lte: new Date() } },
    orderBy: [{ dueAt: "asc" }, { id: "asc" }], take: 3, select: { id: true },
  });
  const outcomes = await Promise.all(jobs.map(job => runJob(job.id)));
  return { queued, outcomes };
}
