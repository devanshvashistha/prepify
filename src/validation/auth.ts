import { z } from "zod";

export const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const password = z.string().min(12, "Use at least 12 characters.").max(128);
export const recovery = z.strictObject({ email });
export const login = recovery.extend({ password: z.string().min(1, "Enter your password.").max(128) });
export const registration = recovery.extend({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  password,
});
export const reset = z.strictObject({ token: z.string().min(1).max(256), newPassword: password });

export const endpoints = new Map<string, z.ZodType>([
  ["sign-up/email", registration],
  ["sign-in/email", login],
  ["sign-out", z.strictObject({})],
  ["request-password-reset", recovery],
  ["reset-password", reset],
]);
