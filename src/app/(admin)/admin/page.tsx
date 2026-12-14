import { requireRole } from "@/server/services/access";

export default async function AdminHome() {
  const user = await requireRole("ADMIN");
  return (
    <section>
      <h1>Administrator workspace</h1>
      <p className="mt-3 text-muted-foreground">Signed in as {user.name}.</p>
    </section>
  );
}
