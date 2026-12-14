import { z } from "zod";
import { AccountStatus, AdminPermission, Role } from "@/generated/prisma/enums";

export const permissionLabels = {
  STUDENTS: "Manage student accounts",
  CONTENT: "Manage subjects and curriculum",
  AUDIT: "Read audit history",
  ACCESS: "Manage administrators and permissions",
} satisfies Record<AdminPermission, string>;

export const permissions = Object.values(AdminPermission);
const existing = z.strictObject({ id: z.string().min(1).max(191), version: z.iso.datetime() });
const grants = z.array(z.enum(AdminPermission)).max(permissions.length)
  .refine(items => new Set(items).size === items.length)
  .refine(items => !items.includes("ACCESS") || items.length === permissions.length);

export const subjectFields = z.strictObject({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(500),
});

export const adminChange = z.discriminatedUnion("action", [
  existing.extend({ action: z.literal("status"), status: z.enum(AccountStatus) }),
  existing.extend({ action: z.literal("access"), role: z.enum(Role), permissions: grants })
    .refine(data => (data.role === "ADMIN") === (data.permissions.length > 0)),
  subjectFields.extend({ action: z.literal("create") }),
  existing.extend({ action: z.literal("edit"), ...subjectFields.shape }),
  existing.extend({ action: z.literal("archive"), archived: z.boolean() }),
]);
export type AdminChange = z.infer<typeof adminChange>;

export const filters = z.object({
  deletion: z.literal("yes").optional().catch(undefined),
  q: z.string().trim().max(100).catch(""),
  page: z.coerce.number().int().positive().max(100000).catch(1),
  status: z.enum(AccountStatus).optional().catch(undefined),
  role: z.enum(Role).optional().catch(undefined),
});
