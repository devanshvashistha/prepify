"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { maxPdfBytes } from "@/validation/resumes";
import { Button } from "@/components/ui/button";

const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background px-3 py-2 font-normal";
const errors: Record<number, string> = {
  400: "Check the label and target role.", 403: "Student access required.",
  404: "This version is unavailable. Refresh the page.", 409: "Your versions changed. Refresh before retrying.",
  413: "Choose a PDF no larger than 10 MB.", 415: "Choose a valid PDF file.",
  429: "Upload limit reached. Try again in one minute.",
};

type Row = { id: string; label: string; targetRole: string; revision: number };
export function ResumeForm({ row }: { row?: Row }) {
  const [mode, setMode] = useState<"view" | "edit" | "delete">(row ? "view" : "edit");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const path = "/api/student/resumes" + (row ? "/" + row.id : "");

  async function save(form: HTMLFormElement) {
    const data = new FormData(form);
    const file = data.get("file");
    if (file instanceof File && file.size > maxPdfBytes) return setError(errors[413]);
    setBusy(true);
    setError("");
    const response = await fetch(path, {
      method: "POST", headers: row ? { "Content-Type": "application/json" } : {},
      body: row ? JSON.stringify({ ...Object.fromEntries(data), action: mode, revision: row.revision }) : data,
    }).catch(() => null);
    setBusy(false);
    if (response?.status === 401) return window.location.replace("/login");
    if (!response?.ok) return setError(errors[response?.status ?? 0] ?? "Couldn’t confirm the change. Refresh to check your versions.");
    form.reset();
    if (row) setMode("view");
    toast.success(!row ? "Version uploaded" : mode === "delete" ? "Version deleted" : "Details updated");
    router.refresh();
  }

  if (row && mode === "view") return <div className="flex flex-wrap items-center gap-2">
    <a className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground" href={path} download>
      <Download size={16} /> Download
    </a>
    <Button variant="ghost" onClick={() => setMode("edit")}>Edit details</Button>
    <Button variant="ghost" className="text-destructive" onClick={() => setMode("delete")}>Delete</Button>
  </div>;

  return <form method="post" action={path} encType="multipart/form-data"
    onSubmit={event => { event.preventDefault(); void save(event.currentTarget); }}>
    <fieldset disabled={busy} className="min-w-0 space-y-4 text-sm font-medium">
      {mode === "delete" ? <p role="alert">Permanently delete this file and its details? Only the version number and dates will remain.</p> : <>
        {!row && <label className="block">Resume PDF<input name="file" required type="file" accept=".pdf,application/pdf"
          className="mt-1 block w-full rounded-lg border border-dashed p-3 file:mr-3 file:rounded-md file:bg-accent file:px-3 file:py-2 file:text-primary" /></label>}
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Version label<input className={field} name="label" required maxLength={100} defaultValue={row?.label} placeholder="Summer internship" /></label>
          <label>Target role (optional)<input className={field} name="targetRole" maxLength={100} defaultValue={row?.targetRole} placeholder="Backend developer" /></label>
        </div>
      </>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className={mode === "delete" ? "bg-destructive" : ""}>
          {!row && <Upload />}{busy ? "Working…" : !row ? "Upload version" : mode === "delete" ? "Delete permanently" : "Save changes"}
        </Button>
        {row && <Button variant="ghost" onClick={() => { setError(""); setMode("view"); }}>Cancel</Button>}
      </div>
    </fieldset>
  </form>;
}
