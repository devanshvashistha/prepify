"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dimensions, labels } from "@/validation/scoring";
import type { Targets } from "@/validation/benchmarks";

type Tier = { id: string; revision: number; name: string; description: string; active: boolean };
const field = "mt-1 block w-full min-w-0 rounded-md border bg-background p-2";
export function PlacementEditor({ tier, publish }: {
  tier?: Tier; publish?: { version: number; targets?: Targets; description?: string };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(form: HTMLFormElement) {
    const data = new FormData(form);
    const existing = tier ? { id: tier.id, revision: tier.revision } : null;
    const description = data.get("description");
    const input = publish ? {
      action: "benchmark", existing, description, rationale: data.get("rationale"),
      targets: Object.fromEntries(dimensions.map(k => [k, Number(data.get(k))])),
    } : { action: "tier", existing, description, name: data.get("name"), active: data.has("active") };
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      return setError(response?.status === 422 ? "This name is already taken." :
        response?.status === 409 ? "Check for unchanged or outdated values. Keep at least one tier active." :
        "Couldn’t save. Check the fields and your permissions.");
    }
    form.reset();
    toast.success(publish ? "Benchmark published" : "Tier saved");
    router.refresh();
  }
  return <form onSubmit={e => { e.preventDefault(); void save(e.currentTarget); }}>
    <fieldset disabled={busy} className="min-w-0 space-y-4 border-t pt-4 text-sm">
      {publish ? <div className="grid gap-3 sm:grid-cols-2">
        {dimensions.map(k => <label key={k}>{labels[k]}
          <input type="number" min={0} max={100} step="0.01" required className={field} name={k} defaultValue={publish.targets?.[k]} />
        </label>)}
      </div> : <>
        <label className="block">Tier name<input required maxLength={100} className={field} name="name" defaultValue={tier?.name} /></label>
        <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked={tier?.active} /> Available for selection</label>
      </>}
      <label className="block">{publish ? "Benchmark description" : "Tier description"}
        <textarea required maxLength={300} className={field} name="description" defaultValue={publish ? publish.description : tier?.description} />
      </label>
      {publish && <label className="block">Why these targets?
        <textarea required maxLength={500} className={field} name="rationale" />
      </label>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit">{busy ? "Saving…" : publish ? "Publish version " + publish.version : tier ? "Save tier" : "Create tier"}</Button>
    </fieldset>
  </form>;
}
