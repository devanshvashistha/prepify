import "server-only";
import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { evaluate, type Evidence, type Evaluation } from "@/lib/competency";
import { rubric } from "@/validation/scoring";
import { db } from "@/server/db";
import { learnerId } from "./student";

type Tx = Prisma.TransactionClient;
export async function currentConfig(tx: Tx = db) {
  const row = await tx.scoringConfig.findFirstOrThrow({ orderBy: { version: "desc" } });
  if (row.algorithm !== 1) throw Error("Unsupported scoring algorithm");
  return { ...row, settings: rubric.parse(row.settings) };
}

// Serialize changes to one learner's evidence and the matching snapshot.
export async function lockLearner(tx: Tx, userId: string) {
  await tx.$queryRaw`SELECT id FROM User WHERE id = ${userId} FOR UPDATE`;
}

export async function capture(tx: Tx, userId: string) {
  const config = await currentConfig(tx);
  const rows = await tx.codingEvent.findMany({
    where: { profile: { userId, disconnectedAt: null } },
    select: { id: true, profileId: true, problemId: true, source: true, outcome: true, difficulty: true,
      topics: true, occurredAt: true, retrievedAt: true, profile: { select: { platform: true } } },
    orderBy: { id: "asc" },
  });
  const evidence: Evidence[] = rows.map(row => ({
    eventId: row.id, profileId: row.profileId, platform: row.profile.platform, problemId: row.problemId,
    source: row.source, outcome: row.outcome, difficulty: row.difficulty, topics: row.topics as string[],
    occurredAt: row.occurredAt?.toISOString() ?? null, retrievedAt: row.retrievedAt.toISOString(),
  }));
  const evaluatedAt = new Date();
  const fingerprint = createHash("sha256").update(JSON.stringify([
    config.version, evaluatedAt.toISOString().slice(0, 10), evidence,
  ])).digest("hex");
  const previous = await tx.competencySnapshot.findFirst({
    where: { userId }, orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }], select: { fingerprint: true },
  });
  if (previous?.fingerprint === fingerprint) return false;
  const result = evaluate(evidence, config.settings, evaluatedAt);
  await tx.competencySnapshot.create({
    data: { userId, configVersion: config.version, evaluatedAt, fingerprint, evidence, result },
    select: { id: true },
  });
  return true;
}

export async function refreshCompetency(userId: string) {
  return db.$transaction(async tx => {
    await lockLearner(tx, userId);
    return capture(tx, userId);
  }, { timeout: 20000 });
}

export async function snapshots(page = 1, limit = 1) {
  const userId = await learnerId();
  const [active, rows] = await Promise.all([
    currentConfig(),
    db.competencySnapshot.findMany({
      where: { userId }, orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit, take: limit + 1,
      select: { id: true, evaluatedAt: true, configVersion: true, result: true,
        config: { select: { algorithm: true, settings: true } } },
    }),
  ]);
  return {
    active: active.version, more: rows.length > limit,
    items: rows.slice(0, limit).map(row => ({
      id: row.id, evaluatedAt: row.evaluatedAt, version: row.configVersion, algorithm: row.config.algorithm,
      settings: rubric.parse(row.config.settings), result: row.result as unknown as Evaluation,
      stale: row.configVersion !== active.version || row.evaluatedAt.toISOString().slice(0, 10) !== new Date().toISOString().slice(0, 10),
    })),
  };
}
