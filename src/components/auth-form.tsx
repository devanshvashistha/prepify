"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleCheck, Eye, EyeOff } from "lucide-react";
import { z } from "zod";
import { login, registration, recovery, password } from "@/validation/auth";
import { Button } from "./ui/button";

const forms = {
  resend: { title: "Request a verification link", action: "Send verification link", path: "send-verification-email", schema: recovery },
  login: { title: "Welcome back", action: "Sign in", path: "sign-in/email", schema: login },
  register: { title: "Create your account", action: "Create account", path: "sign-up/email", schema: registration },
  "forgot-password": { title: "Forgot your password?", action: "Request reset link", path: "request-password-reset", schema: recovery },
  "reset-password": { title: "Set a new password", action: "Reset password", path: "reset-password", schema: z.strictObject({ password }) },
};

type Mode = keyof typeof forms;
type Fields = { name?: string; email?: string; password?: string };
const input = "mt-2 h-12 w-full rounded-lg border bg-card px-3.5 text-base font-normal shadow-xs";
const link = "font-semibold text-primary hover:underline";

export function AuthForm({ mode }: { mode: Mode }) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { title, action, path, schema } = forms[mode];
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Fields>({
    resolver: zodResolver(schema as z.ZodType<Fields, Fields>),
  });

  async function submit(data: Fields) {
    setError("");
    const body = mode === "reset-password"
      ? { token: window.location.hash.slice(1), newPassword: data.password }
      : data;
    const response = await fetch("/api/auth/" + path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).catch(() => null);
    if (response?.status === 503 && ["register", "resend", "forgot-password"].includes(mode)) {
      return setError("Email delivery is unavailable. Ask your Prepify administrator to check the mail configuration.");
    }
    if (!response || response.status >= 500) return setError("This service is unavailable. Please try again later.");
    if (response.status === 429) return setError("Too many attempts. Please wait a minute and retry.");
    if (!response.ok) {
      if (mode === "login" && response.status === 403) return setError("Verify your email before signing in.");
      if (mode === "login") return setError("Unable to sign in. Check your email and password.");
      if (mode === "reset-password") return setError("This link is invalid or expired. Request a new link.");
      return setError("Unable to complete your request. Check your details and retry.");
    }
    if (mode === "login") return window.location.replace("/");
    if (mode === "register" || mode === "resend") {
      return setMessage("If your account needs verification, open the latest link in your inbox within 30 minutes. It verifies your email automatically.");
    }
    if (mode === "forgot-password") return setMessage("If an account exists, check your inbox for a link. It expires in 15 minutes.");
    window.history.replaceState(null, "", "/reset-password");
    setMessage("Password updated. Sign in with your new password.");
  }

  return (
    <section className="w-full max-w-sm">
      {message ? (
        <div role="status" className="space-y-5">
          <CircleCheck className="size-10 text-primary" />
          <p>{message}</p>
        </div>
      ) : (
        <>
          <h1>{title}</h1>
          <p className="mt-2 mb-8 text-sm text-muted-foreground">
            {mode === "login" && "Sign in to your Prepify workspace."}
            {mode === "register" && "Use an email you can verify to create a student account."}
            {mode === "resend" && "Enter your account email. A new link replaces your previous one."}
            {mode === "forgot-password" && "Enter the email you used to sign up."}
            {mode === "reset-password" && "Choose a new password for your account."}
          </p>
          <form method="post" noValidate onSubmit={handleSubmit(submit)} className="space-y-5 text-sm font-medium">
            {mode === "register" && (
              <label className="block">Full name
                <input {...register("name")} autoComplete="name" className={input} />
              </label>
            )}
            {mode !== "reset-password" && (
              <label className="block">Email address
                <input {...register("email")} type="email" autoComplete="email" className={input} />
              </label>
            )}
            {mode !== "forgot-password" && mode !== "resend" && (
              <div>
                <div className="flex justify-between">
                  <label htmlFor="password">{mode === "reset-password" ? "New password" : "Password"}</label>
                  {mode === "login" && <Link className={link} href="/forgot-password">Forgot password?</Link>}
                </div>
                <div className="relative">
                  <input id="password" {...register("password")} type={visible ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"} className={input + " pr-12"} />
                  <Button variant="ghost" size="icon" className="absolute right-1 bottom-1 text-muted-foreground"
                    onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"}>
                    {visible ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
                {mode !== "login" && <p className="mt-2 text-xs text-muted-foreground">Use 12–128 characters.</p>}
              </div>
            )}
            <div role="alert" className="text-destructive empty:hidden">
              {errors.name?.message || errors.email?.message || errors.password?.message || error}
            </div>
            <Button type="submit" className="h-12 w-full" disabled={isSubmitting}>
              {isSubmitting ? "Please wait…" : action} <ArrowRight aria-hidden />
            </Button>
          </form>
        </>
      )}
      <div className="mt-7 text-center text-sm text-muted-foreground">
        {(mode === "login" || (mode === "register" && message)) && (
          <p className="mb-3"><Link className={link} href="/resend-verification">Resend verification email</Link></p>
        )}
        {mode === "login" ? <>New to Prepify? <Link href="/register" className={link}>Create account</Link></>
          : <Link href="/login" className={link}>Back to sign in</Link>}
      </div>
    </section>
  );
}
