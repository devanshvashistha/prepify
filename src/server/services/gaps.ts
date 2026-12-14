import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { Evaluation } from "@/lib/competency";
import { compare, type Comparison } from "@/lib/gaps";
import { targets } from "@/validation/benchmarks";
import { captureScore } from "./scoring";
import { recordRoadmap } from "./roadmap";
import type { Course } from "@/server/repositories/courses";

type Tx = Prisma.TransactionClient;
const latest = (tx: Tx, userId: string) => tx.competencySnapshot.findFirst({
  where: { userId }, orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }],
  select: { id: true, result: true },
});

// Call under lockLearner. A goal switch reuses the exact score, even across a UTC boundary.
export async function reconcile(tx: Tx, userId: string, rescore = false, courses?: Course[]) {
  let score = rescore ? null : await latest(tx, userId);
  const created = !score && await captureScore(tx, userId);
  score ??= await latest(tx, userId);
  if (!score) throw Error("Missing competency snapshot");
  const profile = await tx.studentProfile.findUniqueOrThrow({ where: { userId }, select: { tierId: true } });
  const current = profile.tierId && await tx.goalSelection.findFirst({
    where: { userId, tierId: profile.tierId }, orderBy: [{ evaluationRequestedAt: "desc" }, { id: "desc" }],
  });
  let currentId: string | null = null;
  const pending = await tx.goalSelection.findMany({
    where: { userId, evaluatedAt: null, tier: { active: true, benchmarks: { some: {} } } },
    orderBy: [{ evaluationRequestedAt: "asc" }, { id: "asc" }],
    take: 25,
  });
  // Process legacy requests at actual evaluation time. Keep blocked requests pending.
  const requests = pending.filter(item => item.id !== (current && current.id));
  if (current) requests.push(current);
  for (const selection of requests) {
    const benchmark = await tx.benchmark.findFirst({
      where: { tierId: selection.tierId, tier: { active: true } }, orderBy: { version: "desc" },
      include: { tier: { select: { name: true } } },
    });
    if (!benchmark) continue;
    const refs = { selectionId: selection.id, competencyId: score.id, benchmarkId: benchmark.id };
    const saved = await tx.gapSnapshot.findUnique({
      where: { selectionId_competencyId_benchmarkId: refs }, select: { id: true, result: true },
    }) ?? await tx.gapSnapshot.create({
      data: { ...refs, tierName: benchmark.tier.name,
        result: compare((score.result as unknown as Evaluation).scores, targets.parse(benchmark.targets)) },
      select: { id: true, result: true },
    });
    if (!selection.evaluatedAt) await tx.goalSelection.update({
      where: { id: selection.id }, data: { evaluatedAt: new Date() },
    });
    if (current && current.id === selection.id) {
      currentId = saved.id;
      await recordRoadmap(tx, userId, saved.id, { id: selection.tierId, name: benchmark.tier.name },
        saved.result as unknown as Comparison, courses);
    }
  }
  return { created, currentId };
}

export async function readGaps(tx: Tx, userId: string, page?: number, courses?: Course[]) {
  const { currentId } = await reconcile(tx, userId, false, courses);
  const select = {
    id: true, tierName: true, result: true, evaluatedAt: true,
    selection: { select: { evaluationRequestedAt: true, tier: { select: { name: true } } } },
    competency: { select: { configVersion: true, evaluatedAt: true } },
    benchmark: { select: { description: true, version: true, rationale: true, effectiveAt: true } },
  } as const;
  const owner = { selection: { userId }, competency: { userId } };
  const current = currentId ? await tx.gapSnapshot.findFirstOrThrow({
    where: { ...owner, id: currentId }, select,
  }) : null;
  const history = page ? await tx.gapSnapshot.findMany({
    where: { ...owner, ...(currentId && { id: { not: currentId } }) }, select,
    orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }], skip: (page - 1) * 10, take: 11,
  }) : [];
  function report(row: typeof history[number]) {
    return { ...row, result: row.result as unknown as Comparison };
  }
  return { current: current && report(current), history: history.slice(0, 10).map(report), more: history.length > 10 };
}
