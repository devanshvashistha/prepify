import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { catalog } from "@/server/services/papers";
import { history, learnerId } from "@/server/services/attempts";
import { Start } from "@/components/assessments/runner";
import { AttemptHistory } from "@/components/assessments/history";

export default async function Assessments({ searchParams }: PageProps<"/assessments">) {
  await learnerId();
  const [papers, attempts, filters] = await Promise.all([catalog(), history(), searchParams]);
  const quizzes = papers.filter(p => p.kind === "QUIZ");
  const subjects = Array.from(new Set(quizzes.map(p => p.sections[0].subject).filter(Boolean))).sort();
  const topic = typeof filters.topic === "string" ? filters.topic : "";
  const subject = typeof filters.subject === "string" ? filters.subject : "";
  const visible = quizzes.filter(q => (!topic || q.sections[0].topicId === topic) &&
    (!subject || q.sections[0].subject === subject));

  function card(p: typeof papers[number]) {
    const active = attempts.find(a => !a.finishedAt && a.paperId === p.id);
    const first = p.sections[0];
    return (
      <article key={p.id} className="flex min-w-0 flex-col gap-3 rounded-2xl border bg-card p-5 text-sm wrap-anywhere">
        <p className="font-semibold text-primary">{p.kind === "MOCK" ? "Full-length mock" :
          [first.subject, first.category, first.difficulty ?? "Any level"].filter(Boolean).join(" · ")}</p>
        <h3 className="text-lg font-semibold">{p.title}</h3>
        <p className="flex-1 whitespace-pre-wrap text-muted-foreground">{p.instructions}</p>
        <details><summary className="cursor-pointer font-medium">{p.total} {p.total === 1 ? "question" : "questions"} · Topics</summary>
          {p.sections.map(s => <p key={s.topicId} className="mt-2">{s.subject} · {s.topic ?? "Unavailable topic"} × {s.count}</p>)}
        </details>
        {active ? <Link className="font-semibold text-primary" href={"/assessments/" + active.id}>Resume attempt →</Link>
          : !p.available ? <p>Unavailable · Too few published questions</p>
          : <Start paperId={p.id} revision={p.revision} minutes={p.minutes} allowUntimed={p.allowUntimed} />}
      </article>
    );
  }

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1>Assessments</h1>
      <Link href="/assessments/history" className="font-semibold text-primary">History and insights →</Link>
    </div>
    <div className="rounded-2xl bg-[#083d3b] p-6 text-white">
      <ClipboardList className="mb-4 text-[#acf1d4]" />
      <h2 className="text-xl font-semibold">Practice at your pace</h2>
      <p className="my-3 max-w-2xl text-sm leading-6">Each correct answer earns one point. Skipped and incorrect answers earn zero. Answers save as you go. Timed attempts continue if you leave and close automatically at the deadline.</p>
      <Link className="text-sm font-semibold text-[#acf1d4]" href="/learn/aptitude">Study aptitude →</Link>
    </div>
    {!topic && !subject && papers.filter(p => p.kind === "MOCK").map(card)}
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="mr-auto text-lg font-semibold">Topic quizzes</h2>
      <Link className="rounded-lg border bg-card p-2 text-sm" href="/assessments">All</Link>
      {subjects.map(s => <Link key={s} className={"rounded-lg border p-2 text-sm " + (subject === s ? "bg-primary text-primary-foreground" : "bg-card")}
        href={"/assessments?subject=" + encodeURIComponent(s)}>{s}</Link>)}
    </div>
    {!visible.length && <p>No published quizzes here yet.</p>}
    <div className="grid gap-4 lg:grid-cols-2">{visible.map(card)}</div>
    <AttemptHistory compact />
  </div>;
}
