import { origins } from "@/server/auth";
import { readJson } from "@/server/coding/feed";
import { studentAccess } from "@/server/services/student";
import { updateCommunity } from "@/server/services/community";

export async function POST(request: Request) {
  if (!origins.includes(request.headers.get("origin") ?? "")) return new Response(null, { status: 403 });
  const viewer = await studentAccess();
  if (viewer.status !== 200) return new Response(null, { status: viewer.status });
  if (!request.body || request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return new Response(null, { status: 415 });
  let body;
  try { body = await readJson(request.body, 32768); }
  catch (error) { return new Response(null, { status: error instanceof RangeError ? 413 : 400 }); }
  return new Response(null, { status: await updateCommunity(viewer.userId, body) });
}
