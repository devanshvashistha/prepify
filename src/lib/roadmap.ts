import type { Topic } from "../server/repositories/courses";
import type { Comparison } from "./gaps";
import { dimensions, labels, type Dimension } from "../validation/scoring";

const guidance = {
  dsa: "Study the underlying technique and check your understanding.",
  consistency: "Use an easy problem for a regular practice session.",
  depth: "Work through a medium or hard problem and review its complexity.",
  breadth: "Practice a distinct topic to broaden your coverage.",
};

function matches(key: Dimension, item: Topic["items"][number]) {
  if (key === "dsa") return item.kind === "LESSON";
  if (item.kind !== "PROBLEM") return false;
  if (key === "consistency") return item.difficulty === "EASY";
  if (key === "depth") return item.difficulty === "MEDIUM" || item.difficulty === "HARD";
  return true;
}

export function buildPlan(tierId: string, tierName: string, comparison: Comparison, topics: Topic[]) {
  const gaps = comparison.filter(row => row.priority !== null)
    .sort((a, b) => a.priority! - b.priority! || dimensions.indexOf(a.key) - dimensions.indexOf(b.key));
  const unknown = dimensions.filter(key => comparison.some(row => row.key === key && row.current === null));
  const catalog = new Map(topics.map(topic => [topic.id, topic]));
  const focus = new Map(topics.map(t => [t.id, gaps.filter(g => t.items.some(i => matches(g.key, i)))]));
  const missing = gaps.filter(g => !topics.some(t => t.items.some(i => matches(g.key, i)))).map(g => g.key);
  const assigned = new Map<string, { key: Dimension; priority: number; supports: string | null }>();

  // Propagate each priority to its entire prerequisite chain. First assignment wins.
  for (const gap of gaps) {
    for (const root of topics) {
      if (!focus.get(root.id)?.includes(gap)) continue;
      const stack = [root.id];
      while (stack.length) {
        const id = stack.pop()!;
        const t = catalog.get(id);
        if (!t || assigned.has(id)) continue;
        assigned.set(id, { key: gap.key, priority: gap.priority!, supports: id === root.id ? null : root.title });
        stack.push(...t.requires);
      }
    }
  }

  // A node can enter the ordered list only after every parent. Missing and
  // cyclic chains stay out of the actionable plan, even with old completion marks.
  const remaining = topics.filter(t => assigned.has(t.id));
  const ordered: Topic[] = [];
  const emitted = new Set<string>();
  while (remaining.length) {
    let best = -1;
    for (const [index, topic] of remaining.entries()) {
      if (!topic.requires.every(id => emitted.has(id))) continue;
      if (best < 0 || assigned.get(topic.id)!.priority < assigned.get(remaining[best].id)!.priority) best = index;
    }
    if (best < 0) break;
    const [next] = remaining.splice(best, 1);
    ordered.push(next);
    emitted.add(next.id);
  }

  const satisfied = new Set<string>();
  const steps = ordered.map(topic => {
    const { key, priority, supports } = assigned.get(topic.id)!;
    const reasons = focus.get(topic.id)!;
    const blocked = topic.blocked || !topic.requires.every(id => satisfied.has(id));
    if (!blocked && topic.complete) satisfied.add(topic.id);
    const hasLessons = topic.items.some(i => i.kind === "LESSON");
    const tasks = topic.items.map(item => ({
      id: item.id, title: item.title, kind: item.kind, revision: item.revision,
      difficulty: item.difficulty, url: item.url, done: item.done, revised: item.revised,
      required: !hasLessons || item.kind === "LESSON" || reasons.some(g => matches(g.key, item)),
    }));
    const required = tasks.filter(t => t.required);
    const done = required.filter(t => t.done).length;
    const status = done === required.length ? "Completed" : done ? "In progress" : "Not started";
    const secondary = reasons.filter(g => g.key !== key).map(g => labels[g.key].toLowerCase());
    const reason = supports ? "Required before " + supports + " for " + labels[key].toLowerCase() + "." : guidance[key];
    return {
      id: topic.id, title: topic.title, key, priority, blocked, status, tasks,
      prerequisites: topic.requires.map(id => ({ id, title: catalog.get(id)!.title, ready: satisfied.has(id) })),
      reason: reason + (secondary.length ? " Also supports " + secondary.join(" and ") + "." : ""),
    };
  });
  return {
    algorithm: 1, tierId, tierName, unknown, missing, priorities: gaps.map(g => [g.key, g.priority] as const),
    unavailable: remaining.map(t => t.title), steps,
  };
}

export type Plan = ReturnType<typeof buildPlan>;
export type Step = Plan["steps"][number];

export function nextStep(plan: Plan) {
  return plan.steps.find(step => !step.blocked && step.status !== "Completed");
}

export function explain(previous: Plan | null, plan: Plan) {
  const changes: string[] = [];
  if (!previous) changes.push("First comparison for " + plan.tierName + ".");
  else if (previous.tierId !== plan.tierId) changes.push("Goal changed from " + previous.tierName + " to " + plan.tierName + ".");
  else if (previous.tierName !== plan.tierName) changes.push("Goal renamed to " + plan.tierName + ".");
  const old = new Map(previous?.steps.map(step => [step.id, step]));
  for (const step of plan.steps) {
    const before = old.get(step.id);
    old.delete(step.id);
    const name = step.title + " · ";
    if (!before) {
      changes.push(name + "Added at priority " + step.priority + ". " + step.reason);
      continue;
    }
    if (before.priority !== step.priority) {
      changes.push(name + "Priority " + before.priority + " → " + step.priority + " for " + labels[step.key].toLowerCase() + ". " + step.reason);
    } else if (before.key !== step.key || before.reason !== step.reason) {
      changes.push(name + "Focus updated for " + labels[step.key].toLowerCase() + ". " + step.reason);
    }
    if (before.status !== step.status) changes.push(name + before.status + " → " + step.status + ".");
    if (before.blocked !== step.blocked) changes.push(name + (step.blocked ? "Waiting for prerequisites." : "Prerequisites complete."));
    if (before.title !== step.title) changes.push(name + "Renamed from " + before.title + ".");
    if (before.prerequisites.map(p => p.id).join() !== step.prerequisites.map(p => p.id).join()) changes.push(name + "Prerequisites changed.");
    const prior = new Map(before.tasks.map(t => [t.id, t]));
    for (const task of step.tasks) {
      const was = prior.get(task.id);
      prior.delete(task.id);
      if (!was) changes.push(name + "New resource · " + task.title);
      else if (was.revision !== task.revision) changes.push(name + task.title + " was revised. Check the new version.");
      else if (was.done !== task.done) changes.push(name + task.title + (task.done ? " marked complete." : " reopened."));
      else if (was.required !== task.required) changes.push(name + task.title + (task.required ? " now matches a priority." : " is now optional."));
    }
    for (const task of prior.values()) changes.push(name + task.title + " is no longer published here.");
  }
  for (const step of old.values()) {
    const cause = plan.unavailable.includes(step.title) ? "a prerequisite is unavailable or circular" :
      !plan.priorities.some(([key]) => key === step.key) ? "the previous gap is no longer a priority" :
        "the published content or prerequisite chain no longer matches";
    changes.push(step.title + " removed because " + cause + ".");
  }
  if (!changes.length) changes.push("Updated the plan for changes in available evidence, priorities or curriculum order.");
  return changes;
}
