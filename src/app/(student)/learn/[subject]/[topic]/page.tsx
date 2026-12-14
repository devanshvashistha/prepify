import Link from "next/link";
import { notFound } from "next/navigation";
import { learning, lessonNotes } from "@/server/services/learning";
import { Resource } from "@/components/learning/resource";

export default async function TopicPage({ params }: PageProps<"/learn/[subject]/[topic]">) {
  const paramsValue = await params;
  const [course] = await learning(paramsValue.subject);
  const topic = course?.topics.find(t => t.id === paramsValue.topic);
  if (!course || !topic) notFound();
  const notes = await lessonNotes(course.id, topic.id);
  const base = "/learn/" + course.id;
  return (
    <div className="mx-auto max-w-3xl space-y-5 wrap-anywhere">
      <Link className="text-sm font-semibold text-primary hover:underline" href={base}>← {course.name}</Link>
      <h1>{topic.title}</h1>
      <Link href={"/assessments?topic=" + topic.id} className="block text-sm font-semibold text-primary">Find topic quizzes →</Link>
      <p className="text-sm text-muted-foreground">{topic.count} of {topic.total} {topic.total === 1 ? "task" : "tasks"} complete · Manual progress only</p>
      {!!topic.requires.length && (
        <section className="rounded-xl bg-accent p-4 text-sm text-accent-foreground">
          <h2 className="font-semibold">{topic.blocked ? "Complete these prerequisites first" : "Prerequisites complete"}</h2>
          {topic.requires.map(id => {
            const required = course.topics.find(t => t.id === id);
            return required ? <Link key={id} className="mt-2 block underline" href={base + "/" + id}>{required.title}</Link>
              : <p key={id}>A required topic is currently unavailable.</p>;
          })}
        </section>
      )}
      {topic.items.map(item => {
        const lesson = notes.find(n => n.id === item.id);
        return (
          <Resource item={item} blocked={topic.blocked} key={item.id}>
            {lesson && <>
              <p className="leading-7 whitespace-pre-wrap">{lesson.notes}</p>
              <div className="space-y-3 rounded-xl bg-muted p-4 text-sm leading-6">
                <h3 className="font-semibold">Check your understanding</h3>
                <p>{lesson.question}</p>
                <details><summary className="cursor-pointer font-semibold text-primary">Show explanation</summary>
                  <p className="mt-2 whitespace-pre-wrap">{lesson.answer}</p>
                </details>
              </div>
            </>}
          </Resource>
        );
      })}
      <p className="text-sm leading-6 text-muted-foreground">
        {notes.length ? "Complete all subtopics to finish this topic. Extra reading and coding practice are optional."
          : "Complete all listed resources to finish this topic."} Manual checks do not verify external solves or affect competency.
      </p>
      {course.next && course.next.id !== topic.id &&
        <Link className="block font-semibold text-primary" href={base + "/" + course.next.id}>Next up · {course.next.title} →</Link>}
    </div>
  );
}
