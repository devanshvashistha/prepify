import { z } from "zod";

const databaseUrl = z.string().refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "mysql:" && !!url.hostname && !!decodeURIComponent(url.username)
      && !!decodeURIComponent(url.password) && url.password !== "REPLACE_ME"
      && /^\/[^/]+$/.test(decodeURIComponent(url.pathname))
      && url.port !== "0" && !url.search && !url.hash;
  } catch {
    return false;
  }
}, "Expected mysql://user:password@host:port/database with encoded credentials");

const schema = z.object({
  DATABASE_URL: databaseUrl,
  MYSQL_PUBLIC_KEY_PATH: z.string().trim().min(1).optional(),
  SMTP_URL: z.url({ protocol: /^smtps:$/ }).optional(),
  SMTP_FROM: z.email().optional(),
  TRUSTED_IP_HEADER: z.enum(["x-real-ip", "cf-connecting-ip"]).optional(),
  BETTER_AUTH_SECRET: z.string().trim().min(32, "Use at least 32 random characters"),
  APP_URL: z.url({ protocol: /^https?$/ }).refine((value) =>
    URL.canParse(value) && new URL(value).origin === value, "Expected an HTTP(S) origin"),
}).refine((data) => !!data.SMTP_URL === !!data.SMTP_FROM, {
  message: "Configure SMTP_URL and SMTP_FROM together", path: ["SMTP_URL"],
});

export function readEnv(source: NodeJS.ProcessEnv) {
  const result = schema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues.map(({ path, message }) =>
      `${path.join(".")}: ${message}`);
    throw new Error("Invalid environment. Check .env against .env.example.\n" + problems.join("\n"));
  }
  return result.data;
}
