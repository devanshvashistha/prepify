import { origins } from "@/server/auth";
import { studentAccess } from "@/server/services/student";
import { db } from "@/server/db";
import { runJob } from "@/server/services/jobs";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  const access = await studentAccess();
  if (access.status !== 200) return new Response(null, { status: access.status });
  // Next can supply a stream even for an empty POST. Reject any payload.
  if (request.body) {
    const reader = request.body.getReader();
    if (!(await reader.read()).done) {
      await reader.cancel();
      return new Response(null, { status: 400 });
    }
  }
  const recent = await db.job.count({ where: { userId: access.userId, profileId: null,
    createdAt: { gt: new Date(Date.now() - 60000) } } });
  if (recent >= 20) return new Response(null, { status: 429 });
  const job = await db.job.create({ data: { userId: access.userId, slot: "manual-" + crypto.randomUUID() } });
  const outcome = await runJob(job.id);
  if (!["EVALUATED", "UNCHANGED"].includes(outcome)) return new Response(null, { status: 503 });
  const created = outcome === "EVALUATED";
  return Response.json({ created }, { headers: { "Cache-Control": "no-store" } });
}
