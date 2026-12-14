import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { Prisma, type AdminPermission } from "@/generated/prisma/client";
import { adminChange, permissionLabels, type AdminChange } from "@/validation/admin";
import { db } from "@/server/db";
import { currentUser, requireRole } from "./access";
import { writeCurriculum } from "./curriculum";
import { curriculum } from "@/validation/learning";
import { assessmentEdit } from "@/validation/assessment";
import { writeAssessment } from "./papers";
import { interviewEdit } from "@/validation/interviews";
import { scoringChange } from "@/validation/scoring";
import { tierChange, benchmarkChange } from "@/validation/benchmarks";
import { writePlacement } from "./benchmarks";
import { currentConfig } from "./scoring";
import { moderate } from "./community";
import { review } from "@/validation/community";

type Tx = Prisma.TransactionClient;
const activeAdmin = { role: "ADMIN", status: "ACTIVE", emailVerified: true } as const;

export async function grantsFor(tx: Tx, id: string) {
  const rows = await tx.adminGrant.findMany({
    where: { userId: id, user: activeAdmin }, select: { permission: true },
  });
  return rows.map(row => row.permission);
}

export const adminViewer = cache(async () => {
  const user = await requireRole("ADMIN");
  return { id: user.id, name: user.name, grants: await grantsFor(db, user.id) };
});

export async function requirePermission(permission: AdminPermission) {
  const viewer = await adminViewer();
  if (!viewer.grants.includes(permission)) redirect("/admin");
  return viewer;
}

type AccountChange = Extract<AdminChange, { action: "access" | "status" }>;

async function changeAccount(tx: Tx, actorId: string, grants: AdminPermission[], input: AccountChange) {
  const full = grants.includes("ACCESS");
  if (!full && (input.action === "access" || !grants.includes("STUDENTS"))) return 403;
  const target = await tx.user.findUnique({
    where: { id: input.id },
    select: {
      id: true, role: true, status: true, updatedAt: true, emailVerified: true,
      grants: { select: { permission: true } },
    },
  });
  if (!target) return 404;
  // Compare stored IDs because MySQL may resolve case variants to the same user.
  if (target.id === actorId) return 403;
  if (target.role === "ADMIN" && !full) return 403;
  if (target.updatedAt.toISOString() !== input.version) return 409;

  let details: string;
  if (input.action === "status") {
    if (target.status === input.status) return 409;
    details = `${target.status} → ${input.status}`;
    await tx.user.update({ where: { id: target.id }, data: { status: input.status } });
  } else {
    if (input.role === "ADMIN" && (!target.emailVerified || target.status !== "ACTIVE")) return 409;
    const describe = (role: string, list: AdminPermission[]) =>
      [role, ...list.sort().map(p => permissionLabels[p])].join(" · ");
    const before = describe(target.role, target.grants.map(g => g.permission));
    const after = describe(input.role, input.permissions);
    if (before === after) return 409;
    details = `${before} → ${after}`;
    await tx.user.update({ where: { id: target.id }, data: { role: input.role } });
    await tx.adminGrant.deleteMany({ where: { userId: target.id } });
    if (input.permissions.length) {
      await tx.adminGrant.createMany({
        data: input.permissions.map(permission => ({ userId: target.id, permission })),
      });
    }
  }
  await tx.session.deleteMany({ where: { userId: target.id } });
  await tx.auditEvent.create({ data: {
    actorId, targetId: target.id, details,
    action: input.action === "status" ? "STATUS_CHANGED" : "ACCESS_CHANGED",
  } });
  return 200;
}

async function changeSubject(tx: Tx, actorId: string, input: Exclude<AdminChange, AccountChange>) {
  if (input.action === "create") {
    const { name, description } = input;
    const subject = await tx.subject.create({ data: { name, description } });
    await tx.auditEvent.create({ data: {
      actorId, subjectId: subject.id, action: "SUBJECT_CREATED", details: `${name} — ${description}`,
    } });
    return 201;
  }
  const subject = await tx.subject.findUnique({ where: { id: input.id } });
  if (!subject) return 404;
  if (subject.updatedAt.toISOString() !== input.version) return 409;

  let action: string;
  let details = subject.name;
  if (input.action === "archive") {
    if (subject.archived === input.archived) return 409;
    action = input.archived ? "SUBJECT_ARCHIVED" : "SUBJECT_RESTORED";
    await tx.subject.update({ where: { id: input.id }, data: { archived: input.archived } });
  } else {
    const { name, description } = input;
    if (subject.archived || (subject.name === name && subject.description === description)) return 409;
    action = "SUBJECT_EDITED";
    details = `${subject.name} — ${subject.description} → ${name} — ${description}`;
    await tx.subject.update({ where: { id: input.id }, data: { name, description } });
  }
  await tx.auditEvent.create({ data: { actorId, subjectId: subject.id, action, details } });
  return 200;
}

export async function applyAdminChange(body: unknown) {
  const actor = await currentUser();
  if (!actor) return 401;
  if (actor.role !== "ADMIN") return 403;
  const result = adminChange.or(curriculum).or(assessmentEdit).or(interviewEdit).or(scoringChange)
    .or(tierChange).or(benchmarkChange).or(review).safeParse(body);
  if (!result.success) return 400;
  const input = result.data;
  try {
    return await db.$transaction(async tx => {
      // Re-read grants inside the same transaction as the write and audit event.
      const grants = await grantsFor(tx, actor.id);
      if (input.action === "access" || input.action === "status") {
        return changeAccount(tx, actor.id, grants, input);
      }
      if (input.action === "tier" || input.action === "benchmark") {
        if (!grants.includes("ACCESS")) return 403;
        return writePlacement(tx, actor.id, input);
      }
      if (input.action === "scoring") {
        if (!grants.includes("ACCESS")) return 403;
        const old = await currentConfig(tx);
        if (old.version !== input.version || JSON.stringify(old.settings) === JSON.stringify(input.settings)) return 409;
        const next = await tx.scoringConfig.create({ data: {
          version: old.version + 1, settings: input.settings, algorithm: old.algorithm, rationale: input.rationale,
        } });
        await tx.auditEvent.create({ data: { actorId: actor.id, action: "SCORING_UPDATED",
          details: JSON.stringify({ previous: old.version, current: next.version, settings: input.settings, rationale: next.rationale }) } });
        return 201;
      }
      if (!grants.includes("CONTENT")) return 403;
      if (input.action === "review") return moderate(tx, actor.id, input);
      if (input.action === "interview") {
        const { existing, category, difficulty, prompt, guidance, reference, published } = input;
        const fields = { category, difficulty, prompt, guidance, reference, published };
        const before = existing && await tx.interviewQuestion.findUnique({ where: { id: existing.id } });
        if (existing && before?.revision !== existing.revision) return 409;
        const after = before ? await tx.interviewQuestion.update({
          where: { id: before.id }, data: { ...fields, revision: { increment: 1 } },
        }) : await tx.interviewQuestion.create({ data: fields });
        await tx.auditEvent.create({ data: {
          actorId: actor.id, action: before ? "INTERVIEW_UPDATED" : "INTERVIEW_CREATED",
          details: JSON.stringify({ before, after }),
        } });
        return before ? 200 : 201;
      }
      if (input.action === "paper" || input.action === "question") return writeAssessment(tx, actor.id, input);
      if (input.action === "curriculum") return writeCurriculum(tx, actor.id, input);
      return changeSubject(tx, actor.id, input);
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return 422;
      if (error.code === "P2034") return 409;
    }
    throw error;
  }
}
