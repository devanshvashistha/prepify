import { StudentShell } from "@/components/student-shell";

export default function StudentLayout({ children }: LayoutProps<"/">) {
  return <StudentShell>{children}</StudentShell>;
}
