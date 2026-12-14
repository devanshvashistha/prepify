"use client";

import { useTransition } from "react";
import { Bookmark, Check, Circle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Item } from "@/server/services/learning";

type ProgressItem = Pick<Item, "id" | "revision" | "done"> & { saved?: boolean };
export function Controls({ item, blocked }: { item: ProgressItem; blocked: boolean }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  function update(field: "bookmark" | "complete", value: boolean) {
    start(async () => {
      const response = await fetch("/api/student/learning", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, revision: item.revision, field, value }),
      }).catch(() => null);
      if (response?.status === 401) return window.location.replace("/login");
      if (!response?.ok) toast.error("Couldn’t save. Check the latest lesson and its prerequisites.");
      router.refresh();
    });
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant={item.done ? "ghost" : "default"} disabled={busy || (blocked && !item.done)}
        aria-pressed={item.done} onClick={() => update("complete", !item.done)}>
        {item.done ? <Check /> : <Circle />} {item.done ? "Completed · Undo" : blocked ? "Prerequisites pending" : "Mark complete"}
      </Button>
      {item.saved !== undefined && <Button disabled={busy} variant="ghost" aria-pressed={item.saved} onClick={() => update("bookmark", !item.saved)}>
        <Bookmark className={item.saved ? "fill-primary text-primary" : ""} /> {item.saved ? "Saved" : "Bookmark"}
      </Button>}
    </div>
  );
}
