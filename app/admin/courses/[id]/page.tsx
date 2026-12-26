import CourseContentEditor from "@/components/admin/CourseContentEditor";

export default async function CourseContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <CourseContentEditor courseId={Number((await params).id)} />;
}
