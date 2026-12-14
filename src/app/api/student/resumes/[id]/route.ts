import { origins } from "@/server/auth";
import { studentAccess } from "@/server/services/student";
import { changeResume, downloadResume } from "@/server/services/resumes";
import { resumeId } from "@/validation/resumes";

type Context = RouteContext<"/api/student/resumes/[id]">;
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const reply = (status: number) => new Response(null, { status, headers });

export async function GET(_request: Request, { params }: Context) {
  const access = await studentAccess();
  if (access.status !== 200) return reply(access.status);
  const { id } = await params;
  if (!resumeId.safeParse(id).success) return reply(404);
  try {
    const row = await downloadResume(access.userId, id);
    if (!row?.pdf) return reply(404);
    return new Response(new Uint8Array(row.pdf), { headers: {
      ...headers, "Content-Type": "application/pdf", "Content-Length": String(row.pdf.byteLength),
      "Content-Disposition": 'attachment; filename="resume-v' + row.number + '.pdf"',
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
    } });
  } catch {
    return reply(503);
  }
}

export async function POST(request: Request, { params }: Context) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return reply(403);
  const access = await studentAccess();
  if (access.status !== 200) return reply(access.status);
  const { id } = await params;
  if (!resumeId.safeParse(id).success) return reply(404);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return reply(415);
  if (Number(request.headers.get("content-length")) > 4096) return reply(413);
  try {
    return reply(await changeResume(access.userId, id, await request.json().catch(() => null)));
  } catch {
    return reply(503);
  }
}
