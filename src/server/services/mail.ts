import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createTransport } from "nodemailer";
import { env } from "@/server/env";

const capture = process.env.NODE_ENV === "development" && env.DEV_MAIL_CAPTURE === "true";
export const canSendMail = !!env.SMTP_URL || capture;

export async function deliverReset(email: string, token: string) {
  const link = `${env.APP_URL}/reset-password#${encodeURIComponent(token)}`;
  const text = `Reset your Prepify password within 15 minutes:\n${link}\n\nIf you didn't request this, ignore this message.`;
  await sendMail(email, "Reset your Prepify password", text);
}

export async function sendMail(email: string, subject: string, text: string) {
  if (env.SMTP_URL && env.SMTP_FROM) {
    const transport = createTransport(env.SMTP_URL);
    await transport.sendMail({ to: email, from: env.SMTP_FROM, subject, text });
  } else if (capture) {
    await mkdir("private/mail", { recursive: true, mode: 0o700 });
    await writeFile(`private/mail/${randomUUID()}.txt`, `To: ${email}\n${text}`, { mode: 0o600 });
  } else throw Error("Mail delivery is not configured");
}
