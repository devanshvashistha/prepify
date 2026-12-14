import { Prisma } from "@/generated/prisma/client";
import { origins } from "@/server/auth";
import { db } from "@/server/db";
import { readJson } from "@/server/coding/feed";
import { currentUser } from "@/server/services/access";
import { grantsFor } from "@/server/services/admin";
import { eligible, runJob } from "@/server/services/jobs";
import { notify } from "@/server/services/notices";
import { operations } from "@/validation/community";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  const actor = await currentUser();
  if (!actor || actor.role !== "ADMIN") return new Response(null, { status: actor ? 403 : 401 });
  if (!request.body || request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return new Response(null, { status: 415 });
  const parsed = operations.safeParse(await readJson(request.body, 8192).catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const input = parsed.data;
  try {
    const result = await db.$transaction(async tx => {
      if (!(await grantsFor(tx, actor.id)).includes("ACCESS")) return 403;
      const actorId = actor.id;
      if (input.action === "schedule") {
        const { sync, evaluate, revision } = input;
        const saved = await tx.schedule.updateMany({ where: { id: 1, revision },
          data: { sync, evaluate, revision: { increment: 1 } } });
        if (!saved.count) return 409;
        await tx.auditEvent.create({ data: { actorId, action: "SCHEDULE_UPDATED", details: JSON.stringify(input) } });
        return 204;
      }
      if (input.action === "message") {
        const target = await tx.user.findFirst({ where: { ...eligible, id: input.userId } });
        if (!target) return 404;
        const notice = await notify(tx, target.id, "admin-" + input.requestId, input.message, "/notifications");
        if (notice.count) await tx.auditEvent.create({ data: { actorId, targetId: target.id,
          action: "NOTICE_SENT", details: "Message " + input.requestId } });
        return 204;
      }
      const source = input.action === "retry" ?
        await tx.job.findFirst({ where: { id: input.id, state: "FAILED" } }) : input;
      if (!source) return 409;
      const { userId, profileId } = source;
      if (!await tx.user.findFirst({ where: { id: userId, ...eligible } })) return 404;
      if (profileId && !await tx.codingProfile.findFirst({ where: { id: profileId, userId, disconnectedAt: null } })) return 404;
      const slot = input.action === "retry" ? "retry-" + input.id : "admin-" + crypto.randomUUID();
      const job = await tx.job.create({ data: { slot, userId, profileId } });
      await tx.auditEvent.create({ data: { actorId, targetId: userId, action: "JOB_REQUESTED",
        details: "Job " + job.id + " · " + (profileId ? "Sync" : "Evaluate") + (input.action === "retry" ? " · Retry " + input.id : "") } });
      return job.id;
    }, { isolationLevel: "Serializable" });
    if (typeof result === "number") return new Response(null, { status: result });
    return Response.json({ outcome: await runJob(result) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2034"].includes(error.code))
      return new Response(null, { status: 409 });
    return new Response(null, { status: 503 });
  }
}
