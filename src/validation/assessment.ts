import { z } from "zod";
import { Difficulty, PaperKind } from "@/generated/prisma/enums";

const id = z.string().regex(/^[\w-]{1,191}$/);
const text = (max: number) => z.string().trim().min(1).max(max);
const revision = z.number().int().positive();
const base = z.strictObject({
  existing: z.strictObject({ id, revision }).optional(),
  published: z.boolean(),
});
export const questionFields = z.object({
  topicId: id, prompt: text(1200),
  choices: z.array(text(400)).length(3).refine(values => new Set(values.map(v => v.toLowerCase())).size === 3),
  correct: z.number().int().min(0).max(2), explanation: text(1500), difficulty: z.enum(Difficulty),
});
export const sections = z.array(z.strictObject({
  topicId: id, count: z.number().int().min(1).max(100), difficulty: z.enum(Difficulty).nullable(),
})).min(1).max(100).refine(rows =>
  new Set(rows.map(row => row.topicId)).size === rows.length &&
  rows.reduce((sum, row) => sum + row.count, 0) <= 100);
export const assessmentEdit = z.discriminatedUnion("action", [
  base.extend({ action: z.literal("question"), ...questionFields.shape }),
  base.extend({
    action: z.literal("paper"), title: text(120), kind: z.enum(PaperKind),
    instructions: text(1500), minutes: z.number().int().min(1).max(300).nullable(),
    allowUntimed: z.boolean(), sections,
  }).refine(p => p.kind === "MOCK" ? !!p.minutes && !p.allowUntimed :
    p.sections.length === 1 && (!!p.minutes || p.allowUntimed)),
]);
export type AssessmentEdit = z.infer<typeof assessmentEdit>;
export const snapshot = questionFields.extend({
  id, revision, subject: z.string(), subjectId: id, category: z.string(), topic: z.string(),
}).array();
export type Sheet = z.infer<typeof snapshot>;
export const answers = z.array(z.number().int().min(0).max(2).nullable()).max(100);
export const attemptCommand = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("start"), paperId: id, timed: z.boolean(), revision }),
  z.strictObject({ action: z.literal("save"), id, version: revision, answers }),
  z.strictObject({ action: z.literal("submit"), id, version: revision }),
]);
