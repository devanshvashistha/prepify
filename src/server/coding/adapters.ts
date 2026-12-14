import { createHash } from "node:crypto";
import type { CodingPlatform } from "@/generated/prisma/enums";
import { activityFile, handle } from "@/validation/coding";

function adapter(platform: CodingPlatform, host: string, prefix: string,
  normalizeId: (id: string) => string, aliases: string[] = [], legacyPaths: string[] = []) {
  return {
    platform,
    url: (name: string) => "https://" + host + prefix + name + "/",
    parseProfile(value: string) {
      if (handle.safeParse(value).success) return value;
      if (!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9_./-]+$/i.test(value) || value.includes("/../") || value.includes("/./")) return null;
      const url = URL.parse(value);
      if (!url || ![host, ...aliases].includes(url.hostname)) return null;
      const path = [prefix, ...legacyPaths].find(p => url.pathname.startsWith(p));
      if (!path) return null;
      const name = url.pathname.slice(path.length).replace(/\/$/, "");
      return handle.safeParse(name).success ? name : null;
    },
    normalize(name: string, input: unknown) {
      const parsed = activityFile.safeParse(input);
      if (!parsed.success || parsed.data.platform !== platform || parsed.data.handle !== name) return null;
      const rows = new Map<string, NormalizedEvent>();
      for (const item of parsed.data.records) {
        const problemId = normalizeId(item.problemId);
        const occurredAt = item.occurredAt ? new Date(item.occurredAt) : null;
        const eventKey = createHash("sha256").update(JSON.stringify([
          problemId, item.eventId ?? null, item.eventId ? null : occurredAt?.toISOString(),
        ])).digest("hex");
        const prior = rows.get(eventKey);
        const topics = [...new Set([...(prior?.topics ?? []), ...(item.topics ?? [])])];
        rows.set(eventKey, {
          eventKey, problemId, title: item.title ?? prior?.title ?? null,
          topics, difficulty: item.difficulty ?? prior?.difficulty ?? null,
          outcome: prior?.outcome === "SOLVED" ? "SOLVED" : item.outcome ?? prior?.outcome ?? null,
          occurredAt: occurredAt ?? prior?.occurredAt ?? null,
        });
      }
      return { received: parsed.data.records.length, events: [...rows.values()] };
    },
  };
}

type Entry = ReturnType<typeof activityFile.parse>["records"][number];
export type NormalizedEvent = {
  eventKey: string; problemId: string; title: string | null; topics: string[];
  difficulty: NonNullable<Entry["difficulty"]> | null; outcome: NonNullable<Entry["outcome"]> | null;
  occurredAt: Date | null;
};

export const leetcode = adapter("LEETCODE", "leetcode.com", "/u/", id => id.toLowerCase(), ["www.leetcode.com"]);
export const codechef = adapter("CODECHEF", "www.codechef.com", "/users/", id => id.toUpperCase(), ["codechef.com"]);
export const hackerrank = adapter("HACKERRANK", "www.hackerrank.com", "/profile/", id => id.toLowerCase(), ["hackerrank.com"]);
export const geeksforgeeks = adapter("GEEKSFORGEEKS", "www.geeksforgeeks.org", "/profile/",
  id => id.toLowerCase(), ["geeksforgeeks.org"], ["/user/"]);

export const adapters = {
  LEETCODE: leetcode, CODECHEF: codechef, HACKERRANK: hackerrank, GEEKSFORGEEKS: geeksforgeeks,
} satisfies Record<CodingPlatform, ReturnType<typeof adapter>>;
