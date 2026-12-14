"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, History, LayoutDashboard, Users } from "lucide-react";
import type { AdminPermission } from "@/generated/prisma/enums";

const sections = [
  ["/admin", "Overview", LayoutDashboard, null],
  ["/admin/accounts", "Accounts", Users, "STUDENTS"],
  ["/admin/content", "Subjects", BookOpen, "CONTENT"],
  ["/admin/audit", "Audit log", History, "AUDIT"],
] as const;

export function AdminNav({ grants }: { grants: AdminPermission[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Administration" className="flex flex-wrap gap-x-4 sm:gap-x-8">
      {sections.map(([href, label, Icon, grant]) => (!grant || grants.includes(grant)) && (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className="flex items-center gap-2 border-b-2 border-transparent py-3 text-xs font-semibold text-muted-foreground hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary sm:text-sm">
          <Icon size={17} className="hidden sm:block" />{label}
        </Link>
      ))}
    </nav>
  );
}
