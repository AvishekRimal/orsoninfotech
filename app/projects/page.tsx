import type { Metadata } from "next";
import ProjectsClient from "@/components/pages/ProjectsClient";
import { fetchAllProjects } from "@/lib/server/queries";
import SeoArticle from "@/components/shared/SeoArticle";
import { getPageSeo, pageMetadata } from "@/lib/server/page-seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("projects", { title: "Projects | Orson InfoTech" });
}

export default async function ProjectsPage() {
  const { projects, categories, total } = await fetchAllProjects(12, 0);
  const seo = await getPageSeo("projects");
  return (
    <>
      <ProjectsClient projects={projects} categories={categories} total={total} />
      <SeoArticle seo={seo} className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14" />
    </>
  );
}
