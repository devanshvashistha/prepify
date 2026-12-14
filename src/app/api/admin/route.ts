import { origins } from "@/server/auth";
import { applyAdminChange } from "@/server/services/admin";
import { readJson } from "@/server/coding/feed";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 32768) return new Response(null, { status: 413 });
  if (!request.body) return new Response(null, { status: 400 });
  let input;
  try { input = await readJson(request.body, 32768); }
  catch (error) { return new Response(null, { status: error instanceof RangeError ? 413 : 400 }); }
  const status = await applyAdminChange(input);
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}
