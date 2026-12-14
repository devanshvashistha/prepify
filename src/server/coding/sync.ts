import "server-only";
import { Prisma, type CodingPlatform, type CodingProfile, type SyncState } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { codingCommand } from "@/validation/coding";
import { studentAccess } from "@/server/services/student";
import { lockLearner } from "@/server/services/scoring";
import { reconcile } from "@/server/services/gaps";
import { adapters, type NormalizedEvent } from "./adapters";
import { requestFeed } from "./feed";

export function configured(platform: CodingPlatform) {
  return !!env[`${platform}_FEED_URL`];
}

type Batch = { received: number; events: NormalizedEvent[] };
type Input = { source: "FEED" } | { source: "FILE"; data: unknown };
const interrupted = { state: "INTERRUPTED", active: null } as const;

async function finish(profile: CodingProfile, runId: string, source: Input["source"], batch: Batch) {
  return db.$transaction(async tx => {
    await lockLearner(tx, profile.userId);
    const now = new Date();
    const claimed = await tx.codingSync.updateMany({
      where: { id: runId, active: true, profile: { userId: profile.userId, disconnectedAt: null } },
      data: { state: "SUCCESS", finishedAt: now, active: null },
    });
    if (!claimed.count) return false;
    const profileId = profile.id;
    const existing = await tx.codingEvent.findMany({
      where: { profileId, source, eventKey: { in: batch.events.map(e => e.eventKey) } },
    });
    const byKey = new Map(existing.map(e => [e.eventKey, e]));
    const inserts: Prisma.CodingEventCreateManyInput[] = [];
    for (const event of batch.events) {
      const old = byKey.get(event.eventKey);
      if (!old) {
        inserts.push({ ...event, profileId, source, retrievedAt: now });
        continue;
      }
      const topics = [...new Set([...(old.topics as string[]), ...event.topics])];
      const changes = {
        title: event.title ?? old.title, difficulty: event.difficulty ?? old.difficulty,
        outcome: old.outcome === "SOLVED" ? old.outcome : event.outcome ?? old.outcome,
        occurredAt: event.occurredAt ?? old.occurredAt, topics,
      };
      if (changes.title !== old.title || changes.difficulty !== old.difficulty || changes.outcome !== old.outcome ||
        changes.occurredAt?.getTime() !== old.occurredAt?.getTime() || topics.length !== (old.topics as string[]).length) {
        await tx.codingEvent.update({ where: { id: old.id }, data: { ...changes, retrievedAt: now } });
      }
    }
    if (inserts.length) await tx.codingEvent.createMany({ data: inserts });
    const fields = {
      problemId: batch.events.length, title: batch.events.filter(e => e.title).length,
      topics: batch.events.filter(e => e.topics.length).length,
      difficulty: batch.events.filter(e => e.difficulty).length,
      outcome: batch.events.filter(e => e.outcome).length,
      occurredAt: batch.events.filter(e => e.occurredAt).length,
    };
    await tx.codingSync.update({ where: { id: runId }, data: {
      received: batch.received, added: inserts.length, fields, finishedAt: new Date(),
    } });
    await tx.codingProfile.update({ where: { id: profileId, disconnectedAt: null },
      data: source === "FEED" ? { lastSyncAt: now } : { lastImportAt: now } });
    await reconcile(tx, profile.userId, true);
    return true;
  }, { timeout: 20000 });
}

// Only trusted callers supply the session owner. Never hold a transaction across network I/O.
export async function synchronize(userId: string, profileId: string, input: Input) {
  const { source } = input;
  const reservation = await db.$transaction(async tx => {
    const profile = await tx.codingProfile.findFirst({ where: { id: profileId, userId, disconnectedAt: null } });
    if (!profile) return { status: 404 };
    const cutoff = new Date(Date.now() - 60000);
    await tx.codingSync.updateMany({
      where: { profileId, active: true, startedAt: { lt: cutoff } },
      data: { ...interrupted, finishedAt: new Date() },
    });
    const recent = await tx.codingSync.count({ where: { profile: { userId }, startedAt: { gt: cutoff } } });
    if (recent >= 20) return { status: 429 };
    const run = await tx.codingSync.create({ data: { profileId: profile.id, source } });
    return { profile, run };
  }, { isolationLevel: "Serializable" });
  if (!reservation.run) return { status: reservation.status };
  const { run, profile } = reservation;
  async function fail(state: SyncState) {
    await db.codingSync.updateMany({ where: { id: run.id, active: true },
      data: { state, active: null, finishedAt: new Date() } });
    return { status: state === "INVALID_DATA" && source === "FILE" ? 422 : 200, state };
  }
  try {
    const { platform, handle } = profile;
    const result = input.source === "FILE" ? input : await requestFeed(
      env[`${platform}_FEED_URL`], env[`${platform}_FEED_TOKEN`], handle);
    if ("error" in result) return await fail(result.error);
    const batch = adapters[platform].normalize(handle, result.data);
    if (!batch) return await fail("INVALID_DATA");
    const saved = await finish(profile, run.id, source, batch);
    return saved ? { status: 200, state: "SUCCESS" as const } : { status: 409 };
  } catch {
    return fail("FAILED");
  }
}

export async function codingAction(body: unknown) {
  const viewer = await studentAccess();
  if (viewer.status !== 200) return { status: viewer.status };
  const { userId } = viewer;
  const parsed = codingCommand.safeParse(body);
  if (!parsed.success) return { status: 400 };
  const input = parsed.data;
  try {
    if (input.action === "connect") {
      const { platform } = input;
      const handle = adapters[platform].parseProfile(input.profile);
      if (!handle) return { status: 400 };
      const where = { userId_platform_handle: { userId, platform, handle } };
      const prior = await db.codingProfile.findUnique({ where });
      if (prior && !prior.disconnectedAt) return { status: 409 };
      if (await db.codingProfile.count({ where: { userId, connectedAt: { gt: new Date(Date.now() - 60000) } } }) >= 10) {
        return { status: 429 };
      }
      const profile = prior ? await db.$transaction(async tx => {
        await lockLearner(tx, userId);
        const restored = await tx.codingProfile.update({
          where: { id: prior.id, userId, disconnectedAt: { not: null } },
          data: { disconnectedAt: null, connectedAt: new Date() },
        });
        await reconcile(tx, userId, true);
        return restored;
      }) : await db.codingProfile.create({ data: { userId, platform, handle } });
      return await synchronize(userId, profile.id, { source: "FEED" });
    }
    if (input.action === "disconnect") {
      return await db.$transaction(async tx => {
        await lockLearner(tx, userId);
        const result = await tx.codingProfile.updateMany({
          where: { id: input.id, userId, disconnectedAt: null }, data: { disconnectedAt: new Date() },
        });
        if (!result.count) return { status: 404 };
        await tx.codingSync.updateMany({ where: { profileId: input.id, active: true },
          data: { ...interrupted, finishedAt: new Date() } });
        await reconcile(tx, userId, true);
        return { status: 204 };
      });
    }
    return await synchronize(userId, input.id, input.action === "sync" ? { source: "FEED" } :
      { source: "FILE", data: input.data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2025", "P2034"].includes(error.code)) {
      return { status: 409 };
    }
    return { status: 503 };
  }
}
