import Link from "next/link";
import { ExternalLink, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InterviewControls } from "@/components/interview-controls";
import { interviews } from "@/server/services/interviews";
import { categories, interviewFilters, preparation } from "@/validation/interviews";
import { Difficulty } from "@/generated/prisma/enums";

const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background p-2.5 font-normal";

export default async function Interviews({ searchParams }: PageProps<"/interviews">) {
  const filters = interviewFilters.parse(await searchParams);
  const all = await interviews();
  const results = all.filter(q => (!filters.category || filters.category === q.category) &&
    (!filters.difficulty || filters.difficulty === q.difficulty) && (!filters.saved || q.saved) &&
    (!filters.status || filters.status === q.status) &&
    [q.category, categories[q.category], q.prompt].join(" ").toLowerCase().includes(filters.q.toLowerCase()));
  const ready = all.filter(q => q.status === "PREPARED" || q.status === "REVISED").length;
  const revisit = all.filter(q => q.status === "REVISIT").length;
  return <div className="space-y-6">
    <h1>Interview preparation</h1>
    <section className="grid gap-6 rounded-2xl bg-[#083d3b] p-6 text-white sm:grid-cols-2 sm:items-center">
      <div>
        <MessagesSquare className="mb-3 text-[#acf1d4]" />
        <h2 className="text-xl font-semibold">{ready} of {all.length} prepared or revised</h2>
        <p className="mt-1 text-sm text-white/80">Practice aloud, then compare with the guide. You track your own progress.</p>
        {!!all.length && <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
          <div className="h-full bg-[#acf1d4]" style={{ width: ready / all.length * 100 + "%" }} />
        </div>}
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Link className="rounded-xl bg-white/10 p-4 hover:bg-white/20" href="/interviews?status=REVISIT">
          <span className="block text-2xl font-semibold">{revisit}</span>To revise →
        </Link>
        <Link className="rounded-xl bg-white/10 p-4 hover:bg-white/20" href="/interviews?saved=yes">
          <span className="block text-2xl font-semibold">{all.filter(q => q.saved).length}</span>Saved →
        </Link>
      </div>
    </section>
    <form action="/interviews" key={JSON.stringify(filters)} className="grid gap-3 rounded-2xl border bg-card p-5 text-sm font-medium sm:grid-cols-2 lg:grid-cols-3">
      <label>Category<select className={field} name="category" defaultValue={filters.category}>
        <option value="">All categories</option>
        {Object.entries(categories).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select></label>
      <label>Difficulty<select className={field} name="difficulty" defaultValue={filters.difficulty}>
        <option value="">Any difficulty</option>
        {Object.values(Difficulty).map(level => <option key={level}>{level}</option>)}
      </select></label>
      <label>Progress<select className={field} name="status" defaultValue={filters.status}>
        <option value="">All stages</option>
        {Object.entries(preparation).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select></label>
      <label>Search<input className={field} name="q" type="search" maxLength={100} defaultValue={filters.q} placeholder="Question or category" /></label>
      <label className="flex items-center gap-2 self-end py-3"><input type="checkbox" name="saved" value="yes" defaultChecked={!!filters.saved} /> Saved only</label>
      <div className="flex items-center gap-4 self-end"><Button type="submit">Apply</Button>
        <Link className="text-primary" href="/interviews">Clear</Link>
      </div>
    </form>
    {!results.length && <p className="text-muted-foreground">No questions here yet. Try clearing the filters.</p>}
    <div className="grid gap-4 xl:grid-cols-2">
      {results.map(q => <article key={q.id} className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-5 wrap-anywhere">
        <p className="text-xs font-semibold text-primary">{categories[q.category]} · {q.difficulty}</p>
        <h2 className="flex-1 text-lg font-semibold">{q.prompt}</h2>
        {q.changed && <p className="text-sm text-muted-foreground">Updated since your last review</p>}
        <details className="rounded-xl bg-muted p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-primary">Answer guide</summary>
          <p className="mt-3 leading-6 whitespace-pre-wrap">{q.guidance}</p>
          {q.reference && <a className="mt-3 inline-flex items-center gap-2 text-primary underline" target="_blank" rel="noopener noreferrer" href={q.reference}>
            {new URL(q.reference).hostname}<ExternalLink size={14} />
          </a>}
        </details>
        <InterviewControls id={q.id} revision={q.revision} status={q.status} saved={q.saved} />
      </article>)}
    </div>
  </div>;
}
