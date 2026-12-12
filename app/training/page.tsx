import TrainingClient from "@/components/pages/TrainingClient";
import { fetchAllCourses } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const { courses } = await fetchAllCourses();
  return <TrainingClient courses={courses} />;
}
