import { z } from "zod";
import { https } from "./learning";

const id = z.string().regex(/^[\w-]{1,191}$/);
const revision = z.number().int().positive();
const text = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\p{Cc}\p{Cf}]+$/u);
export const note = z.string().trim().min(1).max(4000)
  .refine(value => !/[\p{Cc}\p{Cf}]/u.test(value.replace(/[\r\n\t]/g, "")));
export const community = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("read"), id }),
  z.strictObject({ action: z.literal("withdraw"), id, revision }),
  z.strictObject({
    action: z.literal("submit"), existing: z.strictObject({ id, revision }).nullable(),
    topicId: id, title: text(120), url: https.nullable(), notes: note.nullable(),
    file: z.strictObject({ name: text(120).regex(/\.txt$/i), type: z.literal("text/plain"),
      data: z.string().max(10924).base64() }).optional(),
  }).refine(v => !!(v.url || v.notes || v.file) && !(v.file && v.notes)),
]);

export const review = z.strictObject({
  action: z.literal("review"), id, revision, decision: z.enum(["APPROVED", "REJECTED", "CHANGES"]),
  reason: z.string().trim().min(1).max(500),
});

export const operations = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("schedule"), revision, sync: z.boolean(), evaluate: z.boolean() }),
  z.strictObject({ action: z.literal("retry"), id }),
  z.strictObject({ action: z.literal("run"), userId: id, profileId: id.nullable() }),
  z.strictObject({ action: z.literal("message"), userId: id, message: text(500), requestId: z.uuid() }),
]);

export const pageNumber = z.coerce.number().int().min(1).max(100000).catch(1);
export type ReviewInput = z.infer<typeof review>;
export type Operations = z.infer<typeof operations>;
