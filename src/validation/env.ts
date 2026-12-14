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

const feed = z.url({ protocol: /^https$/ }).refine(value => {
  const url = new URL(value);
  return !url.username && !url.password && !url.hash && !url.search;
}, "Use an HTTPS endpoint without credentials, query or fragment").optional();
const token = z.string().regex(/^[!-~]{1,2048}$/, "Expected a single bearer token").optional();
const schema = z.object({
  JOB_SECRET: z.string().regex(/^[A-Za-z0-9_-]{32,128}$/).optional(),
  LEETCODE_FEED_URL: feed, LEETCODE_FEED_TOKEN: token,
  CODECHEF_FEED_URL: feed, CODECHEF_FEED_TOKEN: token,
  HACKERRANK_FEED_URL: feed, HACKERRANK_FEED_TOKEN: token,
  GEEKSFORGEEKS_FEED_URL: feed, GEEKSFORGEEKS_FEED_TOKEN: token,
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
}).superRefine((data, ctx) => {
  for (const platform of ["LEETCODE", "CODECHEF", "HACKERRANK", "GEEKSFORGEEKS"] as const) {
    if (data[`${platform}_FEED_TOKEN`] && !data[`${platform}_FEED_URL`]) {
      ctx.addIssue({ code: "custom", path: [platform + "_FEED_URL"], message: "Configure an authorized feed URL before adding a token" });
    }
  }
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
