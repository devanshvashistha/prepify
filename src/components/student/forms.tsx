"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight, Check, GraduationCap, Target } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { academics, type Academics, type StudentUpdate } from "@/validation/student";
import { Button } from "@/components/ui/button";

export function SetupPanel({ step, children }: { step?: 1 | 2; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-2xl py-4 sm:py-8">
      {step && (
        <div className="mb-6">
          <p className="mb-3 text-sm font-semibold text-primary">Set up your workspace · Step {step} of 2</p>
          <div className="flex gap-2" aria-hidden>
            <span className="h-1.5 flex-1 rounded-full bg-primary" />
            <span className={`h-1.5 flex-1 rounded-full ${step === 2 ? "bg-primary" : "bg-border"}`} />
          </div>
        </div>
      )}
      <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-9">{children}</section>
    </div>
  );
}

function useSave() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function save(input: StudentUpdate) {
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/student/profile", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
      });
      if (response.status === 401) return window.location.replace("/login");
      if (response.status === 409) return setError("Your options changed. Refresh and try again.");
      if (!response.ok) return setError("Couldn’t save your changes. Check the details and try again.");
      const { next } = await response.json();
      window.location.replace(next === "/onboarding" || next === "/profile" ? next : "/");
    } catch {
      setError("We couldn’t reach Prepify. Try again when you’re back online.");
    } finally {
      setPending(false);
    }
  }
  return { pending, error, save };
}

export function DeletionRequest({ requested }: { requested: boolean }) {
  const { pending, error, save } = useSave();
  return <details open={requested} className="mt-8 border-t pt-5 text-sm">
    <summary className="cursor-pointer font-semibold">{requested ? "Deletion requested · awaiting review" : "Account and data deletion"}</summary>
    <p className="my-3">An administrator will review your request. Your account remains active until processing. You can withdraw a pending request.</p>
    <Button variant="ghost" disabled={pending} onClick={() => save({ step: "deletion", requested: !requested })}>
      {requested ? "Withdraw request" : "Request account deletion"}
    </Button>
    {error && <p role="alert">{error}</p>}
  </details>;
}

const fields = [
  ["name", "Full name", "Your name"],
  ["institution", "Institution", "College or university"],
  ["discipline", "Branch or discipline", "e.g. Computer Science"],
  ["degree", "Degree (optional)", "e.g. B.Tech"],
  ["graduationYear", "Graduation year", "YYYY"],
] as const;

type Profile = Omit<Academics, "name" | "degree"> & { degree: string | null; completedAt: Date | null };

export function AcademicForm({ name, profile }: { name: string; profile?: Profile | null }) {
  const { pending, error, save } = useSave();
  const { register, handleSubmit, formState: { errors } } = useForm<Academics>({
    resolver: zodResolver(academics),
    defaultValues: {
      name, institution: profile?.institution, discipline: profile?.discipline,
      graduationYear: profile?.graduationYear, degree: profile?.degree ?? "",
    },
  });
  return (
    <form method="post" noValidate onSubmit={handleSubmit(data => save({ ...data, step: "academics" }))}>
      <GraduationCap className="mb-4 size-10 rounded-lg bg-accent p-2 text-primary" />
      <h1>{profile?.completedAt ? "Edit profile" : "Your academic profile"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Enter your current or most recent education details.</p>
      <div className="my-7 grid gap-5 sm:grid-cols-2">
        {fields.map(([key, label, placeholder], i) => (
          <label key={key} className={`text-sm font-medium ${i < 3 ? "sm:col-span-2" : ""}`}>
            {label}
            <input {...register(key, { valueAsNumber: key === "graduationYear" })}
              type={key === "graduationYear" ? "number" : "text"}
              placeholder={placeholder} aria-invalid={!!errors[key]}
              className="mt-2 h-11 w-full rounded-md border px-3 font-normal aria-invalid:border-destructive" />
            {errors[key] && <span role="alert" className="mt-1 block text-destructive">
              {key === "graduationYear" ? "Enter a valid four-digit graduation year." : errors[key]?.message}
            </span>}
          </label>
        ))}
      </div>
      <Actions error={error} pending={pending} back={profile?.completedAt ? "/" : undefined}
        label={profile?.completedAt ? "Save changes" : "Save and continue"} />
    </form>
  );
}

type Tier = Awaited<ReturnType<typeof import("@/server/services/student").getTierOptions>>[number];

export function GoalForm({ tiers, current }: { tiers: Tier[]; current?: string }) {
  const { pending, error, save } = useSave();
  const [choice, setChoice] = useState(tiers.some(t => t.id === current) ? current : undefined);
  return (
    <form method="post" onSubmit={event => {
      event.preventDefault();
      if (choice) void save({ step: "goal", tierId: choice });
    }}>
      <Target className="mb-4 size-10 rounded-lg bg-accent p-2 text-primary" />
      <h1>Choose your placement goal</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Changing your goal changes the targets and priorities. Your coding scores stay the same.
        Targets are provisional practice references out of 100.
      </p>
      <fieldset className="my-6 space-y-3">
        <legend className="sr-only">Placement goal</legend>
        {tiers.map(tier => (
          <label key={tier.id} className="flex cursor-pointer gap-3 rounded-xl border p-4 hover:border-primary has-checked:border-primary has-checked:bg-accent/50">
            <input type="radio" name="tier" required value={tier.id} checked={choice === tier.id}
              onChange={() => setChoice(tier.id)} className="mt-1 size-4 shrink-0 accent-primary" />
            <span className="min-w-0 wrap-anywhere">
              <span className="font-semibold">{tier.name}</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">{tier.description}</span>
              <span className="mt-2 block text-sm leading-6">{tier.benchmark ? <>
                {tier.benchmark.description}
                <span className="block font-medium text-primary">v{tier.benchmark.version} · DSA {tier.benchmark.targets.dsa} · Consistency {tier.benchmark.targets.consistency} · Depth {tier.benchmark.targets.depth} · Breadth {tier.benchmark.targets.breadth}</span>
              </> : "Targets have not been published yet."}</span>
            </span>
          </label>
        ))}
        {!tiers.length && <p role="status">No goals are available right now. Your profile is saved.</p>}
      </fieldset>
      <Actions pending={pending} error={error} disabled={!choice} back={current ? "/" : "/profile"}
        label={current ? "Save goal" : "Finish setup"} />
    </form>
  );
}

function Actions({ pending, error, label, back, disabled }: {
  pending: boolean; error: string; label: string; back?: string; disabled?: boolean;
}) {
  return (
    <>
      {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-5">
        {back && <Link href={back} className="mr-auto text-sm font-medium text-primary hover:underline">
          {back === "/" ? "Cancel" : "Edit details"}
        </Link>}
        <Button type="submit" disabled={pending || disabled}>
          {pending ? "Saving…" : label}
          {back === "/" ? <Check /> : <ArrowRight />}
        </Button>
      </div>
    </>
  );
}
