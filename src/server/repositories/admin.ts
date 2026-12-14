import "server-only";
import { db } from "@/server/db";
import { adminViewer, requirePermission } from "@/server/services/admin";
import { filters } from "@/validation/admin";

const limit = 15;
export async function editCatalog(id: string) {
  await requirePermission("CONTENT");
  const order = [{ position: "asc" }, { title: "asc" }] as const;
  return db.subject.findUnique({
    where: { id },
    include: { units: { orderBy: [...order], include: {
      topics: { orderBy: [...order], include: {
        prerequisites: true, items: { orderBy: [...order] },
      } },
    } } },
  });
}
function paging(page: number) {
  return { skip: (page - 1) * limit, take: limit + 1 };
}

export async function overview() {
  const { grants } = await adminViewer();
  const [students, admins, subjects, events] = await Promise.all([
    grants.includes("STUDENTS") ? db.user.count({ where: { role: "STUDENT" } }) : null,
    grants.includes("ACCESS") ? db.user.count({ where: { role: "ADMIN" } }) : null,
    grants.includes("CONTENT") ? db.subject.count({ where: { archived: false } }) : null,
    grants.includes("AUDIT") ? db.auditEvent.count() : null,
  ]);
  return { students, admins, subjects, events };
}

export async function accounts(query: unknown) {
  const viewer = await requirePermission("STUDENTS");
  const { q, role, status, page, deletion } = filters.parse(query);
  const full = viewer.grants.includes("ACCESS");
  const rows = await db.user.findMany({
    where: {
      role: full ? role : "STUDENT", status,
      studentProfile: deletion ? { deletionRequestedAt: { not: null } } : undefined,
      OR: [{ name: { contains: q } }, { email: { contains: q } }],
    },
    select: {
      id: true, name: true, email: true, emailVerified: true, role: true, status: true,
      studentProfile: { select: { deletionRequestedAt: true } },
      updatedAt: true, grants: { select: { permission: true } },
    },
    orderBy: [{ name: "asc" }, { id: "asc" }], ...paging(page),
  });
  return { viewer, full, q, role, status, deletion, page, rows: rows.slice(0, limit), more: rows.length > limit };
}

export async function subjects(query: unknown) {
  await requirePermission("CONTENT");
  const { q, page } = filters.parse(query);
  const rows = await db.subject.findMany({
    where: { name: { contains: q } }, orderBy: [{ archived: "asc" }, { name: "asc" }],
    ...paging(page),
  });
  return { rows: rows.slice(0, limit), more: rows.length > limit, page, q };
}

export async function auditHistory(query: unknown) {
  await requirePermission("AUDIT");
  const { page } = filters.parse(query);
  const rows = await db.auditEvent.findMany({
    select: {
      id: true, action: true, details: true, createdAt: true,
      actor: { select: { name: true, id: true } },
      target: { select: { name: true, id: true } },
      subject: { select: { name: true, id: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }], ...paging(page),
  });
  return { rows: rows.slice(0, limit), more: rows.length > limit, page };
}

export async function questionBank() {
  await requirePermission("CONTENT");
  const [topics, questions, papers] = await Promise.all([
    db.studyTopic.findMany({ where: { unit: { subject: { archived: false } } }, include: { unit: { include: { subject: true } } },
      orderBy: [{ unit: { subject: { name: "asc" } } }, { unit: { position: "asc" } }, { position: "asc" }] }),
    db.question.findMany({ orderBy: { prompt: "asc" } }),
    db.paper.findMany({ orderBy: [{ kind: "desc" }, { title: "asc" }] }),
  ]);
  return { topics: topics.map(t => ({ id: t.id, label: [t.unit.subject.name, t.unit.title, t.title].join(" / "),
    live: t.published && t.unit.published })), questions, papers };
}
