import type { JobState } from "@/generated/prisma/enums";

export const attemptLimit = 3;

export function weekStart(now: Date) {
  const week = new Date(now);
  week.setUTCHours(0, 0, 0, 0);
  week.setUTCDate(week.getUTCDate() - (week.getUTCDay() + 6) % 7);
  return week;
}

export function jobResult(outcome: string, attempt: number, now: Date) {
  const success = ["SUCCESS", "EVALUATED", "UNCHANGED"].includes(outcome);
  const skipped = ["INACTIVE", "DISCONNECTED", "UNSUPPORTED"].includes(outcome);
  const retry = attempt < attemptLimit && ["RATE_LIMITED", "TIMEOUT", "FAILED", "BUSY", "INTERRUPTED"].includes(outcome);
  const state: JobState = success ? "SUCCEEDED" : skipped ? "SKIPPED" : retry ? "QUEUED" : "FAILED";
  const dueAt = retry ? new Date(+now + (attempt === 1 ? 120000 : 600000)) : now;
  return { state, dueAt };
}
