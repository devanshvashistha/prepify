import Link from "next/link";
import { ownedAttempt } from "@/server/services/attempts";
import { Runner } from "@/components/assessments/runner";
import { Breakdown } from "@/components/assessments/analysis";
import { duration } from "@/components/assessments/history";

export default async function AttemptPage({ params }: PageProps<"/assessments/[id]">) {
  const row = await ownedAttempt((await params).id);
  const finished = row.finishedAt;
  return <div className="mx-auto max-w-3xl space-y-5 wrap-anywhere">
    <Link className="text-sm font-semibold text-primary" href="/assessments">← Assessments</Link>
    <h1>{row.title}</h1>
    {finished ? <>
      <section className="space-y-2 rounded-2xl bg-[#083d3b] p-6 text-white">
        <p className="text-sm">{row.deadline?.getTime() === +finished ? "Time expired" : "Submitted"} · {duration(+finished - +row.startedAt)}</p>
        <h2 className="text-3xl font-semibold">{row.score} / {row.total} correct</h2>
        <p>{row.answers.filter(a => a === null).length} skipped · {Math.round(100 * row.score! / row.total)}% score</p>
        <p className="text-sm">{duration((+finished - +row.startedAt) / row.total)} per question on average, including breaks</p>
      </section>
      <Breakdown records={[row]} />
      <h2 className="text-lg font-semibold">Answer review</h2>
      {row.questions.map((q, i) => <article key={q.id} className="space-y-3 rounded-2xl border bg-card p-5">
        <p className="text-sm font-semibold text-primary">{q.topic} · Revision {q.revision} · {row.answers[i] === null ? "Skipped" :
          row.answers[i] === q.correct ? "Correct" : "Incorrect"}</p>
        <h3 className="font-medium whitespace-pre-wrap">{i + 1}. {q.prompt}</h3>
        <ul className="space-y-2 text-sm">
          {q.choices.map((choice, j) => <li key={j} className={j === q.correct ? "font-semibold text-primary" : ""}>
            {choice}{j === row.answers[i] && " · Your choice"}{j === q.correct && " · Correct answer"}
          </li>)}
        </ul>
        <p className="rounded-xl bg-muted p-4 text-sm leading-6 whitespace-pre-wrap">{q.explanation}</p>
      </article>)}
      <Link href="/assessments/history" className="font-semibold text-primary">View all attempts →</Link>
    </> : <>
      <p className="text-sm whitespace-pre-wrap text-muted-foreground">{row.instructions}</p>
      <Runner key={row.id + "-" + row.version} id={row.id} initialVersion={row.version} initialAnswers={row.answers}
        remaining={row.remaining}
        questions={row.questions.map(({ prompt, choices, subject, topic, difficulty }) => ({ prompt, choices, subject, topic, difficulty }))} />
    </>}
  </div>;
}
