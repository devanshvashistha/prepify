import { redirect } from "next/navigation";
import { getStudent, getTierOptions } from "@/server/services/student";
import { GoalForm, SetupPanel } from "@/components/student/forms";

export default async function Goal() {
  const { profile } = await getStudent();
  if (!profile?.completedAt) redirect("/onboarding");
  return (
    <SetupPanel>
      <GoalForm tiers={await getTierOptions()} current={profile.tier?.id} />
    </SetupPanel>
  );
}
