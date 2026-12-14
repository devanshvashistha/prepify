import { timingSafeEqual } from "node:crypto";
import { env } from "@/server/env";
import { tick } from "@/server/services/jobs";

export async function POST(request: Request) {
  if (!env.JOB_SECRET) return new Response(null, { status: 503 });
  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + env.JOB_SECRET);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return new Response(null, { status: 401 });
  }
  return Response.json(await tick(), { headers: { "Cache-Control": "no-store" } });
}
