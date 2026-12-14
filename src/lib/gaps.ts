import { dimensions, type Dimension } from "../validation/scoring";
import type { Targets } from "../validation/benchmarks";

export function compare(scores: Record<Dimension, { score: number | null }>, targets: Targets) {
  const rows = dimensions.map(key => {
    const current = scores[key].score;
    const target = targets[key];
    const gap = current === null ? null : (Math.round(target * 100) - Math.round(current * 100)) / 100;
    return { key, current, target, gap };
  });
  const positives = rows.flatMap(row => row.gap !== null && row.gap > 0 ? [row.gap] : []).sort((a,b) => b - a);
  return rows.map(row => ({
    ...row, priority: row.gap !== null && row.gap > 0 ? positives.indexOf(row.gap) + 1 : null,
  })).sort((a,b) => (b.gap ?? -101) - (a.gap ?? -101));
}
export type Comparison = ReturnType<typeof compare>;
