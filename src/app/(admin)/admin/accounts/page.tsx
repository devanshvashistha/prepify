import { accounts } from "@/server/repositories/admin";
import { AccountActions } from "@/components/admin/actions";
import { Pager } from "@/components/admin/pager";
import { Button } from "@/components/ui/button";
import { permissionLabels } from "@/validation/admin";

export default async function Accounts({ searchParams }: PageProps<"/admin/accounts">) {
  const { rows, viewer, full, q, role, status, page, more, deletion } = await accounts(await searchParams);
  return (
    <>
      <h1>{full ? "Accounts and access" : "Student accounts"}</h1>
      <form className="flex flex-wrap gap-3 text-sm" action="/admin/accounts">
        <input type="search" name="q" aria-label="Search by name or email" placeholder="Search by name or email"
          maxLength={100} defaultValue={q} className="h-10 min-w-0 flex-auto rounded-md border bg-card px-3" />
        {full && <select name="role" aria-label="Role" defaultValue={role ?? ""} className="h-10 rounded-md border bg-card px-3">
          <option value="">All roles</option><option value="STUDENT">Students</option><option value="ADMIN">Admins</option>
        </select>}
        <select name="status" aria-label="Account status" defaultValue={status ?? ""} className="h-10 rounded-md border bg-card px-3">
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="DISABLED">Disabled</option>
        </select>
        <label className="flex items-center gap-2"><input type="checkbox" name="deletion" value="yes" defaultChecked={!!deletion} />Deletion requested</label>
        <Button type="submit">Filter</Button>
      </form>
      <ul className="divide-y rounded-xl border bg-card">
        {rows.map(user => (
          <li key={user.id} className="flex flex-wrap items-center justify-between gap-4 p-5 text-sm">
            <div className="min-w-0 flex-1 basis-64 space-y-1 wrap-anywhere">
              <p className="font-semibold">{user.name}{viewer.id === user.id && " (you)"}</p>
              <p className="text-muted-foreground">{user.email}</p>
              {user.studentProfile?.deletionRequestedAt && <p className="font-medium text-destructive">
                Deletion requested · {user.studentProfile.deletionRequestedAt.toISOString().slice(0, 10)} UTC
              </p>}
              <p className="text-xs">{user.role === "ADMIN" ? "Administrator" : "Student"} · {user.emailVerified ? "Verified" : "Awaiting verification"} · <span className={user.status === "ACTIVE" ? "text-primary" : "text-destructive"}>{user.status === "ACTIVE" ? "Active" : "Disabled"}</span></p>
              {user.role === "ADMIN" && <p className="text-xs text-muted-foreground">
                {user.grants.map(g => permissionLabels[g.permission]).join(" · ")}
              </p>}
            </div>
            {user.id !== viewer.id && <AccountActions key={user.updatedAt.toISOString()} full={full} user={{
              id: user.id, email: user.email, role: user.role, status: user.status,
              emailVerified: user.emailVerified, version: user.updatedAt.toISOString(),
              grants: user.grants.map(g => g.permission),
            }} />}
          </li>
        ))}
      </ul>
      {!rows.length && <p>No matching accounts. Try another name or filter.</p>}
      <Pager page={page} more={more} params={{ q, role, status, deletion }} />
    </>
  );
}
