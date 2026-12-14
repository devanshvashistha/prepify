"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Action = "read" | "withdraw" | "submit" | "review" | "retry" | "run" | "message" | "schedule";
export function CommunityForm({ action, payload, label, children }: {
  action: Action; payload: Record<string, unknown>; label: string; children?: ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");
  async function save(form: HTMLFormElement) {
    const data = new FormData(form);
    const body: Record<string, unknown> = { action, ...payload };
    if (action === "submit") {
      const file = data.get("file");
      Object.assign(body, { title: data.get("title"), topicId: data.get("topicId"),
        url: data.get("url") || null, notes: data.get("notes") || null });
      if (file instanceof File && file.name) {
        if (file.size > 8192 || file.type !== "text/plain" || body.notes) {
          throw Error("Use typed notes or one plain .txt file up to 8 KB.");
        }
        body.file = { name: file.name, type: file.type,
          data: btoa(String.fromCharCode(...new Uint8Array(await file.arrayBuffer()))) };
      }
    }
    if (action === "message") {
      body.message = data.get("message");
      body.requestId = requestId || crypto.randomUUID();
      setRequestId(String(body.requestId));
    }
    if (action === "review") Object.assign(body, { decision: data.get("decision"), reason: data.get("reason") });
    if (action === "schedule") Object.assign(body, { sync: data.has("sync"), evaluate: data.has("evaluate") });
    const endpoint = action === "review" ? "/api/admin" :
      ["read", "withdraw", "submit"].includes(action) ? "/api/student/community" : "/api/admin/operations";
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) {
      if (res.status === 409) throw Error("This record has changed or is no longer available. Refresh and check its status.");
      if (res.status === 422) throw Error("This topic already has an item with that title. Request a revision.");
      if (res.status === 429) throw Error("You can have up to 20 pending submissions.");
      if (res.status === 400 || res.status === 413) throw Error("Check the fields, HTTPS link and note limits.");
      throw Error("Unable to save. Check your access and try again.");
    }
    if (action === "run" || action === "retry") {
      const { outcome } = await res.json();
      toast("Job result · " + outcome);
    } else toast.success(action === "submit" ? "Sent for review" : "Saved");
    setRequestId("");
    if (action !== "schedule") form.reset();
    router.refresh();
  }
  return <form method="post" onSubmit={e => {
    e.preventDefault();
    setError("");
    setBusy(true);
    void save(e.currentTarget).catch(err => setError(err.message)).finally(() => setBusy(false));
  }}>
    <fieldset disabled={busy} className="min-w-0 space-y-3 text-sm [&_input]:block [&_input]:w-full [&_input]:rounded-md [&_input]:border [&_input]:p-2 [&_input[type=checkbox]]:inline [&_input[type=checkbox]]:w-auto [&_select]:block [&_select]:w-full [&_select]:rounded-md [&_select]:border [&_select]:p-2 [&_textarea]:block [&_textarea]:w-full [&_textarea]:rounded-md [&_textarea]:border [&_textarea]:p-2 [&_label]:block">
      {children}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit">{busy ? "Working…" : label}</Button>
    </fieldset>
  </form>;
}
