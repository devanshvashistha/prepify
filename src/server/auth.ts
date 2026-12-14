import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { after } from "next/server";
import { db } from "./db";
import { env } from "./env";
import { deliverReset } from "./services/recovery";
import { password } from "@/validation/auth";

export const origins = [env.APP_URL];
if (process.env.NODE_ENV === "development" && env.APP_URL === "http://localhost:3000") {
  origins.push("http://127.0.0.1:3000");
}

export const auth = betterAuth({
  appName: "Prepify",
  baseURL: env.APP_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: origins,
  database: prismaAdapter(db, { provider: "mysql", transaction: true }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: password.minLength ?? undefined,
    maxPasswordLength: password.maxLength ?? undefined,
    autoSignIn: false,
    resetPasswordTokenExpiresIn: 900,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, token }) {
      after(async () => {
        try {
          await deliverReset(user.email, token);
        } catch {
          console.error("Password recovery delivery failed.");
        }
      });
    },
  },
  verification: { storeIdentifier: "hashed" },
  session: { expiresIn: 60 * 60 * 24 * 7, disableSessionRefresh: true },
  databaseHooks: {
    session: { create: { before: async (session) => {
      const user = await db.user.findUnique({
        where: { id: session.userId }, select: { status: true },
      });
      return user?.status === "ACTIVE" ? { data: session } : false;
    } } },
  },
  advanced: {
    ipAddress: { ipAddressHeaders: env.TRUSTED_IP_HEADER ? [env.TRUSTED_IP_HEADER] : [] },
  },
  rateLimit: { enabled: true, storage: "database", window: 60, max: 30 },
});
