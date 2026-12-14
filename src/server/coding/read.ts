import "server-only";
import { cache } from "react";
import { db } from "@/server/db";
import { learnerId } from "@/server/services/student";
import { requirePermission } from "@/server/services/admin";
import { adapters } from "./adapters";
import { configured } from "./sync";
import { activityFilters } from "@/validation/coding";
import type { CodingEvent, CodingPlatform } from "@/generated/prisma/client";

export const profiles = cache(async () => {
  const userId = await learnerId();
  const data = await db.codingProfile.findMany({
    where: { userId, disconnectedAt: null }, orderBy: { connectedAt: "desc" },
    select: {
      id: true, platform: true, handle: true, lastSyncAt: true, lastImportAt: true,
      runs: { orderBy: { startedAt: "desc" }, take: 5 },
    },
  });
  return data.map(row => ({
    stale: !!(row.lastSyncAt || row.lastImportAt) &&
      Math.max(row.lastSyncAt?.getTime() ?? 0, row.lastImportAt?.getTime() ?? 0) < Date.now() - 7 * 86400000,
    ...row, url: adapters[row.platform].url(row.handle), enabled: configured(row.platform),
  }));
});

type Row = CodingEvent & { profile: { platform: CodingPlatform; handle: string } };

// Keep every dated attempt in storage. The activity view counts a problem only once
// within a platform, even when several connected profiles reported it.
function summarize(events: Row[]) {
  const groups = new Map<string, Row[]>();
  for (const event of events) {
    const key = event.profile.platform + "/" + event.problemId;
    const rows = groups.get(key) ?? [];
    rows.push(event);
    groups.set(key, rows);
  }
  return [...groups.entries()].map(([key, rows]) => {
    const primary = rows[0];
    const selected = rows.some(r => r.source === "FEED") ? rows.filter(r => r.source === "FEED") : rows;
    const topics = [...new Set(selected.flatMap(r => r.topics as string[]))];
    const solved = selected.some(r => r.outcome === "SOLVED");
    return {
      key, platform: primary.profile.platform, problemId: primary.problemId,
      title: selected.find(r => r.title)?.title, difficulty: selected.find(r => r.difficulty)?.difficulty,
      outcome: solved ? "SOLVED" : selected.find(r => r.outcome)?.outcome, topics,
      occurredAt: selected[0].occurredAt, source: selected[0].source, rows,
    };
  }).sort((a, b) => (b.occurredAt?.getTime() ?? -1) - (a.occurredAt?.getTime() ?? -1));
}

export async function activity(params: unknown, limit = 15) {
  const userId = await learnerId();
  const filters = activityFilters.parse(params);
  const { platform, topic, difficulty, outcome, from, to, page } = filters;
  const events = await db.codingEvent.findMany({
    where: {
      profile: { userId, platform, disconnectedAt: null },
      occurredAt: from || to ? {
        gte: from ? new Date(from) : undefined,
        lt: to ? new Date(Date.parse(to) + 86400000) : undefined,
      } : undefined,
    },
    include: { profile: { select: { platform: true, handle: true } } },
    orderBy: [{ occurredAt: "desc" }, { retrievedAt: "desc" }, { id: "asc" }],
  });
  const matches = summarize(events).filter(r =>
    (!topic || r.topics.some(t => t.toLowerCase().includes(topic.toLowerCase()))) &&
    (!difficulty || difficulty === r.difficulty) && (!outcome || outcome === r.outcome));
  return {
    filters, count: matches.length, more: matches.length > page * limit,
    items: matches.slice((page - 1) * limit, page * limit),
  };
}

export async function monitor() {
  await requirePermission("AUDIT");
  const [counts, runs] = await Promise.all([
    db.codingProfile.groupBy({ by: ["platform"], where: { disconnectedAt: null }, _count: true }),
    db.codingSync.findMany({ orderBy: { startedAt: "desc" }, take: 50,
      select: { id: true, state: true, source: true, startedAt: true, finishedAt: true, received: true, added: true,
        profile: { select: { platform: true } } },
    }),
  ]);
  return { counts, runs };
}
