import { checkDatabase } from "@/server/services/health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const database = await checkDatabase();
  return Response.json({ database }, {
    status: database === "connected" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
