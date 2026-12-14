import { z } from "zod";
import { registration } from "./auth";

const text = (limit: number) => z.string().trim().min(1, "This field is required.")
  .max(limit).regex(/\p{L}/u, "Include at least one letter.");

export const academics = z.strictObject({
  name: registration.shape.name,
  institution: text(160),
  discipline: text(120),
  degree: z.string().trim().max(100),
  graduationYear: z.number().int().min(1900).max(new Date().getUTCFullYear() + 10),
});

export const studentUpdate = z.discriminatedUnion("step", [
  z.strictObject({ step: z.literal("deletion"), requested: z.boolean() }),
  academics.extend({ step: z.literal("academics") }),
  z.strictObject({ step: z.literal("goal"), tierId: z.string().trim().min(1).max(64) }),
]);

export type Academics = z.infer<typeof academics>;
export type StudentUpdate = z.infer<typeof studentUpdate>;
