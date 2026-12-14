import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { sendMail } from "./mail";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const key = (id: string) => "email-confirm:" + digest(id);

export async function sendConfirmation(id: string, email: string) {
  const user = await db.user.findUnique({
    where: { id, email, status: "ACTIVE", emailVerified: false },
    select: { email: true },
  });
  if (!user) return;

  // One outstanding secret per account, bound to its current address.
  const token = id + "." + randomBytes(32).toString("hex");
  const identifier = key(id);
  const value = digest(token + ":" + user.email);
  const expiresAt = new Date(Date.now() + 30 * 60_000);
  await db.verification.upsert({
    where: { identifier },
    create: { id: randomUUID(), identifier, value, expiresAt },
    update: { value, expiresAt },
  });

  const link = `${env.APP_URL}/verify-email#${token}`;
  await sendMail(email, "Verify your Prepify email", [
    "Open this link within 30 minutes to verify your Prepify email automatically.",
    link,
    "Only open it if you created this account. Otherwise, ignore this message.",
  ].join("\n\n"));
}

export async function confirmEmail(token: string) {
  const [id] = token.split(".");
  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id, status: "ACTIVE", emailVerified: false },
      select: { email: true },
    });
    if (!user) return false;
    // A conditional delete prevents two concurrent confirmations from both succeeding.
    const consumed = await tx.verification.deleteMany({
      where: {
        identifier: key(id),
        value: digest(token + ":" + user.email),
        expiresAt: { gt: new Date() },
      },
    });
    if (consumed.count !== 1) return false;
    const updated = await tx.user.updateMany({
      where: { id, email: user.email, status: "ACTIVE", emailVerified: false },
      data: { emailVerified: true },
    });
    await tx.session.deleteMany({ where: { userId: id } });
    return updated.count === 1;
  });
}
