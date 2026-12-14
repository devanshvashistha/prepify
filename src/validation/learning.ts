import { z } from "zod";
import { Difficulty, StudyKind } from "@/generated/prisma/enums";

const id = z.string().regex(/^[\w-]{1,191}$/);
const text = (max: number) => z.string().trim().min(1).max(max);
export const https = z.url({ protocol: /^https$/ }).max(2048).refine(value => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return !url.username && !url.password && !!url.hostname;
});
const base = z.strictObject({
  action: z.literal("curriculum"),
  parentId: id,
  existing: z.strictObject({ id, version: z.iso.datetime() }).optional(),
  title: text(120),
  position: z.number().int().min(1).max(9999),
  published: z.boolean(),
});
const item = base.extend({ archived: z.boolean() });
export const curriculum = z.discriminatedUnion("kind", [
  base.extend({ kind: z.literal("UNIT") }),
  base.extend({ kind: z.literal("TOPIC"), requires: z.array(id).max(40)
    .refine(values => new Set(values).size === values.length) }),
  item.extend({ kind: z.literal("LESSON"), notes: text(4000), question: text(500), answer: text(1000) }),
  item.extend({ kind: z.literal("READING"), url: https.nullable(), notes: text(4000).nullish() })
    .refine(v => !!(v.url || v.notes)),
  item.extend({ kind: z.literal("PROBLEM"), url: https, difficulty: z.enum(Difficulty).nullable() }),
]).refine(data => !("archived" in data && data.archived && data.published));

export type Curriculum = z.infer<typeof curriculum>;
export const mark = z.strictObject({
  itemId: id, field: z.enum(["bookmark", "complete"]), value: z.boolean(),
  revision: z.number().int().positive(),
});

export const libraryFilters = z.object({
  q: z.string().trim().max(120).catch(""),
  subject: id.catch(""), topic: id.catch(""),
  kind: z.enum(StudyKind).optional().catch(undefined),
  difficulty: z.enum(Difficulty).optional().catch(undefined),
  saved: z.literal("yes").optional().catch(undefined),
});
