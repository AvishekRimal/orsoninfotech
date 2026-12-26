import type { Metadata } from "next";
import BlogIndexClient from "@/components/pages/BlogIndexClient";
import { fetchAllBlogs } from "@/lib/server/queries";
import SeoArticle from "@/components/shared/SeoArticle";
import { getPageSeo, pageMetadata } from "@/lib/server/page-seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("blog", { title: "Blog | Orson InfoTech" });
}

export default async function BlogIndexPage() {
  const { posts, total } = await fetchAllBlogs(12, 0);
  const seo = await getPageSeo("blog");
  return (
    <>
      <BlogIndexClient posts={posts} total={total} />
      <SeoArticle seo={seo} className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14" />
    </>
  );
}
