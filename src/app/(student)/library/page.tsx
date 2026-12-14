import Link from "next/link";
import { learning } from "@/server/services/learning";
import { libraryFilters } from "@/validation/learning";
import { Resource } from "@/components/learning/resource";
import { Button } from "@/components/ui/button";

export default async function Library({ searchParams }: PageProps<"/library">) {
  const filters = libraryFilters.parse(await searchParams);
  const courses = await learning();
  const results = courses.flatMap(course => course.units.flatMap(unit =>
    unit.topics.flatMap(topic => topic.items.map(item => ({ course, unit, topic, item })))
  )).filter(({ course, unit, topic, item }) =>
    (!filters.subject || course.id === filters.subject) &&
    (!filters.topic || topic.id === filters.topic) &&
    (!filters.kind || item.kind === filters.kind) &&
    (!filters.difficulty || item.difficulty === filters.difficulty) &&
    (!filters.saved || item.saved) &&
    [course.id, course.name, unit.title, topic.title, item.title, item.url, item.reading].join(" ").toLowerCase().includes(filters.q.toLowerCase())
  );
  const field = "mt-1 block h-10 w-full min-w-0 rounded-lg border bg-background px-3 font-normal";
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Resource library</h1>
        <Link className="text-sm font-semibold text-primary" href="/submissions">Submit a resource and track reviews →</Link>
        <Link className="text-sm font-semibold text-primary" href={filters.saved ? "/interviews?saved=yes" : "/interviews"}>
          {filters.saved ? "Saved interview questions" : "Interview questions and references"} →
        </Link>
      </div>
      <form key={JSON.stringify(filters)} action="/library" className="grid gap-4 rounded-2xl border bg-card p-5 text-sm font-medium sm:grid-cols-2 lg:grid-cols-4">
        <label className="sm:col-span-2">Search
          <input className={field} type="search" name="q" defaultValue={filters.q} maxLength={120} placeholder="Title, topic or website" />
        </label>
        <label>Subject<select name="subject" className={field} defaultValue={filters.subject}>
          <option value="">All subjects</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label>
        <label>Topic<select name="topic" className={field} defaultValue={filters.topic}>
          <option value="">All topics</option>
          {courses.map(c => <optgroup key={c.id} label={c.name}>
            {c.topics.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </optgroup>)}
        </select></label>
        <label>Resource type<select name="kind" className={field} defaultValue={filters.kind}>
          <option value="">All types</option><option value="LESSON">Subtopics</option>
          <option value="READING">Readings</option><option value="PROBLEM">External problems</option>
        </select></label>
        <label>Problem difficulty<select name="difficulty" className={field} defaultValue={filters.difficulty}>
          <option value="">Any difficulty</option>
          {["EASY", "MEDIUM", "HARD"].map(level => <option key={level}>{level}</option>)}
        </select></label>
        <label className="flex items-center gap-2 self-end py-2.5">
          <input type="checkbox" name="saved" value="yes" defaultChecked={!!filters.saved} /> Bookmarks only
        </label>
        <div className="flex items-center gap-4 self-end"><Button type="submit">Apply</Button>
          <Link href="/library" className="text-primary hover:underline">Clear</Link>
        </div>
      </form>
      <p className="text-sm text-muted-foreground">{results.length ? results.length + (results.length === 1 ? " resource" : " resources") : "No matches. Try clearing a filter or saving a resource."}</p>
      <div className="grid gap-5 lg:grid-cols-2">
        {results.map(({ course, topic, item }) => (
          <Resource key={item.id} item={item} blocked={topic.blocked}>
            {course.next === topic && !item.done && <p className="text-sm font-semibold">Recommended for your next topic</p>}
            <Link className="block text-sm font-medium text-primary hover:underline" href={`/learn/${course.id}/${topic.id}#${item.id}`}>
              {course.name} · {topic.title} →
            </Link>
          </Resource>
        ))}
      </div>
    </div>
  );
}
