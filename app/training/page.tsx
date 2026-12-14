import TrainingClient from "@/components/pages/TrainingClient";
import { fetchAllCourses } from "@/lib/server/queries";

export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const { courses, total } = await fetchAllCourses(12, 0);
  return <TrainingClient courses={courses} total={total} />;
}
