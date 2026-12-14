import { z } from "zod";

const target = z.number().min(0).max(100).multipleOf(0.01);
export const targets = z.strictObject({ dsa: target, consistency: target, depth: target, breadth: target });
export type Targets = z.infer<typeof targets>;
const description = z.string().trim().min(1).max(300);
const existing = z.strictObject({ id: z.string().regex(/^[\w-]{1,64}$/), revision: z.number().int().positive() });
export const tierChange = z.strictObject({
  action: z.literal("tier"), existing: existing.nullable(), name: z.string().trim().min(1).max(100),
  description, active: z.boolean(),
});
export const benchmarkChange = z.strictObject({
  action: z.literal("benchmark"), existing, targets, description, rationale: z.string().trim().min(1).max(500),
});
export type PlacementChange = z.infer<typeof tierChange> | z.infer<typeof benchmarkChange>;
