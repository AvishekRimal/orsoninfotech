import { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import FeaturedTraining from "@/components/sections/FeaturedTraining";
import LatestBlogPosts from "@/components/sections/LatestBlogPosts";
import CTA from "@/components/sections/CTA";
import { fetchHomeData } from "@/lib/server/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orson InfoTech - Innovative Software Solutions",
  description:
    "Orson InfoTech delivers cutting-edge software development solutions. Web apps, mobile apps, cloud solutions, and IT training to transform your business.",
};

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
  } = await fetchHomeData();

  return (
    <div className="min-h-screen bg-background">
      <Hero stats={stats} heroImage={heroImageUrl} />
      <Services services={services} />
      <FeaturedProjects projects={featuredProjects} totalCount={totalProjects} />
      <FeaturedTraining courses={featuredCourses} totalCount={totalCourses} />
      <LatestBlogPosts posts={latestPosts} totalCount={totalPosts} />
      <CTA />
    </div>
  );
}
