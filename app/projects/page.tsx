import ProjectsClient from "@/components/pages/ProjectsClient";
import { fetchAllProjects } from "@/lib/server/queries";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { projects, categories, total } = await fetchAllProjects(12, 0);
  return (
    <ProjectsClient
      projects={projects}
      categories={categories}
      total={total}
    />
  );
}
