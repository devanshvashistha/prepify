"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Sheet } from "@/validation/assessment";

export function LocalTime({ iso }: { iso: string }) {
  return <time dateTime={iso} suppressHydrationWarning>{new Date(iso).toLocaleString()}</time>;
}

async function command(body: object) {
  const response = await fetch("/api/student/attempts", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (response.status === 401) window.location.replace("/login");
  if (!response.ok) throw Error("Refresh to check the latest attempt and availability.");
  return response.json();
}

export function Start({ paperId, revision, minutes, allowUntimed }: {
  paperId: string; revision: number; minutes: number | null; allowUntimed: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();
  async function begin(timed: boolean) {
    setBusy(true);
    try {
      const { id } = await command({ action: "start", paperId, timed, revision });
      router.push("/assessments/" + id);
    } catch {
      setBusy(false);
      setError(true);
    }
  }
  return <div className="flex flex-wrap gap-2">
    {minutes && <Button disabled={busy} onClick={() => begin(true)}>Start · {minutes} min</Button>}
    {allowUntimed && <Button variant="ghost" className="border" disabled={busy} onClick={() => begin(false)}>Start untimed</Button>}
    {error && <p role="alert">Couldn’t start. Refresh to check availability.</p>}
  </div>;
}

type Props = {
  id: string; initialVersion: number; initialAnswers: (number | null)[];
  questions: Pick<Sheet[number], "prompt" | "choices" | "topic" | "subject" | "difficulty">[];
  remaining: number | null;
};

export function Runner({ id, questions, initialAnswers, initialVersion, remaining }: Props) {
  const router = useRouter();
  const [left, setLeft] = useState(remaining);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers);
  const [version, setVersion] = useState(initialVersion);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const question = questions[index];
  const count = answers.filter(a => a !== null).length;

  useEffect(() => {
    if (remaining === null) return;
    const end = Date.now() + remaining;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds * 1000);
      if (!seconds) {
        clearInterval(timer);
        router.refresh();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [remaining, router]);

  async function send(next?: (number | null)[]) {
    setBusy(true);
    try {
      const result = await command(next ? { action: "save", id, version, answers: next } : { action: "submit", id, version });
      if (!next) return router.refresh();
      setAnswers(next);
      setVersion(result.version);
      setBusy(false);
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  const blocked = busy || error || left === 0;
  const seconds = Math.ceil((left ?? 0) / 1000);
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3 rounded-xl bg-accent p-4 text-sm font-semibold text-accent-foreground">
        <span aria-live="polite">{busy ? "Saving…" : count + " of " + questions.length + " saved"}</span>
        <span role="timer" className="tabular-nums">{left === null ? "Untimed" :
          Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") + " remaining"}</span>
      </div>
      {(error || left === 0) && <p role="alert">{error ? "Save could not be confirmed." : "Time is up."}{" "}
        <button className="underline" onClick={() => window.location.reload()}>Reload saved attempt</button></p>}
      <div className="rounded-2xl border bg-card p-5 sm:p-7">
        <p className="text-xs font-semibold text-primary">{question.subject} · {question.topic} · {question.difficulty}</p>
        <fieldset key={index} disabled={blocked} className="mt-4 min-w-0 space-y-3">
          <legend className="mb-4 text-lg font-semibold whitespace-pre-wrap">{index + 1}. {question.prompt}</legend>
          {question.choices.map((choice, i) => (
            <label key={i} className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 has-checked:border-primary has-checked:bg-accent">
              <input type="radio" name="choice" checked={answers[index] === i} className="accent-primary"
                onChange={() => send(answers.map((v, n) => n === index ? i : v))} />{choice}
            </label>
          ))}
        </fieldset>
        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <Button variant="ghost" disabled={blocked || !index} onClick={() => setIndex(index - 1)}>Previous</Button>
          <Button variant="ghost" disabled={blocked || answers[index] === null}
            onClick={() => send(answers.map((v, n) => n === index ? null : v))}>Clear</Button>
          {index + 1 < questions.length && <Button disabled={blocked} onClick={() => setIndex(index + 1)}>Next →</Button>}
        </div>
      </div>
      <nav aria-label="Questions" className="flex flex-wrap gap-2">
        {answers.map((a, i) => <Button size="icon" key={i} disabled={blocked}
          aria-label={"Question " + (i + 1) + (a === null ? ", unanswered" : ", answered")}
          variant={i === index ? "default" : "ghost"} className={i === index ? "" : a === null ? "border" : "bg-accent"}
          onClick={() => setIndex(i)}>{i + 1}</Button>)}
      </nav>
      {confirm ? <div className="space-y-3 rounded-xl border p-4">
        <p>{questions.length - count} unanswered. Submission is final.</p>
        <Button disabled={blocked} onClick={() => send()}>Confirm submission</Button>
        <Button variant="ghost" onClick={() => setConfirm(false)}>Keep working</Button>
      </div> : <Button disabled={blocked} onClick={() => setConfirm(true)}>Submit answers</Button>}
    </section>
  );
}
