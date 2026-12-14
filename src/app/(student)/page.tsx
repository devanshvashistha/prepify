import { EmptyState } from "@/components/states";

import { requireRole } from "@/server/services/access";

export default async function Home() {
  await requireRole("STUDENT");
  return (
    <EmptyState title="Welcome to Prepify" icon={
      <svg width="176" height="120" viewBox="0 0 176 120" fill="none">
        <circle cx="88" cy="60" r="58" fill="var(--accent)" />
        <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M43 40h90v54H43z" fill="currentColor" />
          <path d="M88 44Q72 33 49 34v52q23-1 39 8 16-9 39-8V34Q104 33 88 44Z" fill="white" />
          <path d="M88 44v49M59 51l18 4M59 62l13 3M99 56l17-4M99 67l12-3" />
          <path d="M104 36v13l6-5 6 3V34z" fill="#ffbd59" stroke="#ffbd59" />
          <path d="M32 20v12m-6-6h12m108 46v8m-4-4h8" />
        </g>
      </svg>
    }>
      Your student workspace is empty.
    </EmptyState>
  );
}
