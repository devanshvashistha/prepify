import { PrismaMariaDb } from "@prisma/adapter-mariadb";

export function databaseAdapter(connection: string, publicKey?: string) {
  const url = new URL(connection);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  return new PrismaMariaDb({
    host,
    ssl: !["localhost", "127.0.0.1", "::1"].includes(host),
    cachingRsaPublicKey: publicKey,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    connectionLimit: 5,
    connectTimeout: 3000,
    acquireTimeout: 5000,
    socketTimeout: 10000,
  });
}
