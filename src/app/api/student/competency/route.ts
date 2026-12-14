import { origins } from "@/server/auth";
import { studentAccess } from "@/server/services/student";
import { refreshCompetency } from "@/server/services/competency";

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
  const created = await refreshCompetency(access.userId);
  return Response.json({ created }, { headers: { "Cache-Control": "no-store" } });
}
