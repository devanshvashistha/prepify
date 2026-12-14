import { z } from "zod";

export const dimensions = ["dsa", "consistency", "depth", "breadth"] as const;
export type Dimension = typeof dimensions[number];
export const labels = {
  dsa: "Data structures and algorithms", consistency: "Problem-solving consistency",
  depth: "Coding practice depth", breadth: "Topic coverage breadth",
};
export const factors = ["Solved volume", "Difficulty", "Recency", "Coverage"] as const;
export const parameters = {
  minimum: "Minimum problems", windowDays: "Window (days)", dayTarget: "Active day target",
  solveTarget: "Solve target", topicTarget: "Topic target", easy: "Easy points", medium: "Medium points",
  hard: "Hard points", frequency: "Frequency share (%)",
};
const percent = z.number().int().min(0).max(100);
const positive = z.number().int().min(1);
const row = z.tuple([percent, percent, percent, percent]).refine(
  values => values.reduce((a, b) => a + b, 0) === 100, "Each weight row must total 100.");
export const rubric = z.strictObject({
  minimum: positive.max(1000), windowDays: positive.max(365), dayTarget: positive.max(365),
  solveTarget: positive.max(100000), topicTarget: positive.max(10000),
  easy: percent, medium: percent, hard: percent, frequency: positive.max(99),
  weights: z.strictObject({
    dsa: row.refine(w => w[0] > 0 && w[3] > 0, "DSA needs solved volume and coverage."),
    consistency: row.refine(w => w[2] > 50, "Consistency needs a majority recency weight."),
    depth: row.refine(w => w[1] > 50, "Depth needs a majority difficulty weight."),
    breadth: row.refine(w => w[3] > 50, "Breadth needs a majority coverage weight."),
  }),
}).refine(s => s.dayTarget <= s.windowDays, "Active day target cannot exceed the window.")
  .refine(s => s.easy < s.medium && s.medium < s.hard, "Difficulty points must increase from easy to hard.");
export type Rubric = z.infer<typeof rubric>;
export const scoringChange = z.strictObject({
  action: z.literal("scoring"), version: positive, settings: rubric,
  rationale: z.string().trim().min(1).max(500),
});
