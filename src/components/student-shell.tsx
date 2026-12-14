"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Activity, Bell, ChartNoAxesColumn, BookOpen, ClipboardList, FileText, MessagesSquare, Library, GraduationCap, LayoutDashboard, Menu, PanelLeft, Route, Target, UserRound, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SignOut } from "@/components/sign-out";
import { ThemeToggle } from "@/components/theme";

function Navigation({ close }: { close?: () => void }) {
  const path = usePathname();
  return (
    <>
      <div className="flex h-17 items-center gap-2.5 px-5 text-xl font-bold tracking-tight">
        <span className="rounded-lg bg-primary p-1.5 text-primary-foreground">
          <GraduationCap aria-hidden />
        </span>
        Prepify
        {close && (
          <Button variant="ghost" size="icon" className="ml-auto" onClick={close}
            aria-label="Close navigation"><X /></Button>
        )}
      </div>
      <nav aria-label="Student" className="space-y-1 p-3">
        {([
          ["/", "Dashboard", LayoutDashboard],
          ["/roadmap", "Roadmap", Route],
          ["/notifications", "Notifications", Bell],
          ["/coding", "Coding activity", Activity],
          ["/competency", "Competency", ChartNoAxesColumn],
          ["/gaps", "Skill gaps", Target],
          ["/learn", "Learn", BookOpen],
          ["/assessments", "Assessments", ClipboardList],
          ["/interviews", "Interviews", MessagesSquare],
          ["/resumes", "My resumes", FileText],
          ["/library", "Library", Library],
          ["/profile", "My profile", UserRound],
          ["/goal", "Placement goal", Target],
        ] as const).map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined} onClick={close}
            className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground">
            <Icon size={18} aria-hidden /> {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function StudentShell({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="flex min-h-dvh">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:bg-card focus:p-3">
        Skip to content
      </a>
      {expanded && <aside className="hidden w-60 shrink-0 border-r bg-card md:block"><Navigation /></aside>}
      <dialog ref={drawer} aria-label="Student navigation"
        className="m-0 h-dvh max-h-none w-72 bg-card text-foreground backdrop:bg-slate-950/35">
        <Navigation close={() => drawer.current?.close()} />
      </dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-17 items-center gap-3 border-b bg-card px-4 sm:px-6">
          <Button variant="ghost" size="icon" aria-label="Open navigation"
            className="md:hidden" onClick={() => drawer.current?.showModal()}><Menu /></Button>
          <Button variant="ghost" size="icon" aria-expanded={expanded} aria-label="Toggle sidebar"
            className="hidden md:inline-flex" onClick={() => setExpanded(!expanded)}><PanelLeft /></Button>
          <span className="h-5 border-l" />
          <span className="truncate text-sm font-medium">Student workspace</span>
          <ThemeToggle />
          <SignOut />
        </header>
        <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
