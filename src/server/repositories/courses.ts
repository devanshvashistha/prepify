import "server-only";
import type { Prisma } from "@/generated/prisma/client";

const order = [{ position: "asc" }, { title: "asc" }] as const;
export const published = { published: true, archived: false };

export async function readCourses(tx: Prisma.TransactionClient, userId: string, subjectId?: string, includeNotes = true) {
  const subjects = await tx.subject.findMany({
    where: { archived: false, id: subjectId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, description: true, units: {
      where: { published: true }, orderBy: [...order],
      select: { id: true, title: true, topics: {
        where: { published: true }, orderBy: [...order],
        select: { id: true, title: true, prerequisites: { select: { requiredId: true } },
          items: {
            where: published, orderBy: [...order],
            select: {
              id: true, title: true, kind: true, revision: true, difficulty: true, url: true, notes: includeNotes,
              marks: { where: { userId }, select: { bookmarked: true, completedRevision: true, completedAt: true } },
            },
          },
        },
      } },
    } },
  });
  return subjects.flatMap(subject => {
    const units = subject.units.map(unit => ({
      ...unit,
      topics: unit.topics.filter(topic => topic.items.length).map(topic => {
        const items = topic.items.map(({ marks, notes, ...item }) => ({
          ...(item.kind === "READING" && notes && { reading: notes }),
          ...item, saved: !!marks[0]?.bookmarked, done: marks[0]?.completedRevision === item.revision,
          ...(marks[0]?.completedRevision === item.revision && marks[0].completedAt && {
            markedDay: marks[0].completedAt.toISOString().slice(0, 10),
          }),
          revised: !!marks[0]?.completedRevision && marks[0].completedRevision !== item.revision,
        }));
        const lessons = items.filter(i => i.kind === "LESSON");
        const tasks = lessons.length ? lessons : items;
        const count = tasks.filter(i => i.done).length;
        return {
          id: topic.id, title: topic.title, items, count, total: tasks.length,
          complete: count === tasks.length, requires: topic.prerequisites.map(p => p.requiredId).sort(),
          blocked: false,
        };
      }),
    })).filter(unit => unit.topics.length);
    const topics = units.flatMap(unit => unit.topics);
    if (!topics.length) return [];
    // Resolve only fully completed chains. Missing prerequisites never imply readiness.
    const satisfied = new Set<string>();
    let size;
    do {
      size = satisfied.size;
      for (const topic of topics) {
        topic.blocked = !topic.requires.every(id => satisfied.has(id));
        if (!topic.blocked && topic.complete) satisfied.add(topic.id);
      }
    } while (satisfied.size > size);
    const count = topics.filter(t => t.complete).length;
    return [{
      ...subject, units, topics, count, total: topics.length,
      next: topics.find(t => !t.complete && !t.blocked),
    }];
  });
}

export type Course = Awaited<ReturnType<typeof readCourses>>[number];
export type Topic = Course["topics"][number];
export type Item = Topic["items"][number];
