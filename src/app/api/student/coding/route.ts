import { origins } from "@/server/auth";
import { codingAction } from "@/server/coding/sync";
import { readJson } from "@/server/coding/feed";
import { maxImport } from "@/validation/coding";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return new Response(null, { status: 415 });
  if (Number(request.headers.get("content-length")) > maxImport) return new Response(null, { status: 413 });
  if (!request.body) return new Response(null, { status: 400 });
  let body;
  try {
    body = await readJson(request.body);
  } catch (error) {
    return new Response(null, { status: error instanceof RangeError ? 413 : 400 });
  }
  const { status, ...result } = await codingAction(body);
  return new Response(status === 204 ? null : JSON.stringify(result), {
    status, headers: { "Cache-Control": "no-store", "Content-Type": "application/json" },
  });
}
