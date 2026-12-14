import { PrismaClient } from "../src/generated/prisma/client";
import { databaseAdapter } from "../src/server/database-adapter";
import { assessmentEdit } from "../src/validation/assessment";
import { aptitude, core } from "./question-bank";

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw Error("Missing MIGRATION_DATABASE_URL");
const db = new PrismaClient({ adapter: databaseAdapter(url, process.env.MYSQL_PUBLIC_KEY_PATH) });
const subjectId = "aptitude";

try {
  await db.$transaction(async tx => {
    if (await tx.subject.findUnique({ where: { id: subjectId } })) {
      console.log("Aptitude already installed. Existing bank and papers preserved.");
      return;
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
    console.log("Installed aptitude, 69 questions, 69 quizzes and one 30-question mock.");
  }, { timeout: 30000 });
} finally {
  await db.$disconnect();
}
