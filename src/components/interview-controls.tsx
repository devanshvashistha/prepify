"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { preparation } from "@/validation/interviews";
import { Button } from "@/components/ui/button";

export function InterviewControls({ id, revision, saved, status }: {
  id: string; revision: number; saved: boolean; status: keyof typeof preparation;
}) {
  const router = useRouter();
  const [busy, start] = useTransition();
  function mark(change: { saved: boolean } | { status: string }) {
    start(async () => {
      const response = await fetch("/api/student/interviews", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: id, revision, ...change }),
      }).catch(() => null);
      if (response?.status === 401) return window.location.replace("/login");
      if (!response?.ok) toast.error("Couldn’t update progress. Check the latest question.");
      router.refresh();
    });
  }
  return <div className="flex flex-wrap items-center justify-between gap-2">
    <select aria-label="Preparation status" className="rounded-lg border bg-card p-2 text-sm" value={status}
      disabled={busy} onChange={event => mark({ status: event.target.value })}>
      {Object.entries(preparation).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
    </select>
    <Button variant="ghost" disabled={busy} aria-pressed={saved} onClick={() => mark({ saved: !saved })}>
      <Bookmark className={saved ? "fill-primary text-primary" : ""} /> {saved ? "Saved" : "Bookmark"}
    </Button>
  </div>;
}
