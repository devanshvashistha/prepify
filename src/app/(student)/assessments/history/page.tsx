import Link from "next/link";
import { AttemptHistory, duration } from "@/components/assessments/history";
import { Breakdown } from "@/components/assessments/analysis";
import { history, learnerId } from "@/server/services/attempts";
import { db } from "@/server/db";
import { snapshot, answers } from "@/validation/assessment";

export default async function Insights() {
  const userId = await learnerId();
  const attempts = (await history()).filter(row => row.finishedAt);
  const records = await db.attempt.findMany({
    where: { userId, active: null }, select: { questions: true, answers: true },
  });
  const elapsed = attempts.reduce((sum, row) => sum + (+row.finishedAt! - +row.startedAt), 0);
  const count = attempts.reduce((sum, row) => sum + row.total, 0);
  return <div className="mx-auto max-w-4xl space-y-6">
    <Link className="font-semibold text-primary" href="/assessments">← Assessments</Link>
    <h1>History and insights</h1>
    {!!count && <>
      <p>{attempts.length} finished · {duration(elapsed)} elapsed · {duration(elapsed / count)} per question on average, including breaks</p>
      <Breakdown records={records.map(r => ({ questions: snapshot.parse(r.questions), answers: answers.parse(r.answers) }))} />
    </>}
    <AttemptHistory />
  </div>;
}
