import Link from "next/link";
import type { Sheet } from "@/validation/assessment";

type RecordSet = { questions: Sheet; answers: (number | null)[] };

export function Breakdown({ records }: { records: RecordSet[] }) {
  const groups = new Map<string, { name: string; href?: string; total: number; correct: number; answered: number }>();
  for (const { questions, answers } of records) {
    questions.forEach((q, i) => {
      const href = "/learn/" + q.subjectId + "/" + q.topicId;
      for (const [key, name] of [[q.subjectId, q.subject], [href, q.category + " · " + q.topic]]) {
        const row = groups.get(key) ?? { name, href: key === href ? href : undefined, total: 0, correct: 0, answered: 0 };
        row.total++;
        if (answers[i] !== null) row.answered++;
        if (answers[i] === q.correct) row.correct++;
        groups.set(key, row);
      }
    });
  }
  const rows = [...groups.values()].sort((a, b) => Number(!!a.href) - Number(!!b.href) || a.correct / a.total - b.correct / b.total);
  return (
    <section className="rounded-2xl border bg-card p-5">
      <h2 className="font-semibold">Subject and topic performance</h2>
      <p className="my-3 text-sm text-muted-foreground">Accuracy uses answered questions. Review topics with missed or skipped questions first.</p>
      <ul className="divide-y">
        {rows.map(row => <li key={row.href ?? row.name} className="space-y-2 py-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <span className={row.href ? "" : "font-semibold"}>{row.name}</span>
            <span>{row.correct}/{row.total} correct · {row.answered ? Math.round(100 * row.correct / row.answered) + "% accuracy" : "No answers"}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: row.correct / row.total * 100 + "%" }} />
          </div>
          {row.href && row.correct < row.total && <Link className="inline-block font-semibold text-primary" href={row.href}>Revise this topic →</Link>}
        </li>)}
      </ul>
    </section>
  );
}
