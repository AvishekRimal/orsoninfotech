import { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import FeaturedTraining from "@/components/sections/FeaturedTraining";
import LatestBlogPosts from "@/components/sections/LatestBlogPosts";
import CTA from "@/components/sections/CTA";
import SeoArticle from "@/components/shared/SeoArticle";
import { fetchHomeData } from "@/lib/server/queries";
import { getPageSeo, pageMetadata } from "@/lib/server/page-seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("home", {
    title: "Orson InfoTech - Innovative Software Solutions",
    description:
      "Orson InfoTech delivers cutting-edge software development solutions. Web apps, mobile apps, cloud solutions, and IT training to transform your business.",
  });
}

export default async function HomePage() {
  const {
    stats,
    services,
    featuredProjects,
    totalProjects,
    featuredCourses,
    totalCourses,
    latestPosts,
    totalPosts,
    heroImageUrl,
    heroDarkImageUrl,
  } = await fetchHomeData();
  const seo = await getPageSeo("home");

  return (
    <div className="min-h-screen bg-background">
      <Hero
        stats={stats}
        heroImage={heroImageUrl}
        heroDarkImage={heroDarkImageUrl}
      />
      <Services services={services} />
      <FeaturedProjects projects={featuredProjects} totalCount={totalProjects} />
      <FeaturedTraining courses={featuredCourses} totalCount={totalCourses} />
      <LatestBlogPosts posts={latestPosts} totalCount={totalPosts} />
      <SeoArticle seo={seo} className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14" />
      <CTA />
    </div>
  );
}
