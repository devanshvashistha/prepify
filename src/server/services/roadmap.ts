import "server-only";
import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { buildPlan, explain, type Plan } from "@/lib/roadmap";
import type { Comparison } from "@/lib/gaps";
import { readCourses } from "@/server/repositories/courses";
import { notify } from "./notices";

type Tx = Prisma.TransactionClient;

// The caller holds the same learner lock as scoring, goal and completion writes.
export async function recordRoadmap(tx: Tx, userId: string, gapId: string) {
  const gap = await tx.gapSnapshot.findFirstOrThrow({
    where: { id: gapId, selection: { userId }, competency: { userId } },
    select: { result: true, selection: { select: { tier: { select: { id: true, name: true } } } } },
  });
  const { tier } = gap.selection;
  const rows = gap.result as unknown as Comparison;
  const [course] = rows.some(r => r.priority) ? await readCourses(tx, userId, "dsa") : [];
  const plan = buildPlan(tier.id, tier.name, rows, course?.topics ?? []);
  const fingerprint = createHash("sha256").update(JSON.stringify(plan)).digest("hex");
  const previous = await tx.roadmapVersion.findFirst({
    where: { userId }, orderBy: { version: "desc" }, select: { version: true, fingerprint: true, plan: true },
  });
  if (previous?.fingerprint === fingerprint) return;
  const changes = explain(previous ? previous.plan as unknown as Plan : null, plan);
  const saved = await tx.roadmapVersion.create({
    data: { userId, version: (previous?.version ?? 0) + 1, gapId, fingerprint, plan, changes },
    select: { id: true },
  });
  const before = previous?.plan as unknown as Plan | undefined;
  const structure = (p: Plan) => JSON.stringify([p.tierId, p.priorities, p.steps.map(step =>
    [step.id, step.prerequisites.map(req => req.id), step.tasks.map(t => [t.id, t.revision])])]);
  if ((before?.steps.length || plan.steps.length) && (!before || structure(before) !== structure(plan))) {
    await notify(tx, userId, "plan-" + saved.id, "Your " + tier.name + " roadmap changed. Review priorities and tasks.", "/roadmap");
  }
}

export async function readVersions(tx: Tx, userId: string, active: boolean, page?: number) {
  const where = { userId, gap: { selection: { userId }, competency: { userId } } };
  const select = {
    version: true, createdAt: true, plan: true, changes: true,
    gap: { select: { evaluatedAt: true, benchmark: { select: { version: true } },
      competency: { select: { configVersion: true } } } },
  } as const;
  const latest = active ? await tx.roadmapVersion.findFirstOrThrow({
    where, select, orderBy: { version: "desc" },
  }) : null;
  const rows = page ? await tx.roadmapVersion.findMany({
    where: { ...where, ...(latest && { version: { lt: latest.version } }) },
    select, orderBy: { version: "desc" }, skip: (page - 1) * 5, take: 6,
  }) : [];
  function view(row: typeof rows[number]) {
    return { ...row, plan: row.plan as unknown as Plan, changes: row.changes as string[] };
  }
  return { latest: latest && view(latest), history: rows.slice(0, 5).map(view), more: rows.length > 5 };
}
