import Link from "next/link";
import { history } from "@/server/services/attempts";
import { LocalTime } from "./runner";

export function duration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + "m " + seconds % 60 + "s";
}

export async function AttemptHistory({ compact = false }: { compact?: boolean }) {
  const rows = await history(compact ? 3 : undefined);
  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{compact ? "Recent assessments" : "Attempt history"}</h2>
        {compact && <Link href="/assessments" className="text-sm font-semibold text-primary">Quizzes and mocks →</Link>}
      </div>
      <p className="my-3 text-sm text-muted-foreground">Assessment scores are separate from coding competency and lesson completion.</p>
      {!rows.length && <p className="text-sm">Start a quiz or mock to see results here.</p>}
      <ul className="divide-y">
        {rows.map(row => (
          <li key={row.id}>
            <Link className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm hover:text-primary" href={"/assessments/" + row.id}>
              <div className="min-w-0 wrap-anywhere">
                <p className="font-medium">{row.kind === "MOCK" ? "Mock" : "Quiz"} · {row.title}</p>
                <p className="mt-1 text-xs text-muted-foreground"><LocalTime iso={row.startedAt.toISOString()} /> · {row.deadline ? "Timed" : "Untimed"}</p>
              </div>
              <span className="font-semibold text-primary">{row.finishedAt ?
                row.score + "/" + row.total + " · " + duration(+row.finishedAt - +row.startedAt) + " · Review →" : "Resume →"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
