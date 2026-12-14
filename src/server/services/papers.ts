import "server-only";
import { randomInt } from "node:crypto";
import type { Paper, Prisma } from "@/generated/prisma/client";
import { sections, snapshot, type AssessmentEdit } from "@/validation/assessment";
import { db } from "@/server/db";


type Tx = Prisma.TransactionClient;
const visible = { published: true, unit: { published: true, subject: { archived: false } } };
const category = { unit: { include: { subject: true } } };

export async function writeAssessment(tx: Tx, actorId: string, input: AssessmentEdit) {
  const { existing, action, ...fields } = input;
  const ids = "sections" in fields ? fields.sections.map(row => row.topicId) : [fields.topicId];
  const count = await tx.studyTopic.count({ where: { id: { in: ids }, unit: { subject: { archived: false } } } });
  if (count !== ids.length) return 400;
  const revision = (existing?.revision ?? 0) + 1;
  let saved;
  let before;
  if ("sections" in fields) {
    before = existing && await tx.paper.findUnique({ where: { id: existing.id } });
    if (existing && before?.revision !== existing.revision) return 409;
    saved = before ? await tx.paper.update({ where: { id: before.id }, data: { ...fields, revision } })
      : await tx.paper.create({ data: fields });
  } else {
    before = existing && await tx.question.findUnique({ where: { id: existing.id } });
    if (existing && before?.revision !== existing.revision) return 409;
    saved = before ? await tx.question.update({ where: { id: before.id }, data: { ...fields, revision } })
      : await tx.question.create({ data: fields });
  }
  await tx.auditEvent.create({ data: { actorId,
    action: action.toUpperCase() + (existing ? "_UPDATED" : "_CREATED"),
    details: JSON.stringify({ before, after: saved }, (key, value) =>
      ["correct", "choices", "explanation", "prompt"].includes(key) ? undefined : value),
  } });
  return existing ? 200 : 201;
}

async function pool(tx: Tx, topicIds: string[]) {
  return tx.question.findMany({
    where: { published: true, topicId: { in: topicIds }, topic: visible },
    include: { topic: { include: category } },
  });
}

function plan<T extends { topicId: string; difficulty: string }>(paper: Paper, questions: T[]) {
  return sections.parse(paper.sections).map(section => ({
    ...section,
    candidates: questions.filter(q => q.topicId === section.topicId &&
      (!section.difficulty || q.difficulty === section.difficulty)),
  }));
}

export async function catalog(topicId?: string) {
  const [papers, topics] = await Promise.all([
    db.paper.findMany({ where: { published: true, kind: topicId ? "QUIZ" : undefined }, orderBy: { title: "asc" } }),
    db.studyTopic.findMany({ where: { ...visible, id: topicId }, include: {
      ...category, questions: { where: { published: true }, select: { difficulty: true, topicId: true } },
    } }),
  ]);
  const byId = new Map(topics.map(t => [t.id, t]));
  const questions = topics.flatMap(t => t.questions);
  return papers.flatMap(paper => {
    const rows = plan(paper, questions);
    if (rows.some(row => !byId.has(row.topicId))) return [];
    const distribution = rows.map(row => {
      const topic = byId.get(row.topicId)!;
      return { topicId: row.topicId, subject: topic.unit.subject.name, category: topic.unit.title,
        topic: topic.title, count: row.count, difficulty: row.difficulty };
    });
    return [{ ...paper, sections: distribution, total: rows.reduce((n, r) => n + r.count, 0),
      available: rows.every(r => r.candidates.length >= r.count) }];
  });
}

export async function draw(tx: Tx, paper: Paper) {
  const questions = await pool(tx, sections.parse(paper.sections).map(row => row.topicId));
  const rows = plan(paper, questions);
  if (rows.some(row => row.candidates.length < row.count)) return null;
  return snapshot.parse(rows.flatMap(({ candidates, count }) => {
    const picked = [];
    for (let i = 0; i < count; i++) {
      const [q] = candidates.splice(randomInt(candidates.length), 1);
      const { unit } = q.topic;
      picked.push({ ...q, topic: q.topic.title, category: unit.title,
        subjectId: unit.subjectId, subject: unit.subject.name });
    }
    return picked;
  }));
}
