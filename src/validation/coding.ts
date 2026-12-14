import { z } from "zod";
import { CodingPlatform, CodingOutcome, Difficulty, type SyncState } from "@/generated/prisma/enums";

export const platforms = {
  LEETCODE: "LeetCode", CODECHEF: "CodeChef", HACKERRANK: "HackerRank", GEEKSFORGEEKS: "GeeksforGeeks",
} satisfies Record<CodingPlatform, string>;
export const messages = {
  RUNNING: "In progress", SUCCESS: "Completed", UNSUPPORTED: "No authorized feed configured",
  UNAVAILABLE: "Profile unavailable", DENIED: "Source access denied", RATE_LIMITED: "Source rate limit reached",
  TIMEOUT: "Source timed out", INVALID_DATA: "Invalid data or profile mismatch",
  FAILED: "Could not complete this run", INTERRUPTED: "Interrupted",
} satisfies Record<SyncState, string>;

export const maxImport = 512 * 1024;
const id = z.string().regex(/^[\w-]{1,191}$/);
export const codingCommand = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("connect"), platform: z.enum(CodingPlatform), profile: z.string().trim().min(1).max(300) }),
  z.strictObject({ action: z.literal("disconnect"), id }),
  z.strictObject({ action: z.literal("sync"), id }),
  z.strictObject({ action: z.literal("import"), id, data: z.unknown() }),
]);

const field = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\p{Cc}\p{Cf}]+$/u);
export const handle = z.string().regex(/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/);
export const activityFile = z.strictObject({
  platform: z.enum(CodingPlatform), handle,
  records: z.array(z.strictObject({
    problemId: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/).refine(v => v.toLowerCase() !== "replace-me"),
    eventId: field(120).nullish(), title: field(200).nullish(),
    topics: z.array(field(80)).max(20).nullish(), difficulty: z.enum(Difficulty).nullish(),
    outcome: z.enum(CodingOutcome).nullish(),
    occurredAt: z.iso.datetime({ offset: true, precision: 0 }).or(z.iso.datetime({ offset: true, precision: 3 }))
      .refine(value => Date.parse(value) >= 0 && Date.parse(value) <= Date.now()).nullish(),
  })).max(500),
});
export const activityFilters = z.object({
  platform: z.enum(CodingPlatform).optional().catch(undefined),
  topic: z.string().trim().max(80).catch(""),
  difficulty: z.enum(Difficulty).optional().catch(undefined),
  outcome: z.enum(CodingOutcome).optional().catch(undefined),
  from: z.iso.date().optional().catch(undefined), to: z.iso.date().optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(100000).catch(1),
});
