import "server-only";
import type { Prisma } from "@/generated/prisma/client";

export function notify(tx: Prisma.TransactionClient, userId: string, event: string, message: string,
  path: "/competency" | "/roadmap" | "/submissions" | "/coding" | "/notifications") {
  return tx.notice.createMany({ data: [{ userId, event, message, path }], skipDuplicates: true });
}
