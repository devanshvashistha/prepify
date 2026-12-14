import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { Curriculum } from "@/validation/learning";

type Tx = Prisma.TransactionClient;

async function validRequirements(tx: Tx, subjectId: string, id: string | undefined, requires: string[]) {
  if (!requires.length) return true;
  const topics = await tx.studyTopic.findMany({
    where: { unit: { subjectId } },
    select: { id: true, prerequisites: { select: { requiredId: true } } },
  });
  const graph = new Map(topics.map(t => [t.id, t.prerequisites.map(edge => edge.requiredId)]));
  const pending = [...requires];
  const visited = new Set<string>();
  while (pending.length) {
    const current = pending.pop()!;
    if (current === id || !graph.has(current)) return false;
    if (visited.has(current)) continue;
    visited.add(current);
    pending.push(...graph.get(current)!);
  }
  return true;
}

// Called inside the serializable CONTENT-authorized admin transaction.
export async function writeCurriculum(tx: Tx, actorId: string, input: Curriculum) {
  const { parentId, existing, title, position, published } = input;
  const data = { title, position, published };
  const parent = input.kind === "UNIT"
    ? await tx.subject.findUnique({ where: { id: parentId } })
    : input.kind === "TOPIC"
      ? (await tx.studyUnit.findUnique({ where: { id: parentId }, include: { subject: true } }))?.subject
      : (await tx.studyTopic.findUnique({ where: { id: parentId }, include: { unit: { include: { subject: true } } } }))?.unit.subject;
  if (!parent || parent.archived) return 409;

  let before;
  let saved;
  if (input.kind === "UNIT") {
    before = existing && await tx.studyUnit.findUnique({ where: { id: existing.id, subjectId: parentId } });
    if (existing && before?.updatedAt.toISOString() !== existing.version) return 409;
    saved = before ? await tx.studyUnit.update({ where: { id: before.id }, data })
      : await tx.studyUnit.create({ data: { ...data, subjectId: parent.id } });
  } else if (input.kind === "TOPIC") {
    before = existing && await tx.studyTopic.findUnique({
      where: { id: existing.id, unitId: parentId }, include: { prerequisites: true },
    });
    if (existing && before?.updatedAt.toISOString() !== existing.version) return 409;
    if (!await validRequirements(tx, parent.id, before?.id, input.requires)) return 400;
    saved = before ? await tx.studyTopic.update({ where: { id: before.id }, data })
      : await tx.studyTopic.create({ data: { ...data, unitId: parentId } });
    await tx.topicRequirement.deleteMany({ where: { topicId: saved.id } });
    const topicId = saved.id;
    if (input.requires.length) await tx.topicRequirement.createMany({
      data: input.requires.map(requiredId => ({ topicId, requiredId })),
    });
  } else {
    before = existing && await tx.studyItem.findUnique({ where: { id: existing.id, topicId: parentId } });
    if (existing && (before?.updatedAt.toISOString() !== existing.version || before.kind !== input.kind)) return 409;
    const content = {
      title,
      notes: input.kind === "PROBLEM" ? null : input.notes ?? null,
      question: input.kind === "LESSON" ? input.question : null,
      answer: input.kind === "LESSON" ? input.answer : null,
      url: input.kind === "LESSON" ? null : input.url,
      difficulty: input.kind === "PROBLEM" ? input.difficulty : null,
    };
    const old = before;
    const changed = old && (Object.keys(content) as (keyof typeof content)[]).some(k => old[k] !== content[k]);
    const fields = { ...data, ...content, archived: input.archived };
    saved = before ? await tx.studyItem.update({
      where: { id: before.id }, data: { ...fields, revision: before.revision + (changed ? 1 : 0) },
    }) : await tx.studyItem.create({ data: { ...fields, topicId: parentId, kind: input.kind } });
  }
  await tx.auditEvent.create({ data: {
    actorId, subjectId: parent.id, action: input.kind + (existing ? "_UPDATED" : "_CREATED"),
    details: JSON.stringify({ before, after: saved, requires: input.kind === "TOPIC" ? input.requires : undefined }),
  } });
  return existing ? 200 : 201;
}
