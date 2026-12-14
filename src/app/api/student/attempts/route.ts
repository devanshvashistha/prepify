import { origins } from "@/server/auth";
import { attemptAction } from "@/server/services/attempts";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return new Response(null, { status: 415 });
  if (Number(request.headers.get("content-length")) > 4096) return new Response(null, { status: 413 });
  const { status, ...data } = await attemptAction(await request.json().catch(() => null));
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
