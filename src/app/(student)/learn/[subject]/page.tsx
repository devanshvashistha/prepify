import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Circle, CircleCheck, ListTree } from "lucide-react";
import { learning } from "@/server/services/learning";
import { Progress } from "@/components/learning/overview";

export default async function SubjectPage({ params }: PageProps<"/learn/[subject]">) {
  const { subject } = await params;
  const [course] = await learning(subject);
  if (!course) notFound();
  return (
    <div className="mx-auto max-w-3xl space-y-6 wrap-anywhere">
      <Link href="/learn" className="text-sm font-semibold text-primary">← All subjects</Link>
      <h1>{course.name}</h1>
      <div className="space-y-5 rounded-xl border bg-card p-5">
        <Progress count={course.count} total={course.total} />
        {course.next ? (
          <Link href={`/learn/${course.id}/${course.next.id}`} className="block font-semibold text-primary hover:underline">
            Next up · {course.next.title} →
          </Link>
        ) : <p>{course.count === course.total ? "All topics marked complete." : "Remaining topics have unavailable prerequisites."}</p>}
        <Link className="block text-sm font-medium text-primary" href={`/library?subject=${course.id}`}>Browse resources and problems →</Link>
      </div>
      {course.units.map((unit, index) => (
        <section key={unit.id} className="space-y-3">
          <h2 className="font-semibold"><span className="mr-2 text-sm text-muted-foreground">Unit {index + 1}</span>{unit.title}</h2>
          <ul className="divide-y rounded-xl border bg-card">
            {unit.topics.map(topic => (
              <li key={topic.id}>
                <Link href={`/learn/${course.id}/${topic.id}`} className="flex items-center gap-3 p-4 hover:bg-muted">
                  {topic.complete ? <CircleCheck className="shrink-0 text-primary" /> : topic.blocked ?
                    <ListTree className="shrink-0 text-muted-foreground" /> : <Circle className="shrink-0 text-muted-foreground" />}
                  <div className="flex-1 text-sm font-medium">{topic.title}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {topic.count} of {topic.total} {topic.total === 1 ? "task" : "tasks"} · {topic.complete ? "Complete" : topic.blocked ? "Prerequisites pending" : "Ready"}
                    </p>
                  </div>
                  <ChevronRight className="shrink-0 text-muted-foreground" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
