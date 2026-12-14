import "server-only";
import { db } from "@/server/db";
import type { Academics } from "@/validation/student";

const tierFields = { id: true, name: true, description: true } as const;

export function findProfile(userId: string) {
  return db.studentProfile.findUnique({
    where: { userId },
    select: {
      institution: true, degree: true, discipline: true, graduationYear: true,
      completedAt: true, tier: { select: { ...tierFields, active: true } },
    },
  });
}

export function listActiveTiers() {
  return db.placementTier.findMany({
    where: { active: true }, select: tierFields, orderBy: { name: "asc" },
  });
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
    return true;
  });
}
