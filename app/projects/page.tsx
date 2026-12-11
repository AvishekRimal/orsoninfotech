import ProjectsClient from "@/components/pages/ProjectsClient";
import { fetchAllProjects } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { projects } = await fetchAllProjects();
  return <ProjectsClient projects={projects} />;
}
