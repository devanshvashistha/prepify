import { ExternalLink } from "lucide-react";
import { Controls } from "./controls";
import type { Item } from "@/server/services/learning";
import type { ReactNode } from "react";

export function Resource({ item, blocked, children }: { item: Item; blocked: boolean; children?: ReactNode }) {
  return (
    <article id={item.id} className="space-y-4 rounded-2xl border bg-card p-5 wrap-anywhere sm:p-6">
      <p className="text-xs font-semibold text-primary">
        {item.kind === "LESSON" ? "Subtopic" : item.kind === "READING" ? "Reading" : "External problem · " + (item.difficulty ?? "Difficulty unknown")}
        {item.revised && " · Updated since completion"}
      </p>
      <h2 className="text-lg font-semibold">{item.title}</h2>
      {item.reading && <p className="whitespace-pre-wrap text-sm leading-6">{item.reading}</p>}
      {item.url && (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          Open on {new URL(item.url).hostname} <ExternalLink size={16} />
        </a>
      )}
      {children}
      <Controls item={item} blocked={blocked} />
    </article>
  );
}
