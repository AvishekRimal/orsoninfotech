import type { Metadata } from "next";
import TrainingClient from "@/components/pages/TrainingClient";
import { fetchAllCourses } from "@/lib/server/queries";
import SeoArticle from "@/components/shared/SeoArticle";
import { getPageSeo, pageMetadata } from "@/lib/server/page-seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("training", { title: "Training | Orson InfoTech" });
}

export default async function TrainingPage() {
  const { courses, total } = await fetchAllCourses(12, 0);
  const seo = await getPageSeo("training");
  return (
    <>
      <TrainingClient courses={courses} total={total} />
      <SeoArticle seo={seo} className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14" />
    </>
  );
}
