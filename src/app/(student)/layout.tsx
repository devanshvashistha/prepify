import { StudentShell } from "@/components/student-shell";

import { requireRole } from "@/server/services/access";

export default async function StudentLayout({ children }: LayoutProps<"/">) {
  await requireRole("STUDENT");
  return <StudentShell>{children}</StudentShell>;
}
