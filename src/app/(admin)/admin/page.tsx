import Link from "next/link";
import { ArrowUpRight, BookOpen, History, ShieldCheck, Users } from "lucide-react";
import { adminViewer } from "@/server/services/admin";
import { overview } from "@/server/repositories/admin";
import { permissionLabels } from "@/validation/admin";

export default async function AdminHome() {
  const { name, grants } = await adminViewer();
  const counts = await overview();
  const metrics = [
    [counts.students, "Student accounts", "/admin/accounts?role=STUDENT", Users],
    [counts.admins, "Administrators", "/admin/accounts?role=ADMIN", ShieldCheck],
    [counts.subjects, "Active subjects", "/admin/content", BookOpen],
    [counts.events, "Audit events", "/admin/audit", History],
  ] as const;
  return (
    <>
      <section className="rounded-2xl bg-[#083d3b] p-6 text-white sm:p-9">
        <p className="mb-3 text-sm font-medium text-[#acf1d4]">Administration</p>
        <h1 className="wrap-anywhere">Welcome, {name}</h1>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(([count, label, href, Icon]) => count !== null && (
          <Link key={label} href={href} className="rounded-xl border bg-card p-5 hover:border-primary">
            <div className="flex items-center justify-between text-primary">
              <Icon className="size-10 rounded-lg bg-accent p-2" /><ArrowUpRight size={18} />
            </div>
            <p className="mt-4 text-3xl font-semibold">{count}</p>
            <p className="mt-1 text-sm text-muted-foreground">{label}</p>
          </Link>
        ))}
      </div>
      {grants.includes("AUDIT") && <Link className="block rounded-xl border bg-card p-5 font-semibold text-primary hover:border-primary" href="/admin/coding">Platform connections and sync history →</Link>}
      {grants.includes("ACCESS") && <Link className="block rounded-xl border bg-card p-5 font-semibold text-primary hover:border-primary" href="/admin/jobs">Jobs, evaluation history and notifications →</Link>}
      {grants.includes("CONTENT") && <Link className="block rounded-xl border bg-card p-5 font-semibold text-primary hover:border-primary" href="/admin/reviews">Review student resources →</Link>}
      {grants.includes("ACCESS") && <Link className="block rounded-xl border bg-card p-5 font-semibold text-primary hover:border-primary" href="/admin/scoring">Competency scoring and versions →</Link>}
      {grants.includes("ACCESS") && <Link className="block rounded-xl border bg-card p-5 font-semibold text-primary hover:border-primary" href="/admin/benchmarks">Placement tiers and benchmarks →</Link>}
      <section className="rounded-xl border bg-card p-6">
        <h2 className="font-semibold">Your permissions</h2>
        {!grants.length && <p className="mt-3 text-sm">No management permissions assigned.</p>}
        <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {grants.map(grant => <li key={grant} className="flex items-center gap-2">
            <ShieldCheck className="text-primary" size={18} />{permissionLabels[grant]}
          </li>)}
        </ul>
      </section>
    </>
  );
}
