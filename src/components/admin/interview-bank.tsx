"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { categories, interviewEdit } from "@/validation/interviews";
import { Difficulty } from "@/generated/prisma/enums";
import type { InterviewQuestion } from "@/generated/prisma/client";

const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background px-3 py-2 font-normal";

export function InterviewBank({ questions }: { questions: InterviewQuestion[] }) {
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const current = questions.find(q => q.id === id);
  async function save(form: HTMLFormElement) {
    const data = new FormData(form);
    const parsed = interviewEdit.safeParse({
      ...Object.fromEntries(data), action: "interview", published: data.has("published"),
      reference: data.get("reference") || null,
      existing: current && { id, revision: current.revision },
    });
    if (!parsed.success) return setError("Check the required fields and use an HTTPS reference without credentials.");
    setBusy(true);
    const response = await fetch("/api/admin", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) return setError("Couldn’t save. Refresh to check your access and the current revision.");
    form.reset();
    setId("");
    setError("");
    toast.success("Interview question saved");
    router.refresh();
  }
  return <div className="mx-auto w-full max-w-3xl space-y-5 text-sm font-medium">
    <label className="block">Create or edit<select disabled={busy} className={field} value={id} onChange={e => { setId(e.target.value); setError(""); }}>
      <option value="">+ New question</option>
      {questions.map(q => <option key={q.id} value={q.id}>{q.published ? "" : "Draft · "}{q.category} · {q.prompt}</option>)}
    </select></label>
    <form key={id + current?.revision} onSubmit={e => { e.preventDefault(); void save(e.currentTarget); }}>
      <fieldset disabled={busy} className="min-w-0 space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="text-lg font-semibold">{current ? "Edit revision " + current.revision : "New question"}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Category<select name="category" defaultValue={current?.category} className={field}>
            {Object.entries(categories).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
          </select></label>
          <label>Difficulty<select name="difficulty" defaultValue={current?.difficulty} className={field}>
            {Object.values(Difficulty).map(level => <option key={level}>{level}</option>)}
          </select></label>
        </div>
        <label className="block">Question<textarea required maxLength={500} name="prompt" defaultValue={current?.prompt} className={field} /></label>
        <label className="block">Answer guide<textarea required maxLength={4000} rows={6} name="guidance" defaultValue={current?.guidance} className={field} /></label>
        <label className="block">Reference URL (optional)<input type="url" maxLength={2048} name="reference" placeholder="https://" defaultValue={current?.reference ?? ""} className={field} /></label>
        <label className="block"><input type="checkbox" name="published" defaultChecked={current?.published} /> Published</label>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <Button type="submit">{busy ? "Saving…" : "Save question"}</Button>
      </fieldset>
    </form>
  </div>;
}
