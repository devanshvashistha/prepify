import { getStudent } from "@/server/services/student";
import { AcademicForm, DeletionRequest, SetupPanel } from "@/components/student/forms";

export default async function Profile() {
  const { name, profile } = await getStudent();
  return (
    <SetupPanel step={profile?.completedAt ? undefined : 1}>
      <AcademicForm name={name} profile={profile} />
      {profile && <DeletionRequest requested={!!profile.deletionRequestedAt} />}
    </SetupPanel>
  );
}
