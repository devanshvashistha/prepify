import type { ReactNode } from "react";

import { requireRole } from "@/server/services/access";
import { SignOut } from "@/components/sign-out";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole("ADMIN");
  return (
    <>
      <header className="flex items-center border-b bg-card px-6 py-3 font-semibold">
        Prepify administration <SignOut />
      </header>
      <main className="mx-auto max-w-5xl p-8">{children}</main>
    </>
  );
}
