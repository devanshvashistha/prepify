"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { adminChange, permissionLabels, permissions, type AdminChange } from "@/validation/admin";
import type { AdminPermission, AccountStatus, Role } from "@/generated/prisma/enums";

function ChangeDialog({ title, label, children, change, primary = false, reset, confirm = label }: {
  title: string; label: string; children: ReactNode; change: (form: FormData) => AdminChange; primary?: boolean;
  reset?: () => void; confirm?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(form: FormData) {
    const input = change(form);
    const result = adminChange.safeParse(input);
    if (!result.success) return setError(input.action === "access"
      ? "Choose at least one permission for an administrator."
      : "Enter a subject name and description.");
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result.data),
      });
      if (response.status === 401) return window.location.replace("/login");
      if (response.status === 403) return setError("You don’t have permission to make this change.");
      if (response.status === 422) return setError("A subject with this name already exists.");
      if (response.status === 409) return setError("No changes saved. Check the values or reload for the latest version.");
      if (!response.ok) return setError("Couldn’t save the change. Refresh and try again.");
      dialog.current?.close();
      toast.success("Change saved");
      router.refresh();
    } catch {
      setError("Connection interrupted. Refresh to check whether the change was saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button variant={primary ? "default" : "ghost"} className={primary ? "" : "border px-3"}
        onClick={() => { setError(""); dialog.current?.showModal(); }}>{label}</Button>
      <dialog ref={dialog} aria-label={title} onCancel={event => { if (pending) event.preventDefault(); }}
        onClose={event => { event.currentTarget.querySelector("form")?.reset(); reset?.(); }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,30rem)] rounded-2xl bg-card p-6 text-left text-foreground shadow-xl backdrop:bg-slate-950/40">
        <form className="space-y-5 text-sm" onSubmit={event => {
          event.preventDefault();
          void submit(new FormData(event.currentTarget));
        }}>
          <h2 className="text-xl font-semibold wrap-anywhere">{title}</h2>
          {children}
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button variant="ghost" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</Button>
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : confirm}</Button>
          </div>
        </form>
      </dialog>
    </>
  );
}

type ManagedUser = {
  id: string; email: string; role: Role; status: AccountStatus; emailVerified: boolean;
  version: string; grants: AdminPermission[];
};

export function AccountActions({ user, full }: { user: ManagedUser; full: boolean }) {
  const { id, version, role, email, grants, status } = user;
  const [admin, setAdmin] = useState(role === "ADMIN");
  const [selected, setSelected] = useState(grants);
  const active = status === "ACTIVE";
  const label = active ? "Disable" : "Enable";
  return (
    <div className="flex flex-wrap gap-2">
      {full && active && user.emailVerified && (
        <ChangeDialog title="Manage access" label="Manage access" confirm="Save changes"
          reset={() => { setAdmin(role === "ADMIN"); setSelected(grants); }} change={() => ({
          action: "access", id, version, role: admin ? "ADMIN" : "STUDENT",
          permissions: admin ? selected : [],
        })}>
          <p className="wrap-anywhere">{email}</p>
          <label className="block font-medium">Role
            <select className="mt-2 block h-10 w-full rounded-md border px-2" value={admin ? "ADMIN" : "STUDENT"}
              onChange={event => setAdmin(event.target.value === "ADMIN")}>
              <option value="STUDENT">Student</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </label>
          {admin && (
            <fieldset className="space-y-3">
              <legend className="mb-2 font-medium">Permissions</legend>
              {permissions.map(permission => (
                <label key={permission} className="flex items-center gap-3">
                  <input type="checkbox" className="size-4 accent-primary"
                    checked={selected.includes(permission)}
                    disabled={permission !== "ACCESS" && selected.includes("ACCESS")}
                    onChange={event => {
                      if (!event.target.checked) setSelected(selected.filter(p => p !== permission));
                      else setSelected(permission === "ACCESS" ? permissions : [...selected, permission]);
                    }} />
                  {permissionLabels[permission]}
                </label>
              ))}
              <p className="text-xs text-muted-foreground">Managing administrators grants full access, including all permissions above.</p>
            </fieldset>
          )}
          <p>Saving changes signs this account out of all sessions.</p>
        </ChangeDialog>
      )}
      <ChangeDialog title={label + " account?"} label={label}
        change={() => ({ action: "status", id, version, status: active ? "DISABLED" : "ACTIVE" })}>
        <p className="wrap-anywhere">{email}</p>
        <p>{active ? "This ends all sessions and blocks sign-in until the account is enabled again."
          : "This restores access for the account’s current role. Email verification is still required."}</p>
      </ChangeDialog>
    </div>
  );
}

type Subject = { id: string; name: string; description: string; version: string; archived: boolean };

export function SubjectActions({ subject }: { subject?: Subject }) {
  const label = subject?.archived ? "Restore" : "Archive";
  return (
    <div className="flex flex-wrap gap-2">
      {!subject?.archived && (
        <ChangeDialog label={subject ? "Edit" : "Add subject"} primary={!subject} confirm={subject ? "Save changes" : "Add subject"}
          title={subject ? "Edit subject" : "Add subject"} change={form => {
            const fields = { name: String(form.get("name")), description: String(form.get("description")) };
            return subject
              ? { action: "edit", ...fields, id: subject.id, version: subject.version }
              : { action: "create", ...fields };
          }}>
          <label className="block font-medium">Subject name
            <input name="name" required maxLength={100} defaultValue={subject?.name}
              className="mt-2 block h-11 w-full rounded-md border px-3 font-normal" />
          </label>
          <label className="block font-medium">Description
            <textarea name="description" required maxLength={500} rows={4} defaultValue={subject?.description}
              className="mt-2 block w-full rounded-md border p-3 font-normal" />
          </label>
        </ChangeDialog>
      )}
      {subject && (
        <ChangeDialog title={label + " subject?"} label={label} change={() => ({
          action: "archive", id: subject.id, version: subject.version, archived: !subject.archived,
        })}>
          <p className="wrap-anywhere">{subject.name}</p>
          <p>{subject.archived ? "Return this subject to the active catalog." : "Keep this subject’s history and remove it from the active catalog."}</p>
        </ChangeDialog>
      )}
    </div>
  );
}
