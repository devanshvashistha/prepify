import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { currentUser, requireRole } from "./access";
import { getStudent } from "./student";
import { mark } from "@/validation/learning";
import { published, readCourses, type Course } from "@/server/repositories/courses";
import { lockLearner } from "./scoring";
import { reconcile } from "./gaps";
export type { Course, Topic, Item } from "@/server/repositories/courses";

export const learning = cache(async (subjectId?: string) => {
  const student = await requireRole("STUDENT");
  if (!(await getStudent()).profile?.completedAt) redirect("/onboarding");
  return readCourses(db, student.id, subjectId);
});

export function recentStudyDays(courses: Course[]) {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - 6);
  const first = start.toISOString().slice(0, 10);
  const days = new Set<string>();
  for (const course of courses) for (const topic of course.topics) for (const item of topic.items) {
    if (item.kind === "LESSON" && item.markedDay && item.markedDay >= first) days.add(item.markedDay);
  }
  return days.size;
}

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
    if (field === "complete") await lockLearner(tx, userId);
    const item = await tx.studyItem.findUnique({
      where: { id: itemId, ...published, topic: {
        published: true, unit: { published: true, subject: { archived: false } },
      } },
      select: { revision: true, topicId: true, topic: { select: { unit: { select: { subjectId: true } } } } },
    });
    if (!item) return 404;
    if (item.revision !== revision) return 409;
    const subject = item.topic.unit.subjectId;
    if (field === "complete" && value) {
      const [course] = await readCourses(tx, userId, subject);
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
    if (field === "complete" && subject === "dsa") await reconcile(tx, userId);
    return 204;
  }, { timeout: 20000 });
}
