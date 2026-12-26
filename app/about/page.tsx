import type { Metadata } from "next";
import AboutClient from "@/components/pages/AboutClient";
import { fetchTeamMembers } from "@/lib/server/queries";
import SeoArticle from "@/components/shared/SeoArticle";
import { getPageSeo, pageMetadata } from "@/lib/server/page-seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("about", { title: "About Us | Orson InfoTech" });
}

export default async function AboutPage() {
  const { team } = await fetchTeamMembers();
  const seo = await getPageSeo("about");
  return (
    <>
      <AboutClient team={team} />
      <SeoArticle seo={seo} className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14" />
    </>
  );
}
