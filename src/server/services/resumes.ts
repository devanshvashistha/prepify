import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { maxPdfBytes, resumeFields, resumeChange } from "@/validation/resumes";
import { learnerId } from "./student";

const metadata = {
  id: true, number: true, label: true, targetRole: true, size: true, revision: true,
  uploadedAt: true, deletedAt: true,
};

export async function versions() {
  const userId = await learnerId();
  return db.resumeVersion.findMany({ where: { userId }, select: metadata, orderBy: { number: "desc" } });
}

// Check file framing and the declared cross-reference table or stream.
// Never render uploaded documents or execute embedded content.
function hasPdfStructure(bytes: Uint8Array) {
  const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (!/^%PDF-(1\.[0-7]|2\.0)[\r\n]/.test(data.toString("latin1", 0, 12))) return false;
  const tail = data.toString("latin1", Math.max(0, data.length - 1024));
  const match = /startxref\s+(\d{1,10})\s+%%EOF\s*$/.exec(tail);
  if (!match) return false;
  const offset = Number(match[1]);
  if (offset < 9 || offset >= data.length - 12) return false;
  const section = data.toString("latin1", offset, offset + 4096);
  if (/^xref\s+\d+\s+\d+\s+\d{10}\s+\d{5}\s+[fn]/.test(section)) {
    const trailer = data.lastIndexOf("trailer");
    return trailer > offset && data.indexOf("<<", trailer) > trailer && data.indexOf(" obj") > 0;
  }
  return /^\d+\s+\d+\s+obj\s*<</.test(section) && /\/Type\s*\/XRef\b/.test(section) && section.includes("stream");
}

export async function uploadResume(userId: string, form: FormData) {
  if ([...form.keys()].sort().join(",") !== "file,label,targetRole") return 400;
  const parsed = resumeFields.safeParse({ label: form.get("label"), targetRole: form.get("targetRole") });
  if (!parsed.success) return 400;
  const file = form.get("file");
  if (!(file instanceof File) || file.type !== "application/pdf" || !/\.pdf$/i.test(file.name)) return 415;
  if (file.size > maxPdfBytes) return 413;
  const pdf = new Uint8Array(await file.arrayBuffer());
  if (!hasPdfStructure(pdf)) return 415;
  const { label, targetRole } = parsed.data;
  try {
    return await db.$transaction(async tx => {
      const last = await tx.resumeVersion.findFirst({ where: { userId }, orderBy: { number: "desc" }, select: { number: true } });
      await tx.resumeVersion.create({
        data: { userId, number: (last?.number ?? 0) + 1, label, targetRole: targetRole || null, size: file.size, pdf },
        select: { id: true },
      });
      return 201;
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2034"].includes(error.code)) return 409;
    throw error;
  }
}

export async function changeResume(userId: string, id: string, input: unknown) {
  const parsed = resumeChange.safeParse(input);
  if (!parsed.success) return 400;
  const data = parsed.data;
  const where = { userId, id, deletedAt: null };
  const update = data.action === "delete"
    ? { deletedAt: new Date(), pdf: null, label: null, targetRole: null, size: null }
    : { label: data.label, targetRole: data.targetRole || null };
  const result = await db.resumeVersion.updateMany({
    where: { ...where, revision: data.revision }, data: { ...update, revision: { increment: 1 } },
  });
  if (result.count) return 204;
  return await db.resumeVersion.count({ where }) ? 409 : 404;
}

export async function downloadResume(userId: string, id: string) {
  return db.resumeVersion.findFirst({
    where: { id, userId, deletedAt: null }, select: { pdf: true, number: true },
  });
}
