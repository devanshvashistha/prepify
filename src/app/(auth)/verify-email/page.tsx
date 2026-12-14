"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VerifyEmail() {
  const [state, setState] = useState<"pending" | "done" | "invalid" | "offline">("pending");
  const started = useRef(false);
  const token = useRef("");

  const confirm = useCallback(async () => {
    if (!token.current) return setState("invalid");
    setState("pending");
    const response = await fetch("/api/auth/confirm-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.current }),
    }).catch(() => null);
    if (!response || response.status >= 500) return setState("offline");
    token.current = "";
    setState(response.ok ? "done" : "invalid");
  }, []);

  useEffect(() => {
    function verifyWhenVisible() {
      if (document.visibilityState !== "visible" || started.current) return;
      started.current = true;
      token.current = window.location.hash.slice(1);
      window.history.replaceState(window.history.state, "", "/verify-email");
      void confirm();
    }
    verifyWhenVisible();
    document.addEventListener("visibilitychange", verifyWhenVisible);
    return () => document.removeEventListener("visibilitychange", verifyWhenVisible);
  }, [confirm]);

  return (
    <section className="w-full max-w-sm space-y-5">
      <MailCheck className="size-10 text-primary" aria-hidden />
      <h1>{state === "done" ? "Email verified" : "Verify your email"}</h1>
      <p role="status" className="text-muted-foreground">
        {state === "done" && "You can now sign in to Prepify."}
        {state === "invalid" && "This link is missing, expired or already used. If you’ve verified your email, sign in."}
        {state === "offline" && "We couldn’t reach the verification service. Please try again."}
        {state === "pending" && "Verifying your email…"}
      </p>
      {state === "offline" && (
        <Button className="h-12 w-full" onClick={confirm}>
          Try again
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
