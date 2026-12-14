import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { currentUser, requireRole } from "./access";
import { getStudent } from "./student";
import { mark } from "@/validation/learning";
import type { Prisma } from "@/generated/prisma/client";

const order = [{ position: "asc" }, { title: "asc" }] as const;
const published = { published: true, archived: false };

async function readCourses(tx: Prisma.TransactionClient, userId: string, subjectId?: string) {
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
              id: true, title: true, kind: true, revision: true, difficulty: true, url: true,
              marks: { where: { userId }, select: { bookmarked: true, completedRevision: true } },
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
        const items = topic.items.map(({ marks, ...item }) => ({
          ...item, saved: !!marks[0]?.bookmarked, done: marks[0]?.completedRevision === item.revision,
          revised: !!marks[0]?.completedRevision && marks[0].completedRevision !== item.revision,
        }));
        const lessons = items.filter(i => i.kind === "LESSON");
        const tasks = lessons.length ? lessons : items;
        const count = tasks.filter(i => i.done).length;
        return {
          id: topic.id, title: topic.title, items, count, total: tasks.length,
          complete: count === tasks.length, requires: topic.prerequisites.map(p => p.requiredId),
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

export const learning = cache(async (subjectId?: string) => {
  const student = await requireRole("STUDENT");
  if (!(await getStudent()).profile?.completedAt) redirect("/onboarding");
  return readCourses(db, student.id, subjectId);
});

export async function lessonNotes(subjectId: string, topicId: string) {
  const [course] = await learning(subjectId);
  if (!course?.topics.some(topic => topic.id === topicId)) return [];
  return db.studyItem.findMany({
    where: {
      topicId, ...published, kind: "LESSON",
      topic: { published: true, unit: { published: true, subject: { id: subjectId, archived: false } } },
    },
    select: { id: true, notes: true, question: true, answer: true },
  });
}

export async function updateMark(body: unknown) {
  const user = await currentUser();
  if (!user) return 401;
  if (user.role !== "STUDENT" || !(await getStudent()).profile?.completedAt) return 403;
  const input = mark.safeParse(body);
  if (!input.success) return 400;
  const { itemId, field, value, revision } = input.data;
  const userId = user.id;
  return db.$transaction(async tx => {
    const item = await tx.studyItem.findUnique({
      where: { id: itemId, ...published, topic: {
        published: true, unit: { published: true, subject: { archived: false } },
      } },
      select: { revision: true, topicId: true, topic: { select: { unit: { select: { subjectId: true } } } } },
    });
    if (!item) return 404;
    if (item.revision !== revision) return 409;
    if (field === "complete" && value) {
      const [course] = await readCourses(tx, userId, item.topic.unit.subjectId);
      const topic = course?.topics.find(t => t.id === item.topicId);
      if (!topic || topic.blocked) return 409;
    }
    const data = field === "bookmark" ? { bookmarked: value } : {
      completedAt: value ? new Date() : null, completedRevision: value ? revision : null,
    };
    await tx.studyMark.upsert({
      where: { userId_itemId: { userId, itemId } },
      create: { userId, itemId, ...data }, update: data,
    });
    return 204;
  });
}
