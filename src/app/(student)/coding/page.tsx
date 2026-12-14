import { ExternalLink, Link2 } from "lucide-react";
import { Difficulty, CodingOutcome } from "@/generated/prisma/enums";
import { activity, profiles } from "@/server/coding/read";
import { messages, platforms } from "@/validation/coding";
import { CodingControls } from "@/components/coding/controls";
import { LocalTime } from "@/components/assessments/runner";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/admin/pager";
import Link from "next/link";

const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background p-2 font-normal";
const time = (value: Date | null) => value ? <LocalTime iso={value.toISOString()} /> : "Never";

export default async function Coding({ searchParams }: PageProps<"/coding">) {
  const [connections, result] = await Promise.all([profiles(), activity(await searchParams)]);
  const { page, ...filters } = result.filters;
  return <div className="space-y-6">
    <h1>Coding activity</h1>
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <h2 className="flex items-center gap-2 font-semibold"><Link2 className="text-primary" /> Connect your profile</h2>
      <p className="text-sm leading-6 text-muted-foreground">Add only your own handle. Connecting saves it and sends it to the configured feed if available. You can also import your own records. Ownership remains unverified.</p>
      <CodingControls />
    </section>
    <div className="grid gap-4 xl:grid-cols-2">
      {connections.map(p => {
        const last = p.runs[0];
        return <section key={p.id} className="min-w-0 space-y-3 rounded-2xl border bg-card p-5 text-sm wrap-anywhere">
          <a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" target="_blank" rel="noopener noreferrer" href={p.url}>
            {platforms[p.platform]} · {p.handle}<ExternalLink size={15} />
          </a>
          <p>{p.enabled ? "Feed configured" : "File import only"} · {p.lastSyncAt ? "Profile previously found by feed" : "Existence unconfirmed"}</p>
          <p className="rounded-lg bg-muted p-3 font-medium">{last ? (last.source === "FILE" ? "File import" : "Feed sync") + " · " + messages[last.state] : "No sync attempts"}</p>
          <div className="space-y-1 text-muted-foreground">
            <p>Last successful sync · {time(p.lastSyncAt)}</p>
            <p>Last file import · {time(p.lastImportAt)}</p>
          </div>
          <details>
            <summary className="cursor-pointer font-medium">Recent runs and available fields</summary>
            {p.runs.map(run => <div className="mt-3 border-t pt-3 text-xs leading-5" key={run.id}>
              <p>{time(run.startedAt)} · {run.source} · {messages[run.state]}</p>
              {run.received !== null && <p>{run.received} received · {run.added} new records</p>}
              {run.fields && <p>Records with each field · {Object.entries(run.fields).map(([k, v]) => k + " " + v).join(" · ")}</p>}
            </div>)}
          </details>
          <CodingControls profile={{ id: p.id, handle: p.handle, platform: p.platform }} />
        </section>;
      })}
    </div>
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Practice history</h2>
      <p className="text-sm leading-6 text-muted-foreground">One entry per problem per platform. Feed records take priority over file entries. Filters use the UTC activity date. Missing dates are excluded from date ranges.</p>
      <form action="/coding" key={JSON.stringify(filters)} className="grid gap-3 rounded-2xl border bg-card p-5 text-sm font-medium sm:grid-cols-2 lg:grid-cols-3">
        <label>Platform<select name="platform" defaultValue={filters.platform} className={field}>
          <option value="">All platforms</option>
          {Object.entries(platforms).map(([k,v]) => <option value={k} key={k}>{v}</option>)}
        </select></label>
        <label>Topic<input className={field} name="topic" maxLength={80} defaultValue={filters.topic} placeholder="Search topics" /></label>
        <label>Difficulty<select name="difficulty" defaultValue={filters.difficulty} className={field}>
          <option value="">Any difficulty</option>{Object.values(Difficulty).map(v => <option key={v}>{v}</option>)}
        </select></label>
        <label>Status<select name="outcome" defaultValue={filters.outcome} className={field}>
          <option value="">All statuses</option>{Object.values(CodingOutcome).map(v => <option key={v}>{v}</option>)}
        </select></label>
        <label>From<input className={field} name="from" type="date" defaultValue={filters.from} /></label>
        <label>Through<input className={field} name="to" type="date" defaultValue={filters.to} /></label>
        <div className="flex items-center gap-4"><Button type="submit">Apply filters</Button>
          <Link className="text-primary" href="/coding">Clear</Link>
        </div>
      </form>
      <p className="text-sm text-muted-foreground">{result.count ? result.count + " distinct platform problems" :
        "No matching activity. Import records or check the filters and connection status."}</p>
      {result.items.map(item => <article key={item.key} className="space-y-2 rounded-xl border bg-card p-5 text-sm wrap-anywhere">
        <p className="font-medium text-primary">{platforms[item.platform]} · {item.source === "FILE" ? "Unverified file" : "Authorized feed"} · {item.outcome ?? "Status unavailable"}</p>
        <h3 className="text-base font-semibold">{item.title ?? item.problemId}</h3>
        <p>{item.difficulty ?? "Difficulty unavailable"} · {item.topics.join(", ") || "Topics unavailable"}</p>
        <p>{item.occurredAt ? <>Latest activity · {time(item.occurredAt)}</> : "Activity date unavailable"}</p>
        <details className="text-muted-foreground">
          <summary className="cursor-pointer">Source records · {item.rows.length}</summary>
          {item.rows.map(r => <p key={r.id} className="mt-2">{r.profile.handle} · {r.source} · {r.problemId} · {r.outcome ?? "Status unavailable"} · {r.occurredAt ? time(r.occurredAt) : "Date unavailable"} · Retrieved {time(r.retrievedAt)}</p>)}
        </details>
      </article>)}
      <Pager page={page} more={result.more} params={filters} />
    </section>
  </div>;
}
