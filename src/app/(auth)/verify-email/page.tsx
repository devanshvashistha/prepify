"use client";

import Link from "next/link";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VerifyEmail() {
  const [state, setState] = useState<"ready" | "pending" | "done" | "invalid" | "offline">("ready");

  async function confirm() {
    setState("pending");
    const response = await fetch("/api/auth/confirm-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: window.location.hash.slice(1) }),
    }).catch(() => null);
    if (!response || response.status >= 500) return setState("offline");
    window.history.replaceState(null, "", "/verify-email");
    setState(response.ok ? "done" : "invalid");
  }

  return (
    <section className="w-full max-w-sm space-y-5">
      <MailCheck className="size-10 text-primary" aria-hidden />
      <h1>{state === "done" ? "Email verified" : "Verify your email"}</h1>
      <p role="status" className="text-muted-foreground">
        {state === "done" && "You can now sign in to Prepify."}
        {state === "invalid" && "This link is missing, expired or already used. If you’ve verified your email, sign in."}
        {state === "offline" && "We couldn’t reach the verification service. Please try again."}
        {(state === "ready" || state === "pending") && "Only confirm if you created this Prepify account."}
      </p>
      {state !== "done" && state !== "invalid" && (
        <Button className="h-12 w-full" disabled={state === "pending"} onClick={confirm}>
          {state === "pending" ? "Verifying…" : "Confirm email address"}
        </Button>
      )}
      {state === "invalid" && (
        <Link className="block font-semibold text-primary hover:underline" href="/resend-verification">
          Request a new link
        </Link>
      )}
      <Link className="block font-semibold text-primary hover:underline" href="/login">Sign in</Link>
    </section>
  );
}
