import Link from "next/link";
import { Check, LockKeyhole, ArrowRight, ExternalLink } from "lucide-react";
import { LocalTime } from "@/components/assessments/runner";
import { Controls } from "@/components/learning/controls";
import { Progress } from "@/components/learning/overview";
import { labels } from "@/validation/scoring";
import { nextStep, type Plan, type Step } from "@/lib/roadmap";
import type { studentRoadmap } from "@/server/services/competency";

type Version = NonNullable<Awaited<ReturnType<typeof studentRoadmap>>["latest"]>;

function outcome(plan: Plan) {
  if (!plan.priorities.length) {
    if (plan.unknown.length === 4) return "Import coding activity to get your first recommendations.";
    return "All measured dimensions meet or exceed their targets.";
  }
  if (!plan.steps.length) return "No available topics match these priorities yet.";
  if (!nextStep(plan)) return "All available steps are complete. Review your coding activity for updated scores.";
}

export function RoadmapSummary({ latest }: { latest: Version | null }) {
  const plan = latest?.plan;
  const next = plan && nextStep(plan);
  return <section className="grid gap-4 rounded-2xl border bg-card p-5 sm:p-6 lg:grid-cols-[1fr_16rem] lg:items-center">
    <div className="min-w-0 space-y-2 wrap-anywhere">
      <h2 className="text-sm font-semibold text-primary">Personal roadmap {latest && "· v" + latest.version}</h2>
      {next ? <>
        <p className="text-xl font-semibold">Next up · {next.title}</p>
        <p className="text-sm leading-6 text-muted-foreground">Priority {next.priority} · {labels[next.key]} · {next.reason}</p>
      </> : <p>{plan ? outcome(plan) : "Choose an active goal with published targets to start planning."}</p>}
      <Link href="/roadmap" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">View roadmap <ArrowRight size={16}/></Link>
    </div>
    {!!plan?.steps.length && <Progress count={plan.steps.filter(s => s.status === "Completed").length} total={plan.steps.length} />}
  </section>;
}

function Tasks({ step, active }: { step: Step; active: boolean }) {
  return <ul className="divide-y">
    {step.tasks.map(task => <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 flex-1 basis-44">
        <p className="text-xs text-muted-foreground">
          {task.kind === "LESSON" ? "Lesson" : task.kind === "READING" ? "Reading" : "Practice · " + (task.difficulty ?? "Difficulty unknown")}
          {" · r"}{task.revision}{!task.required && " · Optional"}{task.revised && " · Revised since completion"}
        </p>
        {active ? task.url ?
          <a href={task.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
            {task.title} <ExternalLink className="inline" size={14} />
          </a> :
          <Link className="font-medium text-primary hover:underline" href={"/learn/dsa/" + step.id + "#" + task.id}>{task.title} →</Link>
          : <p>{task.title}{task.done && " · Completed"}</p>}
      </div>
      {active && task.required && <Controls item={{ id: task.id, done: task.done, revision: task.revision }} blocked={false} />}
    </li>)}
  </ul>;
}

export function RoadmapReport({ row, historical = false }: { row: Version; historical?: boolean }) {
  const { plan, gap } = row;
  const next = nextStep(plan);
  const message = outcome(plan);
  return <div className="space-y-4 text-sm leading-6 wrap-anywhere">
    <div className="space-y-2 rounded-xl bg-accent p-5">
      <h2 className="text-lg font-semibold">{plan.tierName} · Roadmap v{row.version}</h2>
      <p>Created <LocalTime iso={row.createdAt.toISOString()} /> · Rules v{plan.algorithm}</p>
      <p>Based on comparison from <LocalTime iso={gap.evaluatedAt.toISOString()} /> · Benchmark v{gap.benchmark.version} · Scoring v{gap.competency.configVersion}</p>
      {!!plan.steps.length && <Progress count={plan.steps.filter(s => s.status === "Completed").length} total={plan.steps.length} />}
      {message && <p className="font-semibold">{message}</p>}
      {!!plan.unknown.length && <p>Insufficient evidence · {plan.unknown.map(k => labels[k]).join(", ")}</p>}
      {!!plan.missing.length && <p>No matching published tasks · {plan.missing.map(k => labels[k]).join(", ")}</p>}
      {!!plan.unavailable.length && <p>Unavailable or circular prerequisites · {plan.unavailable.join(", ")}</p>}
    </div>
    <details className="rounded-xl border bg-card p-4">
      <summary className="cursor-pointer font-semibold text-primary">Why this version?</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">{row.changes.map((note, i) => <li key={i}>{note}</li>)}</ul>
    </details>
    {plan.steps.map((step, index) => {
      const highlighted = !historical && next === step;
      return <details key={step.id} open={highlighted} className={"rounded-xl border bg-card p-4 sm:p-5 " + (highlighted ? "border-primary" : "")}>
        <summary className="cursor-pointer">
          <span className="font-semibold">{index + 1}. {step.title}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs leading-6 text-muted-foreground">
            {highlighted && <strong className="rounded-md bg-primary px-2 text-primary-foreground">Next up</strong>}
            <span>Priority {step.priority} · {labels[step.key]}</span>
            {step.blocked ?
              <span className="inline-flex items-center gap-1"><LockKeyhole size={14}/> Locked · {step.status === "Not started" ? "Prerequisites pending" : "Progress saved"}</span>
              : <span className="inline-flex items-center gap-1">{step.status === "Completed" && <Check size={14} />}{step.status}</span>}
          </span>
        </summary>
        <p className="my-2">{step.reason}</p>
        {step.blocked && step.status !== "Not started" && <p>Saved status · {step.status}. Finish the prerequisite chain to resume.</p>}
        {!!step.prerequisites.length && <p className="mb-2 text-muted-foreground">Prerequisites · {step.prerequisites.map(p =>
          p.title + (p.ready ? " (met)" : " (pending)")).join(", ")}</p>}
        <Tasks step={step} active={!historical && !step.blocked} />
      </details>;
    })}
  </div>;
}
