import { origins } from "@/server/auth";
import { applyAdminChange } from "@/server/services/admin";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 32768) return new Response(null, { status: 413 });
  const status = await applyAdminChange(await request.json().catch(() => null));
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}
