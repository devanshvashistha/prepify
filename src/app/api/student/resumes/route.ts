import { origins } from "@/server/auth";
import { studentAccess } from "@/server/services/student";
import { db } from "@/server/db";
import { uploadResume } from "@/server/services/resumes";
import { maxPdfBytes } from "@/validation/resumes";

const maxRequest = maxPdfBytes + 16384;
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return reply(403);
  const access = await studentAccess();
  if (access.status !== 200) return reply(access.status);
  const type = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data;/i.test(type) || !request.body) return reply(415);
  if (Number(request.headers.get("content-length")) > maxRequest) return reply(413);
  try {
    const recent = await db.resumeVersion.count({
      where: { userId: access.userId, uploadedAt: { gte: new Date(Date.now() - 60000) } },
    });
    if (recent >= 10) return reply(429);
    const reader = request.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxRequest) {
        await reader.cancel();
        return reply(413);
      }
      chunks.push(new Uint8Array(value));
    }
    const form = await new Response(new Blob(chunks), { headers: { "Content-Type": type } }).formData().catch(() => null);
    if (!form) return reply(400);
    return reply(await uploadResume(access.userId, form));
  } catch {
    return reply(503);
  }
}
