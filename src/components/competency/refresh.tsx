"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function RefreshScores() {
  const [pending, start] = useTransition();
  const router = useRouter();
  return <Button disabled={pending} onClick={() => start(async () => {
    const res = await fetch("/api/student/competency", { method: "POST" }).catch(() => null);
    if (res?.status === 401) return window.location.replace("/login");
    if (!res?.ok) return void toast.error("Couldn’t recalculate. Try again.");
    const data = await res.json();
    toast.success(data.created ? "Evaluation saved" : "Already up to date");
    router.refresh();
  })}><RefreshCw /> {pending ? "Calculating…" : "Recalculate"}</Button>;
}
