import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { AdminPermission, PrismaClient } from "../src/generated/prisma/client";
import { registration } from "../src/validation/auth";
import { databaseAdapter } from "../src/server/database-adapter";

const input = registration.safeParse({
  name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD,
});
const connection = process.env.MIGRATION_DATABASE_URL;
if (!connection || !input.success) {
  throw new Error("Set MIGRATION_DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (12–128 characters).");
}
const db = new PrismaClient({
  adapter: databaseAdapter(connection, process.env.MYSQL_PUBLIC_KEY_PATH),
});
try {
  const { name, email, password } = input.data;
  const id = randomUUID();
  const hash = await hashPassword(password);
  await db.$transaction(async (tx) => {
    if (await tx.user.count({ where: { role: "ADMIN" } })) {
      throw new Error("An administrator already exists");
    }
    await tx.user.create({ data: {
      id, name, email, role: "ADMIN",
      grants: { create: Object.values(AdminPermission).map(permission => ({ permission })) },
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: hash } },
      auditEvents: { create: { action: "ADMIN_BOOTSTRAPPED" } },
    } });
  }, { isolationLevel: "Serializable" });
  console.log("Administrator created. Request a link at /resend-verification and verify before signing in.");
} catch {
  console.error("Bootstrap failed. Check database access and ensure no admin or matching email exists.");
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
