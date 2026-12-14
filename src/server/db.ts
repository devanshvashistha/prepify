import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "./env";

function createClient() {
  const url = new URL(env.DATABASE_URL);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const local = ["localhost", "127.0.0.1", "::1"].includes(host);
  const adapter = new PrismaMariaDb({
    host,
    ssl: !local,
    cachingRsaPublicKey: env.MYSQL_PUBLIC_KEY_PATH,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    connectionLimit: 5,
    connectTimeout: 3000,
    acquireTimeout: 5000,
    socketTimeout: 10000,
  });
  return new PrismaClient({ adapter });
}

const globalDb = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const db = globalDb.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalDb.prisma = db;
