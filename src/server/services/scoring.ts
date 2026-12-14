import "server-only";
import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { evaluate, type Evidence, type Evaluation } from "@/lib/competency";
import { rubric, dimensions, labels } from "@/validation/scoring";
import { notify } from "./notices";
import { db } from "@/server/db";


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

export async function captureScore(tx: Tx, userId: string) {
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
    where: { userId }, orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }], select: { fingerprint: true, result: true },
  });
  if (previous?.fingerprint === fingerprint) return false;
  const result = evaluate(evidence, config.settings, evaluatedAt);
  const saved = await tx.competencySnapshot.create({
    data: { userId, configVersion: config.version, evaluatedAt, fingerprint, evidence, result },
    select: { id: true },
  });
  const prior = previous?.result as unknown as Evaluation | undefined;
  const changes = dimensions.flatMap(key => {
    const before = prior?.scores[key].score ?? null;
    const after = result.scores[key].score;
    if (before === after || (before !== null && after !== null && Math.abs(before - after) < 5)) return [];
    return [labels[key] + " " + (before ?? "unavailable") + " → " + (after ?? "unavailable")];
  });
  if (changes.length) await notify(tx, userId, "score-" + saved.id, changes.join(" · "), "/competency");
  return true;
}
