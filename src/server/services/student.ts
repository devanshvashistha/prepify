import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { requireRole, currentUser } from "./access";
import { changeDeletionRequest, findProfile, listActiveTiers, saveAcademics, saveGoal } from "@/server/repositories/student";
import { studentUpdate } from "@/validation/student";

export const getStudent = cache(async () => {
  const user = await requireRole("STUDENT");
  const profile = await findProfile(user.id);
  return { name: user.name, email: user.email, profile };
});

export async function learnerId() {
  const user = await requireRole("STUDENT");
  if (!(await getStudent()).profile?.completedAt) redirect("/onboarding");
  return user.id;
}

export async function studentAccess() {
  const user = await currentUser();
  if (!user) return { status: 401 } as const;
  if (user.role !== "STUDENT" || !(await getStudent()).profile?.completedAt) return { status: 403 } as const;
  return { status: 200, userId: user.id } as const;
}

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
  if (result.data.step === "deletion") {
    const saved = await changeDeletionRequest(user.id, result.data.requested);
    return saved ? { status: 200, next: "/profile" } : { status: 409 };
  }
  if (result.data.step === "academics") {
    const complete = await saveAcademics(user.id, result.data);
    return { status: 200, next: complete ? "/" : "/onboarding" };
  }
  const saved = await saveGoal(user.id, result.data.tierId);
  return saved ? { status: 200, next: "/" } : { status: 409 };
}
