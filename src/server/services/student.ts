import "server-only";
import { cache } from "react";
import { requireRole, currentUser } from "./access";
import { findProfile, listActiveTiers, saveAcademics, saveGoal } from "@/server/repositories/student";
import { studentUpdate } from "@/validation/student";

export const getStudent = cache(async () => {
  const user = await requireRole("STUDENT");
  const profile = await findProfile(user.id);
  return { name: user.name, email: user.email, profile };
});

export async function getTierOptions() {
  await requireRole("STUDENT");
  return listActiveTiers();
}

export async function updateStudent(input: unknown) {
  const user = await currentUser();
  if (!user) return { status: 401 };
  if (user.role !== "STUDENT") return { status: 403 };
  const result = studentUpdate.safeParse(input);
  if (!result.success) return { status: 400 };
  if (result.data.step === "academics") {
    const complete = await saveAcademics(user.id, result.data);
    return { status: 200, next: complete ? "/" : "/onboarding" };
  }
  const saved = await saveGoal(user.id, result.data.tierId);
  return saved ? { status: 200, next: "/" } : { status: 409 };
}
