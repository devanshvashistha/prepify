import "server-only";
import { db } from "@/server/db";
import type { Academics } from "@/validation/student";
import { lockLearner } from "@/server/services/scoring";
import { reconcile } from "@/server/services/gaps";
import { targets } from "@/validation/benchmarks";

const tierFields = { id: true, name: true, description: true } as const;

export function findProfile(userId: string) {
  return db.studentProfile.findUnique({
    where: { userId },
    select: {
      institution: true, degree: true, discipline: true, graduationYear: true, deletionRequestedAt: true,
      completedAt: true, tier: { select: { ...tierFields, active: true } },
    },
  });
}

export function changeDeletionRequest(userId: string, requested: boolean) {
  return db.$transaction(async tx => {
    const { count } = await tx.studentProfile.updateMany({
      where: { userId, deletionRequestedAt: requested ? null : { not: null } },
      data: { deletionRequestedAt: requested ? new Date() : null },
    });
    if (!count) return false;
    await tx.auditEvent.create({ data: {
      actorId: userId, targetId: userId,
      action: requested ? "DELETION_REQUESTED" : "DELETION_CANCELLED",
    } });
    return true;
  });
}

export async function listActiveTiers() {
  const tiers = await db.placementTier.findMany({
    where: { active: true }, orderBy: { name: "asc" },
    select: { ...tierFields, benchmarks: { orderBy: { version: "desc" }, take: 1,
      select: { targets: true, description: true, version: true } } },
  });
  return tiers.map(({ benchmarks: [b], ...tier }) => ({
    ...tier, benchmark: b ? { ...b, targets: targets.parse(b.targets) } : null,
  }));
}

export async function saveAcademics(userId: string, input: Academics) {
  const { name, institution, discipline, degree, graduationYear } = input;
  const data = { institution, discipline, graduationYear, degree: degree || null };
  return db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { name } });
    const profile = await tx.studentProfile.upsert({
      where: { userId }, create: { userId, ...data }, update: data,
      select: { completedAt: true },
    });
    return !!profile.completedAt;
  });
}

export function saveGoal(userId: string, tierId: string) {
  return db.$transaction(async (tx) => {
    await lockLearner(tx, userId);
    await tx.$queryRaw`SELECT id FROM PlacementTier WHERE id = ${tierId} FOR SHARE`;
    const tier = await tx.placementTier.findUnique({ where: { id: tierId, active: true } });
    if (!tier || tier.id !== tierId) return false;
    const profile = await tx.studentProfile.findUnique({
      where: { userId }, select: { tierId: true, completedAt: true },
    });
    if (!profile) return false;
    if (profile.tierId === tierId) return true;

    // A stale concurrent write must not create a second evaluation request.
    const changed = await tx.studentProfile.updateMany({
      where: { userId, tierId: profile.tierId },
      data: { tierId, completedAt: profile.completedAt ?? new Date() },
    });
    if (!changed.count) return false;
    await tx.goalSelection.create({ data: { userId, tierId } });
    await reconcile(tx, userId);
    return true;
  }, { timeout: 20000 });
}
