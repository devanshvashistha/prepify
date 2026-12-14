import { db } from "@/server/db";

export async function pingDatabase() {
  await db.$queryRaw`SELECT 1`;
}
