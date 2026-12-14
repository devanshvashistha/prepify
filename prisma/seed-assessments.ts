import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { databaseAdapter } from "../src/server/database-adapter";
import { assessmentEdit } from "../src/validation/assessment";
import { aptitude, core } from "./question-bank";
import { practice } from "./topic-practice";

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw Error("Missing MIGRATION_DATABASE_URL");
const db = new PrismaClient({ adapter: databaseAdapter(url, process.env.MYSQL_PUBLIC_KEY_PATH) });
const subjectId = "aptitude";

async function expandPractice(tx: Prisma.TransactionClient) {
  const ids = [...core.map(row => row[0]), ...aptitude.flatMap(([, rows]) => rows.map(row => "apt-" + row[0]))];
  const additions = ids.flatMap((topicId, index) => {
    const rows = practice[topicId];
    if (rows?.length !== 4 || new Set(rows.map(row => row[0])).size !== 4) throw Error("Check practice for " + topicId);
    return rows.map(([prompt, right, a, b, explanation], i) => {
      const correct = (index + 2 * i + Math.floor(index / 3)) % 3;
      const choices = [a, b];
      choices.splice(correct, 0, right);
      const difficulty = i < 2 ? "EASY" as const : "MEDIUM" as const;
      const data = { topicId, prompt, choices, correct, explanation, published: true, difficulty };
      assessmentEdit.parse({ action: "question", ...data });
      return { id: "practice-" + topicId + "-" + (i + 1), ...data };
    });
  });
  const { count } = await tx.question.createMany({ data: additions, skipDuplicates: true });
  const pools = await tx.question.groupBy({ by: ["topicId"], where: { published: true }, _count: true });
  const ready = new Set(pools.filter(p => p._count >= 5).map(p => p.topicId));
  let upgraded = 0;
  for (const topicId of ids) {
    if (!ready.has(topicId)) continue;
    // Only the original unedited starter quiz is eligible. Attempts hold their own snapshots.
    const result = await tx.paper.updateMany({
      where: { id: "quiz-" + topicId, kind: "QUIZ", revision: 1, published: true, minutes: 2, allowUntimed: true },
      data: { revision: { increment: 1 }, minutes: 10,
        instructions: "Choose one answer per question. Review your answers and explanations after submission.",
        sections: [{ topicId, count: 5, difficulty: null }] },
    });
    upgraded += result.count;
  }
  const details = `Topic practice v2 · ${count} questions added, ${upgraded} quizzes expanded`;
  if (count || upgraded) await tx.auditEvent.create({ data: { action: "PRACTICE_EXPANDED", details } });
  console.log(details);
}

try {
  await db.$transaction(async tx => {
    if (await tx.subject.findUnique({ where: { id: subjectId } })) {
      return expandPractice(tx);
    }
    const topics = await tx.studyTopic.findMany({ where: { id: { in: core.map(row => row[0]) } } });
    if (topics.length !== core.length) throw Error("Run db:seed-learning before db:seed-assessments");
    const labels = new Map(topics.map(t => [t.id, t.title]));
    await tx.subject.create({ data: { id: subjectId, name: "Aptitude",
      description: "Build quantitative, logical and verbal skills with short lessons and scored practice." } });
    const entries = [...core];
    for (const [i, [title, rows]] of aptitude.entries()) {
      const unitId = "apt-unit-" + i;
      await tx.studyUnit.create({ data: { id: unitId, subjectId, title, position: i + 1, published: true } });
      for (const [index, [key, prompt, right, a, b, reason, title, question, notes]] of rows.entries()) {
        const id = "apt-" + key;
        await tx.studyTopic.create({ data: { id, title, unitId, position: index + 1, published: true,
          items: { create: { id: id + "-lesson", title: title + " essentials", kind: "LESSON",
            position: 1, notes, question, answer: notes, published: true } } } });
        labels.set(id, title);
        entries.push([id, prompt, right, a, b, reason]);
      }
    }
    const questions = entries.map(([topicId, prompt, right, a, b, explanation], i) => {
      const correct = (i * 7 + Math.floor(i / 4)) % 3;
      const choices = [a, b];
      choices.splice(correct, 0, right);
      const difficulty = ["apt-work", "apt-choose", "dsa-advanced", "dbms-normal", "cn-subnets"].includes(topicId)
        ? "MEDIUM" as const : "EASY" as const;
      const data = { id: "q-" + topicId, topicId, prompt, choices, correct, explanation, published: true, difficulty };
      assessmentEdit.parse({ action: "question", topicId, prompt, choices, correct, explanation, difficulty, published: true });
      return data;
    });
    await tx.question.createMany({ data: questions });
    const section = (topicId: string) => ({ topicId, count: 1, difficulty: null });
    await tx.paper.createMany({ data: questions.map(({ topicId }) => ({
      id: "quiz-" + topicId, title: labels.get(topicId)!, kind: "QUIZ", minutes: 2, allowUntimed: true,
      instructions: "Choose one answer. Review the explanation after submission.",
      sections: [section(topicId)], published: true,
    })) });
    const distribution = ["dsa-", "dbms-", "os-", "cn-", "apt-"].flatMap(prefix =>
      questions.filter(q => q.topicId.startsWith(prefix)).slice(0, prefix === "apt-" ? 10 : 5).map(q => section(q.topicId)));
    await tx.paper.create({ data: { id: "mock-mixed", title: "Placement foundations", kind: "MOCK",
      instructions: "Complete four technical sections and quantitative aptitude. You can revisit any answer before the deadline.",
      minutes: 45, sections: distribution, published: true } });
    await tx.auditEvent.create({ data: { action: "CURRICULUM_INSTALLED", subjectId,
      details: "Aptitude and assessment starter bank v1 · 69 questions and quizzes, one mixed mock" } });
    await expandPractice(tx);
  }, { timeout: 30000 });
} finally {
  await db.$disconnect();
}
