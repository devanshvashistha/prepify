import Link from "next/link";
import { notFound } from "next/navigation";
import { editCatalog } from "@/server/repositories/admin";
import { CurriculumEditor } from "@/components/admin/curriculum";

export default async function CurriculumPage({ params }: PageProps<"/admin/content/[subjectId]">) {
  const course = await editCatalog((await params).subjectId);
  if (!course) notFound();
  return (
    <>
      <Link href="/admin/content" className="text-sm font-medium text-primary">← Subject catalog</Link>
      <h1>{course.name}</h1>
      {course.archived ? <p>Restore the subject before editing its curriculum.</p> :
        <CurriculumEditor course={course} />}
    </>
  );
}
