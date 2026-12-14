import { z } from "zod";

export const maxPdfBytes = 10 * 1024 * 1024;
export const resumeId = z.uuid();
const description = z.string().trim().max(100).regex(/^[^\p{Cc}\p{Cf}]*$/u);
export const resumeFields = z.strictObject({ label: description.min(1), targetRole: description });
const revision = z.number().int().positive();
export const resumeChange = z.discriminatedUnion("action", [
  resumeFields.extend({ action: z.literal("edit"), revision }),
  z.strictObject({ action: z.literal("delete"), revision }),
]);
