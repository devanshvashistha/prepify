import Link from "next/link";
import { subjects } from "@/server/repositories/admin";
import { SubjectActions } from "@/components/admin/actions";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/admin/pager";

export default async function Content({ searchParams }: PageProps<"/admin/content">) {
  const { rows, page, more, q } = await subjects(await searchParams);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Subject catalog</h1>
        <Link className="font-semibold text-primary" href="/admin/interviews">Interview bank →</Link>
        <Link className="font-semibold text-primary" href="/admin/assessments">Questions and assessments →</Link>
        <SubjectActions />
      </div>
      <p className="text-sm text-muted-foreground">Students see published lessons and links in active subjects. Archiving hides the entire subject.</p>
      <form className="flex gap-2" action="/admin/content">
        <input name="q" type="search" defaultValue={q} maxLength={100} placeholder="Search subjects" aria-label="Search subjects"
          className="h-10 min-w-0 flex-1 rounded-md border bg-card px-3 text-sm" />
        <Button type="submit">Search</Button>
      </form>
      <ul className="grid gap-4 md:grid-cols-2">
        {rows.map(subject => (
          <li key={subject.id} className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-5 wrap-anywhere">
            <p className="text-xs font-semibold text-primary">{subject.archived ? "Archived" : "Active"}</p>
            <h2 className="text-lg font-semibold">{subject.name}</h2>
            <p className="mb-2 flex-1 text-sm leading-6 text-muted-foreground">{subject.description}</p>
            {!subject.archived && <Link className="text-sm font-semibold text-primary hover:underline" href={`/admin/content/${subject.id}`}>Manage curriculum →</Link>}
            <SubjectActions key={subject.updatedAt.toISOString()} subject={{
              id: subject.id, version: subject.updatedAt.toISOString(), archived: subject.archived,
              name: subject.name, description: subject.description,
            }} />
          </li>
        ))}
      </ul>
      {!rows.length && <p>{q || page > 1 ? "No matching subjects." : "Add the first subject to start your catalog."}</p>}
      <Pager page={page} more={more} params={{ q }} />
    </>
  );
}
