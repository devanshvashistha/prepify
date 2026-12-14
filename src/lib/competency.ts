import type { ActivitySource, CodingOutcome, CodingPlatform, Difficulty } from "@/generated/prisma/enums";
import type { Dimension, Rubric } from "@/validation/scoring";

export type Evidence = {
  eventId: string; profileId: string; platform: CodingPlatform; problemId: string; source: ActivitySource;
  topics: string[]; outcome: CodingOutcome | null; difficulty: Difficulty | null;
  occurredAt: string | null; retrievedAt: string;
};

const aliases = [
  ["arrays", "array"], ["strings", "string"], ["searching", "binary search", "search"],
  ["sorting", "sort"], ["hashing", "hash table", "hash map", "hashmap"], ["two pointers", "two pointer"],
  ["sliding window"], ["linked lists", "linked list"], ["stacks", "stack"], ["queues", "queue"],
  ["trees", "tree", "binary tree", "binary search tree", "bst"],
  ["heaps", "heap", "priority queue", "heap (priority queue)"],
  ["graphs", "graph", "depth first search", "breadth first search", "dfs", "bfs", "shortest path"],
  ["greedy", "greedy algorithms"], ["backtracking"], ["dynamic programming", "dp"],
  ["recursion"], ["bit manipulation"], ["trie"], ["union find", "disjoint set"],
  ["prefix sum"], ["segment tree"], ["divide and conquer"], ["math", "mathematics"],
];
const dictionary = new Map(aliases.flatMap(group => group.map(tag => [tag, group[0]] as const)));
const day = (iso: string) => Math.floor(Date.parse(iso) / 86400000);
const ratio = (n: number, target: number) => Math.min(100, n * 100 / target);
const round = (n: number) => Math.round(n * 100) / 100;

function problems(input: Evidence[], at: Date) {
  const groups = new Map<string, Evidence[]>();
  for (const e of input) {
    if (e.occurredAt && Date.parse(e.occurredAt) > +at) continue;
    const key = e.platform + "/" + e.problemId;
    const rows = groups.get(key) ?? [];
    rows.push(e);
    groups.set(key, rows);
  }
  return [...groups.values()].map(group => {
    const feeds = group.filter(e => e.source === "FEED");
    const events = (feeds.length ? feeds : group).sort((a, b) =>
      (b.occurredAt ?? "").localeCompare(a.occurredAt ?? "") ||
      b.retrievedAt.localeCompare(a.retrievedAt) || a.eventId.localeCompare(b.eventId));
    const participation = events.filter(e => e.outcome !== null);
    const tags = new Set(events.flatMap(e => e.topics).map(t => t.trim().toLowerCase().replace(/[\s_-]+/g, " ")));
    const topics = [...new Set([...tags].map(t => dictionary.get(t) ?? t))];
    return {
      platform: events[0].platform, source: events[0].source, topics,
      dsa: topics.filter(t => dictionary.has(t)), known: participation.length > 0,
      difficulty: events.find(e => e.difficulty)?.difficulty ?? null,
      solved: participation.some(e => e.outcome === "SOLVED"),
      dates: participation.flatMap(e => e.occurredAt ? [day(e.occurredAt)] : []),
      solveDates: participation.flatMap(e => e.occurredAt && e.outcome === "SOLVED" ? [day(e.occurredAt)] : []),
    };
  });
}

export function evaluate(input: Evidence[], config: Rubric, at: Date) {
  const today = day(at.toISOString());
  const recent = (d: number) => today - d < config.windowDays;
  const points = { EASY: config.easy, MEDIUM: config.medium, HARD: config.hard };
  const all = problems(input, at);
  const engaged = all.filter(p => p.known);
  const tagged = engaged.filter(p => p.topics.length);
  const dsa = engaged.filter(p => p.dsa.length);
  const dated = engaged.filter(p => p.dates.length);
  const active = dated.filter(p => p.dates.some(recent));
  const rated = engaged.filter(p => p.solved && p.difficulty);
  const days = new Set(dated.flatMap(p => p.dates).filter(recent));
  const thresholds = {
    dsa: [dsa.length, "problems with recognized DSA tags and known outcomes"],
    consistency: [active.length, "problems practiced in the " + config.windowDays + "-day window"],
    depth: [rated.length, "solves with known difficulty"],
    breadth: [tagged.length, "problems with topics and known outcomes"],
  } as const;

  function score(key: Dimension) {
    const scope = key === "dsa" ? dsa : key === "consistency" ? active : engaged;
    const solved = scope.filter(p => key === "consistency" ? p.solveDates.some(recent) : p.solved);
    const difficulties = solved.flatMap(p => p.difficulty ? [points[p.difficulty]] : []);
    const dates = new Set(scope.flatMap(p => p.dates));
    const activeDays = [...dates].filter(recent);
    const age = [...dates].reduce((min, d) => Math.min(min, today - d), Infinity);
    const frequency = config.frequency / 100;
    const recency = dates.size ? frequency * ratio(activeDays.length, config.dayTarget) +
      (1 - frequency) * Math.max(0, 100 * (1 - age / config.windowDays)) : null;
    const topics = new Set(key === "dsa" ? solved.flatMap(p => p.dsa) : scope.flatMap(p => p.topics));
    const values = [
      scope.length ? ratio(solved.length, config.solveTarget) : null,
      difficulties.length ? difficulties.reduce((a, b) => a + b, 0) / difficulties.length : null,
      recency,
      scope.some(p => p.topics.length) ? ratio(topics.size, config.topicTarget) : null,
    ];
    const weights = config.weights[key];
    const sum = weights.reduce((n, w, i) => n + (values[i] === null ? 0 : w), 0);
    const [count, required] = thresholds[key];
    const reason = count < config.minimum ? "Need " + config.minimum + " " + required + " (found " + count + ")." :
      !sum ? "No weighted factors available." : null;
    const components = values.map((value, i) => {
      const effective = value === null || !sum ? 0 : weights[i] / sum;
      return { value, weight: weights[i], effective, contribution: value === null ? null : value * effective };
    });
    const total = components.reduce((n, factor) => n + (factor.contribution ?? 0), 0);
    return { score: reason ? null : round(total), reason, components, count, required,
      solved: solved.length, rated: difficulties.length, activeDays: activeDays.length, topics: topics.size };
  }
  return {
    scores: { dsa: score("dsa"), consistency: score("consistency"), depth: score("depth"), breadth: score("breadth") },
    quality: {
      problems: all.length, known: engaged.length, tagged: tagged.length, dated: dated.length,
      rated: rated.length, activeDays: days.size, solved: engaged.filter(p => p.solved).length,
      file: all.filter(p => p.source === "FILE").length, platforms: [...new Set(all.map(p => p.platform))].sort(),
      latestDay: dated.length ? dated.reduce((d, p) => p.dates.reduce((max, v) => Math.max(max, v), d), 0) : null,
    },
  };
}
export type Evaluation = ReturnType<typeof evaluate>;
