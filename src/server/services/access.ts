import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@/generated/prisma/client";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export const currentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return db.user.findUnique({
    where: { id: session.user.id, status: "ACTIVE", emailVerified: true },
    select: { id: true, role: true, name: true, email: true },
  });
});

export async function requireRole(role: Role) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(user.role === "ADMIN" ? "/admin" : "/");
  return user;
}

export async function redirectAuthenticated() {
  const user = await currentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/");
}
