import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { databaseAdapter } from "./database-adapter";
import { env } from "./env";

function createClient() {
  const adapter = databaseAdapter(env.DATABASE_URL, env.MYSQL_PUBLIC_KEY_PATH);
  return new PrismaClient({ adapter });
}

const globalDb = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const db = globalDb.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalDb.prisma = db;
