import { redirect } from "next/navigation";
import { getStudent, getTierOptions } from "@/server/services/student";
import { AcademicForm, GoalForm, SetupPanel } from "@/components/student/forms";

export default async function Onboarding() {
  const { name, profile } = await getStudent();
  if (profile?.completedAt) redirect("/");
  return (
    <SetupPanel step={profile ? 2 : 1}>
      {profile ? <GoalForm tiers={await getTierOptions()} /> : <AcademicForm name={name} />}
    </SetupPanel>
  );
}
