import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import type { PlacementChange } from "@/validation/benchmarks";

export async function writePlacement(tx: Prisma.TransactionClient, actorId: string, input: PlacementChange) {
  const before = input.existing && await tx.placementTier.findUnique({ where: { id: input.existing.id } });
  if (input.existing && before?.revision !== input.existing.revision) return 409;
  const audit = (action: string, after: unknown) => tx.auditEvent.create({
    data: { actorId, action, details: JSON.stringify({ before, after }) },
  });
  if (input.action === "tier") {
    const { name, description, active } = input;
    const data = { name, description, active };
    if (before) {
      if (before.name === name && before.description === description && before.active === active) return 409;
      if (before.active && !active && await tx.placementTier.count({ where: { active: true } }) <= 1) return 409;
    }
    const tier = before
      ? await tx.placementTier.update({ where: { id: before.id }, data: { ...data, revision: { increment: 1 } } })
      : await tx.placementTier.create({ data: { ...data, id: randomUUID() } });
    await audit(before ? "TIER_UPDATED" : "TIER_CREATED", tier);
    return before ? 200 : 201;
  }
  if (!before) return 409;
  const tierId = before.id;
  const latest = await tx.benchmark.findFirst({ where: { tierId }, orderBy: { version: "desc" } });
  const { targets, description, rationale } = input;
  const benchmark = await tx.benchmark.create({
    data: { tierId, version: (latest?.version ?? 0) + 1, targets, description, rationale },
  });
  await tx.placementTier.update({ where: { id: tierId }, data: { revision: { increment: 1 } } });
  await audit("BENCHMARK_CREATED", benchmark);
  return 201;
}
