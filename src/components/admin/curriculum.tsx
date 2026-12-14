"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { editCatalog } from "@/server/repositories/admin";
import { curriculum, type Curriculum } from "@/validation/learning";

type Course = NonNullable<Awaited<ReturnType<typeof editCatalog>>>;
type Unit = Course["units"][number];
type Topic = Unit["topics"][number];
type Item = Topic["items"][number];
type Editor = { kind: Curriculum["kind"]; parentId: string; position: number; row?: Unit | Topic | Item };

const labels = { UNIT: "unit", TOPIC: "topic", LESSON: "subtopic", READING: "reading", PROBLEM: "problem" };
const field = "mt-1 block w-full rounded-md border bg-card px-3 py-2 font-normal";
const state = (row: Unit | Topic | Item) =>
  "archived" in row && row.archived ? "Archived" : row.published ? "Published" : "Draft";

export function CurriculumEditor({ course }: { course: Course }) {
  const [editor, setEditor] = useState<Editor | null>(null);
  function control(kind: Editor["kind"], parentId: string, position: number, row?: Editor["row"]) {
    return (
      <Button variant="ghost" className="h-9 border px-3 text-primary" onClick={() => setEditor({ kind, parentId, position, row })}>
        {row ? "Edit" : "+"} {labels[kind]}
      </Button>
    );
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Publish the unit, topic and item to make a lesson or link visible.</p>
        {control("UNIT", course.id, course.units.length + 1)}
      </div>
      {course.units.map(unit => (
        <section key={unit.id} className="space-y-3 rounded-xl border bg-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold wrap-anywhere">{unit.position}. {unit.title} · {state(unit)}</h2>
            {control("UNIT", course.id, unit.position, unit)}
            {control("TOPIC", unit.id, unit.topics.length + 1)}
          </div>
          {unit.topics.map(topic => (
            <details key={topic.id} className="rounded-lg border p-3 text-sm">
              <summary className="cursor-pointer font-medium wrap-anywhere">
                {topic.position}. {topic.title} · {state(topic)} · {topic.prerequisites.length} prerequisites
              </summary>
              <div className="my-3 flex flex-wrap gap-2">
                {control("TOPIC", unit.id, topic.position, topic)}
                {(["LESSON", "READING", "PROBLEM"] as const).map(kind => (
                  <span key={kind}>{control(kind, topic.id, topic.items.length + 1)}</span>
                ))}
              </div>
              {topic.items.map(item => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
                  <div className="min-w-0 wrap-anywhere">{item.title}
                    <p className="text-xs text-muted-foreground">{state(item)} · Revision {item.revision}</p>
                  </div>
                  {control(item.kind, topic.id, item.position, item)}
                </div>
              ))}
            </details>
          ))}
        </section>
      ))}
      {editor && <EditorDialog editor={editor} course={course} close={() => setEditor(null)} />}
    </>
  );
}

function EditorDialog({ editor, course, close }: { editor: Editor; course: Course; close: () => void }) {
  const { kind, parentId, position, row } = editor;
  const item = row && "kind" in row ? row : undefined;
  const required = row && "prerequisites" in row ? row.prerequisites.map(p => p.requiredId) : [];
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const isItem = kind !== "UNIT" && kind !== "TOPIC";

  async function save(form: FormData) {
    const parsed = curriculum.safeParse({
      action: "curriculum", kind, parentId,
      existing: row && { id: row.id, version: row.updatedAt.toISOString() },
      title: form.get("title"), position: Number(form.get("position")),
      published: form.get("state") === "Published",
      ...(isItem && { archived: form.get("state") === "Archived" }),
      ...(kind === "TOPIC" && { requires: form.getAll("requires") }),
      ...(kind === "LESSON" && { notes: form.get("notes"), question: form.get("question"), answer: form.get("answer") }),
      ...(kind === "READING" && { url: form.get("url") || null, notes: form.get("notes") || null }),
      ...(kind === "PROBLEM" && { url: form.get("url") }),
      ...(kind === "PROBLEM" && { difficulty: form.get("difficulty") || null }),
    });
    if (!parsed.success) return setError("Check required fields, link format and length limits.");
    setSaving(true);
    const response = await fetch("/api/admin", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data),
    }).catch(() => null);
    setSaving(false);
    if (response?.status === 422) return setError("This title is already in use here.");
    if (response?.status === 400) return setError("Check for invalid fields or a prerequisite cycle.");
    if (!response?.ok) return setError("Couldn’t save. Refresh to check your access and the latest content.");
    toast.success("Curriculum saved");
    close();
    router.refresh();
  }

  return (
    <dialog aria-labelledby="editor-title" ref={node => { if (node && !node.open) node.showModal(); }}
      onCancel={event => { if (saving) event.preventDefault(); else close(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,36rem)] rounded-xl bg-card p-6 text-foreground backdrop:bg-slate-950/40">
      <form className="space-y-4 text-sm font-medium" onSubmit={event => {
        event.preventDefault();
        void save(new FormData(event.currentTarget));
      }}>
        <h2 id="editor-title" className="text-xl font-semibold">{row ? "Edit" : "Add"} {labels[kind]}</h2>
        <label className="block">Title<input name="title" required maxLength={120} defaultValue={row?.title} className={field} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label>Order<input type="number" required min="1" max="9999" name="position" defaultValue={position} className={field} /></label>
          <label>Visibility<select name="state" className={field} defaultValue={row ? state(row) : "Draft"}>
            <option>Draft</option><option>Published</option>{isItem && <option>Archived</option>}
          </select></label>
        </div>
        {kind === "TOPIC" && <fieldset className="max-h-56 overflow-auto rounded-md border p-3">
          <legend>Required topics</legend>
          {course.units.map(unit => unit.topics.filter(t => t.id !== row?.id).map(topic => (
            <label key={topic.id} className="flex items-center gap-2 py-1 font-normal">
              <input type="checkbox" name="requires" value={topic.id} defaultChecked={required.includes(topic.id)} />
              {unit.title} / {topic.title}
            </label>
          )))}
        </fieldset>}
        {kind === "LESSON" && <>
          <label className="block">Notes<textarea name="notes" rows={5} required maxLength={4000} defaultValue={item?.notes ?? ""} className={field} /></label>
          <label className="block">Practice question<textarea name="question" required maxLength={500} defaultValue={item?.question ?? ""} className={field} /></label>
          <label className="block">Answer and explanation<textarea name="answer" required maxLength={1000} defaultValue={item?.answer ?? ""} className={field} /></label>
        </>}
        {(kind === "READING" || kind === "PROBLEM") && (
          <label className="block">HTTPS link<input type="url" name="url" required={kind === "PROBLEM"} maxLength={2048} defaultValue={item?.url ?? ""} className={field} /></label>
        )}
        {kind === "READING" && <label className="block">Notes (required without a link)
          <textarea name="notes" maxLength={4000} defaultValue={item?.notes ?? ""} className={field} /></label>}
        {kind === "PROBLEM" && <label className="block">Difficulty<select name="difficulty" defaultValue={item?.difficulty ?? ""} className={field}>
          <option value="">Unknown</option><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
        </select></label>}
        {item && <p className="font-normal text-muted-foreground">Content changes start a new revision. Students keep bookmarks and can review the update.</p>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" disabled={saving} onClick={close}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </dialog>
  );
}
