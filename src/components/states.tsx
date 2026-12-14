import type { ReactNode } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-2 text-muted-foreground">
      <LoaderCircle className="motion-safe:animate-spin" aria-hidden />{label}
    </div>
  );
}

export function EmptyState({ icon, title, children }: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="max-w-sm text-center">
      <div aria-hidden className="mb-6 flex justify-center text-primary">{icon}</div>
      <h1>{title}</h1>
      <div className="mt-3 text-sm leading-6 text-muted-foreground">{children}</div>
    </section>
  );
}

export function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center gap-4 text-center">
      <CircleAlert className="text-destructive" aria-hidden />
      <p>We couldn’t load this page.</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
