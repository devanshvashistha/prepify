import Link from "next/link";
import { ArrowRight, Binary, Cpu, Database, Globe, BookOpen } from "lucide-react";
import { learning, recentStudyDays, type Course } from "@/server/services/learning";

const styles = new Map([
  ["dsa", [Binary, "bg-accent text-primary"] as const],
  ["dbms", [Database, "bg-indigo-50 text-indigo-700"] as const],
  ["os", [Cpu, "bg-orange-50 text-orange-800"] as const],
  ["cn", [Globe, "bg-sky-50 text-sky-800"] as const],
]);

export function Progress({ count, total }: { count: number; total: number }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs font-medium text-muted-foreground">
        <span>{count} of {total} topics complete</span><span>{Math.round(count * 100 / total)}%</span>
      </div>
      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary" style={{ width: count * 100 / total + "%" }} />
      </div>
    </div>
  );
}

export async function StudyOverview({ compact = false, data }: { compact?: boolean; data?: Course[] }) {
  const courses = data ?? await learning();
  const days = recentStudyDays(courses);
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {compact ? <h2 className="text-lg font-semibold">Learning progress</h2> : <h1>Learn by subject</h1>}
        <Link href="/library?saved=yes" className="text-sm font-semibold text-primary hover:underline">My bookmarks →</Link>
      </div>
      <p className="text-sm text-muted-foreground">Topics reflect your manual checkmarks. Coding competency is measured separately.</p>
      {!!courses.length && <p className="text-sm font-medium">{days
        ? `Current lessons marked complete on ${days} of the last 7 days (UTC).`
        : "No current lessons marked complete in the last 7 days (UTC)."}</p>}
      {!courses.length && <p>No lessons are published yet.</p>}
      <div className={compact ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-4" : "grid gap-5 lg:grid-cols-2"}>
        {courses.map(course => {
          const [Icon, color] = styles.get(course.id) ?? [BookOpen, "bg-muted"];
          return (
            <Link key={course.id} href={`/learn/${course.id}`} className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-5 hover:border-primary">
              <div className="flex items-center justify-between">
                <Icon className={`size-11 rounded-xl p-2.5 ${color}`} />
                <ArrowRight size={18} className="text-muted-foreground" />
              </div>
              <h3 className="flex-1 font-semibold wrap-anywhere">{course.name}</h3>
              {!compact && <p className="text-sm leading-6 wrap-anywhere text-muted-foreground">{course.description}</p>}
              <Progress count={course.count} total={course.total} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
