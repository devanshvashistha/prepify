import "server-only";
import type { Evaluation } from "@/lib/competency";
import { db } from "@/server/db";
import { rubric } from "@/validation/scoring";
import { learnerId } from "./student";
import { currentConfig, lockLearner } from "./scoring";
import { readGaps, reconcile } from "./gaps";
import { readVersions } from "./roadmap";

export async function studentRoadmap(page?: number) {
  const userId = await learnerId();
  return db.$transaction(async tx => {
    await lockLearner(tx, userId);
    const { current } = await readGaps(tx, userId);
    return { current, ...await readVersions(tx, userId, !!current, page) };
  }, { timeout: 20000 });
}

export async function goalComparison(page?: number) {
  const userId = await learnerId();
  return db.$transaction(async tx => {
    await lockLearner(tx, userId);
    return readGaps(tx, userId, page);
  }, { timeout: 20000 });
}

export async function refreshCompetency(userId: string) {
  return db.$transaction(async tx => {
    await lockLearner(tx, userId);
    return (await reconcile(tx, userId, true)).created;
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
