import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { databaseAdapter } from "../src/server/database-adapter";
import { courses, problems } from "./curriculum";

const connection = process.env.MIGRATION_DATABASE_URL;
if (!connection) throw new Error("Set MIGRATION_DATABASE_URL in .env.migrate");
const db = new PrismaClient({ adapter: databaseAdapter(connection, process.env.MYSQL_PUBLIC_KEY_PATH) });

try {
  await db.$transaction(async tx => {
    for (const course of courses) {
      // Install a whole course once. A rerun must never overwrite editorial changes.
      const { id, name, description } = course;
      if (await tx.subject.findUnique({ where: { id } })) continue;
      await tx.subject.create({ data: { id, name, description } });
      const items: Prisma.StudyItemCreateManyInput[] = [];
      const edges: Prisma.TopicRequirementCreateManyInput[] = [];
      let problemIndex = 0;
      for (const [index, [unit, topics]] of course.units.entries()) {
        const unitId = id + "-unit-" + index;
        await tx.studyUnit.create({ data: {
          id: unitId, subjectId: id, title: unit, position: index + 1, published: true,
        } });
        for (const [position, [key, title, required, subtopic, notes, question, answer]] of topics.entries()) {
          const topicId = id + "-" + key;
          await tx.studyTopic.create({ data: { id: topicId, unitId, title, position: position + 1, published: true } });
          if (required) edges.push({ topicId, requiredId: id + "-" + required });
          items.push({
            id: topicId + "-lesson", topicId, kind: "LESSON", title: subtopic, notes, question, answer,
            position: 1, published: true,
          });
          if (id === "dsa") {
            const [label, slug, difficulty] = problems[problemIndex++];
            items.push({
              id: topicId + "-problem", topicId, kind: "PROBLEM", title: label, difficulty,
              url: "https://leetcode.com/problems/" + slug + "/", position: 2, published: true,
            });
          }
          const reading = course.readings[key];
          if (reading) items.push({
            id: topicId + "-reading", topicId, kind: "READING", title: reading[0], url: reading[1],
            position: 2, published: true,
          });
        }
      }
      await tx.studyItem.createMany({ data: items });
      await tx.topicRequirement.createMany({ data: edges });
      await tx.auditEvent.create({ data: {
        action: "CURRICULUM_INSTALLED", subjectId: id, details: `Starter curriculum v1 · ${items.length} study items`,
      } });
    }
  }, { timeout: 30000 });
  console.log("Starter curriculum installed. Existing courses were preserved.");
} finally {
  await db.$disconnect();
}
