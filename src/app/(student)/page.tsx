import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, BadgeCheck, ChartNoAxesColumn, GraduationCap, Pencil, Target } from "lucide-react";
import { getStudent } from "@/server/services/student";
import { StudyOverview } from "@/components/learning/overview";
import { AttemptHistory } from "@/components/assessments/history";
import { CodingSummary } from "@/components/coding/summary";

const dimensions = [
  "Data Structures and Algorithms",
  "Problem-Solving Consistency",
  "Coding Practice Depth",
  "Topic Coverage Breadth",
];

export default async function Home() {
  const { name, email, profile } = await getStudent();
  if (!profile?.completedAt || !profile.tier) redirect("/onboarding");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="wrap-anywhere">Welcome, {name.split(/\s+/)[0]}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your placement preparation overview</p>
      </div>
      <section className="relative isolate flex items-center justify-between overflow-hidden rounded-2xl bg-[#083d3b] p-6 text-white sm:p-8">
        <div className="max-w-md">
          <h2 className="flex items-center gap-2 text-sm font-medium text-[#acf1d4]">
            <Target size={18} /> Placement goal
          </h2>
          <p className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{profile.tier.name}</p>
          <p className="mt-2 text-sm leading-6 text-white/85">
            {profile.tier.active ? profile.tier.description : "This goal is no longer available. Choose another goal."}
          </p>
          <Link href="/goal" className="mt-5 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-primary hover:bg-accent">
            Change goal <ArrowUpRight size={16} />
          </Link>
        </div>
        <svg viewBox="0 0 260 190" aria-hidden className="hidden w-56 shrink-0 lg:block">
          <circle cx="132" cy="95" r="91" fill="#11514d" />
          <path d="M5 166Q76 88 136 115T254 90" stroke="#79bfb0" strokeDasharray="4 6" fill="none"/>
          <path d="M29 168 94 69 163 168Z" fill="#45988b"/>
          <path d="M75 168 156 46 237 168Z" fill="#92e5c9"/>
          <path d="M156 46 237 168H156Z" fill="#4bc1a5"/>
          <path d="M123 96 156 46 189 96 166 85 156 96 143 86Z" fill="white"/>
          <path d="M156 47V8" stroke="white" strokeWidth="3"/>
          <path d="M158 8 203 19 158 32Z" fill="#ffc16e"/>
          <circle cx="74" cy="47" r="14" fill="#ffc16e"/>
        </svg>
      </section>
      <CodingSummary />
      <StudyOverview compact />
      <AttemptHistory compact />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-semibold"><GraduationCap className="text-primary"/> My profile</h2>
            <Link href="/profile" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              <Pencil size={14} /> Edit profile
            </Link>
          </div>
          <p className="mt-5 font-medium wrap-anywhere">{name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm wrap-anywhere text-muted-foreground">
            <BadgeCheck aria-label="Verified email" size={17} className="shrink-0 text-primary" />{email}
          </p>
          <dl className="mt-5 space-y-3 border-t pt-4 text-sm">
            {[
              ["Institution", profile.institution],
              ["Discipline", profile.discipline],
              ["Degree", profile.degree ?? "Not provided"],
              ["Graduation", profile.graduationYear],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="rounded-2xl border bg-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-semibold"><ChartNoAxesColumn className="text-primary" /> Coding competency</h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Scoring and benchmark comparisons are not available yet. Activity imports do not produce scores.
          </p>
          <ul className="mt-3 divide-y text-sm">
            {dimensions.map(label => (
              <li key={label} className="flex flex-wrap items-center justify-between gap-2 py-3">
                {label}<span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">Unavailable</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
