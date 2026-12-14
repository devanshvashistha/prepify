"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";

export function SignOut() {
  const [pending, setPending] = useState(false);
  async function logout() {
    setPending(true);
    const response = await fetch("/api/auth/sign-out", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
    }).catch(() => null);
    if (response?.ok) window.location.replace("/login");
    else {
      toast.error("Couldn’t sign out. Please retry.");
      setPending(false);
    }
  }
  return (
    <Button className="ml-auto" variant="ghost" onClick={logout} disabled={pending} aria-label="Sign out">
      <LogOut aria-hidden /><span className="hidden sm:inline">Sign out</span>
    </Button>
  );
}
