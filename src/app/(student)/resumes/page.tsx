import { FileText, LockKeyhole } from "lucide-react";
import { versions } from "@/server/services/resumes";
import { ResumeForm } from "@/components/resume-form";
import { LocalTime } from "@/components/assessments/runner";

export default async function Resumes() {
  const rows = await versions();
  const active = rows.filter(r => !r.deletedAt);
  return <div className="mx-auto max-w-4xl space-y-6">
    <h1>My resumes</h1>
    <section className="rounded-2xl border bg-card p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <LockKeyhole className="mt-1 shrink-0 text-primary" />
        <div><h2 className="font-semibold">Upload a private version</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Only you can access your files here. Upload a PDF up to 10 MB. Each upload keeps earlier versions intact.</p>
        </div>
      </div>
      <ResumeForm />
    </section>
    <h2 className="text-lg font-semibold">Available versions · {active.length}</h2>
    {!active.length && <p className="rounded-xl border border-dashed p-6 text-sm">No files yet. Add a version above to keep track of the resume you use for each role.</p>}
    {active.map(r => <article className="space-y-4 rounded-2xl border bg-card p-5" key={r.id}>
      <div className="flex items-start gap-3">
        <FileText className="size-11 shrink-0 rounded-xl bg-accent p-2.5 text-primary" />
        <div className="min-w-0 space-y-1 wrap-anywhere">
          <p className="text-xs font-semibold text-primary">Version {r.number} · PDF · {Math.ceil(r.size! / 1024)} KB</p>
          <h3 className="font-semibold">{r.label}</h3>
          {r.targetRole && <p className="text-sm">{r.targetRole}</p>}
          <p className="text-xs text-muted-foreground">Uploaded <LocalTime iso={r.uploadedAt.toISOString()} /></p>
        </div>
      </div>
      <ResumeForm key={r.revision} row={{ id: r.id, revision: r.revision, label: r.label!, targetRole: r.targetRole ?? "" }} />
    </article>)}
    {!!rows.length && <details className="rounded-xl border bg-card p-5 text-sm">
      <summary className="cursor-pointer font-semibold">Version history</summary>
      <ul className="mt-4 divide-y">{rows.map(r => <li key={r.id} className="py-3">
        V{r.number} · Uploaded <LocalTime iso={r.uploadedAt.toISOString()} />
        {r.deletedAt && <> · Deleted <LocalTime iso={r.deletedAt.toISOString()} /></>}
      </li>)}</ul>
    </details>}
  </div>;
}
