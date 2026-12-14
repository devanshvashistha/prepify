"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dimensions, factors, labels, parameters, scoringChange, type Rubric } from "@/validation/scoring";

const field = "mt-1 block w-full min-w-0 rounded-md border bg-background p-2 font-normal";
export function ScoringEditor({ settings, version }: { settings: Rubric; version: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(data: FormData) {
    const weights = Object.fromEntries(dimensions.map(key => [key,
      factors.map((_, i) => Number(data.get(key + i)))]));
    const values = Object.fromEntries(Object.keys(parameters).map(k => [k, Number(data.get(k))]));
    const input = scoringChange.safeParse({
      action: "scoring", version, rationale: data.get("rationale"), settings: { ...values, weights },
    });
    if (!input.success) {
      const issue = input.error.issues[0];
      return setError(issue.path.join(" · ") + " — " + issue.message);
    }
    setBusy(true);
    const res = await fetch("/api/admin", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input.data),
    }).catch(() => null);
    if (!res?.ok) {
      setBusy(false);
      return setError(res?.status === 409 ? "No changes or a newer version exists. Check the current version." :
        "Couldn’t publish. Check your permissions and refresh.");
    }
    toast.success("Scoring configuration published");
    router.refresh();
  }
  return <form onSubmit={event => {
    event.preventDefault();
    void save(new FormData(event.currentTarget));
  }}>
    <fieldset disabled={busy} className="min-w-0 space-y-5 rounded-2xl border bg-card p-5 text-sm">
      <h2 className="text-lg font-semibold">Factor weights (%)</h2>
      <p className="text-muted-foreground">Each row must total 100. DSA requires volume and coverage. Keep a majority weight on recency for consistency, difficulty for depth and coverage for breadth.</p>
      {dimensions.map(key => <fieldset key={key} className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4">
        <legend className="mb-2 font-semibold">{labels[key]}</legend>
        {factors.map((factor, i) => <label key={factor}>{factor}
          <input className={field} name={key + i} type="number" required min={0} max={100} defaultValue={settings.weights[key][i]} />
        </label>)}
      </fieldset>)}
      <h2 className="border-t pt-5 text-lg font-semibold">Normalization and evidence</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {Object.entries(parameters).map(([key, label]) => <label key={key}>{label}
          <input className={field} type="number" required min={0} name={key} defaultValue={settings[key as keyof typeof parameters]} />
        </label>)}
      </div>
      <label className="block font-medium">Why are these settings changing?
        <textarea className={field} required maxLength={500} name="rationale" />
      </label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit">{busy ? "Publishing…" : "Publish version " + (version + 1)}</Button>
    </fieldset>
  </form>;
}
