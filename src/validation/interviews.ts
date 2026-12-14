import { z } from "zod";
import { InterviewCategory, Difficulty, Preparation } from "@/generated/prisma/enums";
import { https } from "./learning";

export const categories = {
  DSA: "Data structures and algorithms", DBMS: "Databases", OS: "Operating systems",
  CN: "Computer networks", LANGUAGE: "Programming languages", OOP: "Object-oriented programming",
  PROJECT: "Project discussion", HR: "HR questions", INTRODUCTION: "Self-introduction",
  STRENGTHS: "Strengths and weaknesses", BEHAVIORAL: "Situational and behavioral",
  RESEARCH: "Company and role research",
} satisfies Record<InterviewCategory, string>;

export const preparation = {
  NEW: "Not started", PREPARED: "Prepared", REVISIT: "Needs revision", REVISED: "Revised",
} satisfies Record<Preparation, string>;
const id = z.string().regex(/^[\w-]{1,191}$/);
const revision = z.number().int().positive();
export const interviewEdit = z.strictObject({
  action: z.literal("interview"), existing: z.strictObject({ id, revision }).optional(),
  category: z.enum(InterviewCategory), difficulty: z.enum(Difficulty),
  prompt: z.string().trim().min(1).max(500), guidance: z.string().trim().min(1).max(4000),
  reference: https.nullable(), published: z.boolean(),
});
export const interviewMark = z.union([
  z.strictObject({ questionId: id, revision, saved: z.boolean() }),
  z.strictObject({ questionId: id, revision, status: z.enum(Preparation) }),
]);
export const interviewFilters = z.object({
  category: z.enum(InterviewCategory).optional().catch(undefined),
  difficulty: z.enum(Difficulty).optional().catch(undefined),
  status: z.enum(Preparation).optional().catch(undefined),
  saved: z.literal("yes").optional().catch(undefined),
  q: z.string().trim().max(100).catch(""),
});
