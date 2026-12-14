import Link from "next/link";
import { Bank } from "@/components/admin/bank";
import { questionBank } from "@/server/repositories/admin";

export default async function AssessmentBank() {
  const data = await questionBank();
  return <>
    <Link className="font-semibold text-primary" href="/admin/content">← Subject catalog</Link>
    <h1>Questions and assessments</h1>
    <p className="text-sm text-muted-foreground">Manage categories through subjects, units and topics in the catalog. Changes apply to new attempts. Existing attempts retain the original questions and scoring.</p>
    <Bank {...data} />
  </>;
}
