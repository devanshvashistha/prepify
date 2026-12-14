"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { assessmentEdit, sections, questionFields } from "@/validation/assessment";
import { Button } from "@/components/ui/button";
import type { questionBank } from "@/server/repositories/admin";

type Data = Awaited<ReturnType<typeof questionBank>>;
const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background px-3 py-2 font-normal";
const levels = ["EASY", "MEDIUM", "HARD"];

export function Bank({ topics, questions, papers }: Data) {
  const [mode, setMode] = useState<"question" | "paper">("question");
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [keys, setKeys] = useState([0]);
  const router = useRouter();
  const q = questions.find(row => row.id === id);
  const p = papers.find(row => row.id === id);
  const row = q ?? p;
  const choices = q ? questionFields.shape.choices.parse(q.choices) : [];
  const rows = p ? sections.parse(p.sections) : [];
  const isQuestion = mode === "question";

  function select(value: string) {
    const paper = papers.find(paper => paper.id === value);
    setKeys(paper ? sections.parse(paper.sections).map((_, index) => index) : [0]);
    setId(value);
    setError("");
  }

  async function save(data: FormData) {
    setError("");
    const result = assessmentEdit.safeParse({
      action: mode, published: data.has("published"),
      existing: row && { id, revision: row.revision },
      ...(isQuestion ? {
        topicId: data.get("topic"), prompt: data.get("prompt"), choices: data.getAll("choice"),
        correct: Number(data.get("correct")), explanation: data.get("explanation"), difficulty: data.get("difficulty"),
      } : {
        title: data.get("title"), kind: data.get("kind"), instructions: data.get("instructions"),
        minutes: Number(data.get("minutes")) || null, allowUntimed: data.has("allowUntimed"),
        sections: keys.map(k => ({
          topicId: data.get("topic" + k), count: Number(data.get("count" + k)), difficulty: data.get("level" + k) || null,
        })),
      }),
    });
    if (!result.success) return setError(isQuestion ? "Enter a question, three distinct choices and an explanation."
      : "Check duration, distinct topics and counts. Quizzes use one topic. Mocks require a timer and cannot allow untimed attempts.");
    setBusy(true);
    const response = await fetch("/api/admin", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result.data),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) return setError("Couldn’t save. Check the latest revision, categories and permissions.");
    toast.success("Saved to the assessment bank");
    select("");
    router.refresh();
    return true;
  }

  function topicField(name: string, value?: string) {
    return <label className="block min-w-0">Topic
      <select required name={name} className={field} defaultValue={value ?? ""}>
        <option value="">Select topic</option>
        {topics.map(t => <option key={t.id} value={t.id}>{t.label}{t.live ? "" : " (draft)"}</option>)}
      </select>
    </label>;
  }
  return <div className="mx-auto w-full max-w-4xl space-y-5 text-sm font-medium">
    <div className="flex flex-wrap gap-2">
      {(["question", "paper"] as const).map(tab => <Button key={tab} disabled={busy}
        variant={mode === tab ? "default" : "ghost"} onClick={() => { setMode(tab); select(""); }}>
        {tab === "question" ? "Question bank" : "Quizzes and mocks"}
      </Button>)}
    </div>
    <label className="block">Create or edit
      <select className={field} disabled={busy} value={id} onChange={e => select(e.target.value)}>
        <option value="">+ New {isQuestion ? "question" : "assessment"}</option>
        {(isQuestion ? questions : papers).map(r =>
          <option key={r.id} value={r.id}>{r.published ? "" : "Draft · "}{"prompt" in r ? r.prompt : r.kind + " · " + r.title}</option>)}
      </select>
    </label>
    <form key={mode + id + row?.revision} onSubmit={async event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (await save(new FormData(form))) form.reset();
    }}>
      <fieldset disabled={busy} className="min-w-0 space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="text-lg font-semibold">{row ? "Edit revision " + row.revision : isQuestion ? "New question" : "New assessment"}</h2>
        {isQuestion ? <>
          {topicField("topic", q?.topicId)}
          <label className="block">Prompt<textarea className={field} name="prompt" required maxLength={1200} defaultValue={q?.prompt} /></label>
          {[0, 1, 2].map(i => <label className="block" key={i}>Choice {i + 1}
            <input className={field} name="choice" required maxLength={400} defaultValue={choices[i]} /></label>)}
          <label className="block">Correct choice<select name="correct" className={field} defaultValue={q?.correct ?? ""} required>
            <option value="">Choose an answer</option>
            {[0, 1, 2].map(i => <option key={i} value={i}>Choice {i + 1}</option>)}
          </select></label>
          <label className="block">Difficulty<select name="difficulty" className={field} defaultValue={q?.difficulty}>
            {levels.map(l => <option key={l}>{l}</option>)}
          </select></label>
          <label className="block">Explanation<textarea className={field} name="explanation" required maxLength={1500} defaultValue={q?.explanation} /></label>
        </> : <>
          <label className="block">Title<input className={field} name="title" required maxLength={120} defaultValue={p?.title} /></label>
          <label className="block">Type<select name="kind" className={field} defaultValue={p?.kind}>
            <option value="QUIZ">Topic quiz</option><option value="MOCK">Full-length mock</option>
          </select></label>
          <label className="block">Instructions<textarea className={field} name="instructions" required maxLength={1500} defaultValue={p?.instructions} /></label>
          <label className="block">Duration in minutes (1–300, blank for untimed only)
            <input type="number" name="minutes" className={field} min={1} max={300} defaultValue={p?.minutes ?? ""} /></label>
          <label className="block"><input type="checkbox" name="allowUntimed" defaultChecked={p?.allowUntimed} /> Allow untimed practice (quizzes only)</label>
          <p>One topic per quiz. Mocks can combine topics across subjects. Up to 100 questions total. Students cannot start if any topic lacks enough published questions.</p>
          {keys.map(k => <div key={k} className="grid items-end gap-3 rounded-xl bg-muted p-3 sm:grid-cols-[minmax(0,1fr)_5rem_8rem_auto]">
            {topicField("topic" + k, rows[k]?.topicId)}
            <label>Count<input type="number" name={"count" + k} className={field} required min={1} max={100} defaultValue={rows[k]?.count ?? 1} /></label>
            <label>Difficulty<select name={"level" + k} className={field} defaultValue={rows[k]?.difficulty ?? ""}>
              <option value="">Any</option>{levels.map(l => <option key={l}>{l}</option>)}
            </select></label>
            <Button variant="ghost" disabled={keys.length === 1} onClick={() => setKeys(keys.filter(n => n !== k))}>Remove</Button>
          </div>)}
          <Button variant="ghost" disabled={keys.length >= 100} onClick={() => setKeys([...keys, Math.max(rows.length, ...keys) + 1])}>+ Add topic</Button>
        </>}
        <label className="block"><input name="published" type="checkbox" defaultChecked={row?.published} /> Published</label>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <Button type="submit">{busy ? "Saving…" : "Save " + (isQuestion ? "question" : "assessment")}</Button>
      </fieldset>
    </form>
  </div>;
}
