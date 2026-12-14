"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Unplug, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { maxImport, messages, platforms } from "@/validation/coding";
import type { CodingPlatform, SyncState } from "@/generated/prisma/enums";

const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background p-2.5 font-normal";
type Profile = { id: string; platform: CodingPlatform; handle: string };

export function CodingControls({ profile }: { profile?: Profile }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  async function send(action: string, extra: object = {}) {
    setBusy(true);
    setError("");
    try {
      const body = JSON.stringify({ action, id: profile?.id, ...extra });
      if (new Blob([body]).size > maxImport) throw Error("Split this file into smaller batches.");
      const response = await fetch("/api/student/coding", {
        method: "POST", headers: { "Content-Type": "application/json" }, body,
      });
      if (response.status === 401) return window.location.replace("/login");
      const result: { state?: SyncState } = await response.json().catch(() => ({}));
      if (result.state && result.state !== "SUCCESS") {
        if (action === "connect") toast.info("Profile added · " + messages[result.state]);
        else setError(messages[result.state]);
      } else if (response.ok) {
        toast.success(action === "disconnect" ? "Profile disconnected" : action === "import" ? "File imported" : "Feed synchronized");
      } else {
        const errors: Record<number, string> = {
          400: "Check the profile handle or URL.", 409: "Already connected or a run is in progress.",
          413: "File too large.", 429: "Too many requests. Try again in a minute.",
        };
        setError(errors[response.status] ?? "Couldn’t complete the request. Refresh and try again.");
      }
      router.refresh();
    } catch {
      setError("Couldn’t confirm this request. Check the file size or connection and retry.");
    } finally {
      setBusy(false);
    }
  }

  async function importFile(form: HTMLFormElement) {
    const file = new FormData(form).get("file");
    if (!(file instanceof File) || file.size > maxImport - 256) return setError("Choose a JSON file smaller than 512 KB.");
    try {
      const data: unknown = JSON.parse(await file.text());
      await send("import", { data });
    } catch {
      setError("Choose a valid JSON file.");
    }
  }

  if (!profile) return <form className="space-y-3 text-sm" method="post" onSubmit={event => {
    event.preventDefault();
    void send("connect", Object.fromEntries(new FormData(event.currentTarget)));
  }}>
    <fieldset disabled={busy} className="grid min-w-0 items-end gap-3 font-medium sm:grid-cols-[1fr_2fr_auto]">
      <label>Platform<select name="platform" className={field}>
        {Object.entries(platforms).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select></label>
      <label>Handle or HTTPS profile URL<input className={field} required maxLength={300} name="profile" placeholder="Your platform username" /></label>
      <Button type="submit">{busy ? "Connecting…" : "Connect"}</Button>
    </fieldset>
    {error && <p role="alert" className="text-destructive">{error}</p>}
  </form>;

  return <div className="space-y-3 text-sm">
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled={busy} variant="ghost" className="border" onClick={() => send("sync")}><RefreshCw /> Sync now</Button>
      <Button disabled={busy} variant="ghost" onClick={() => setConfirm(!confirm)}><Unplug /> Disconnect</Button>
    </div>
    {confirm && <div className="space-y-2 rounded-lg border p-3">
      <p>Disconnect this profile? Activity will be hidden and retained for reconnection.</p>
      <Button disabled={busy} onClick={() => send("disconnect")}>Confirm disconnect</Button>
      <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
    </div>}
    <details className="rounded-xl bg-muted p-4">
      <summary className="cursor-pointer font-semibold text-primary">Import my activity file</summary>
      <p className="mt-3 leading-6">Use your own permitted records in Prepify JSON format. Files are unverified. Include only known fields. Use a stable problem slug or CodeChef code. Never include credentials or submitted code.</p>
      <pre className="my-3 overflow-x-auto rounded-lg bg-card p-3 text-xs">{JSON.stringify({
        platform: profile.platform, handle: profile.handle, records: [{ problemId: "REPLACE-ME" }],
      }, null, 2)}</pre>
      <p className="text-xs leading-5">Up to 500 records. Optional fields include eventId, title, topics (list of names), difficulty (EASY, MEDIUM, HARD), outcome (ATTEMPTED, SOLVED) and occurredAt (ISO timestamp with timezone).</p>
      <form className="mt-4 flex flex-wrap items-center gap-3" method="post" encType="multipart/form-data"
        onSubmit={event => { event.preventDefault(); void importFile(event.currentTarget); }}>
        <input className="min-w-0 max-w-full file:mr-2 file:rounded-md file:bg-card file:p-2" aria-label="Activity JSON" required type="file" name="file" accept=".json,application/json" />
        <Button type="submit" disabled={busy}><Upload /> Import</Button>
      </form>
    </details>
    {busy && <p role="status">Working…</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
  </div>;
}
