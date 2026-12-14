import type { ReactNode } from "react";
import { GraduationCap } from "lucide-react";
import { adminViewer } from "@/server/services/admin";
import { SignOut } from "@/components/sign-out";
import { AdminNav } from "@/components/admin/navigation";
import { ThemeToggle } from "@/components/theme";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { grants } = await adminViewer();
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="flex h-17 items-center gap-3">
            <GraduationCap aria-hidden className="size-9 rounded-lg bg-primary p-1.5 text-primary-foreground" />
            <span className="text-xl font-bold tracking-tight">Prepify</span>
            <span className="border-l pl-3 text-sm text-muted-foreground">Admin</span>
            <ThemeToggle />
            <SignOut />
          </div>
          <AdminNav grants={grants} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:p-8">{children}</main>
    </>
  );
}
