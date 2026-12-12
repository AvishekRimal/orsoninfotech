import BlogIndexClient from "@/components/pages/BlogIndexClient";
import { fetchAllBlogs } from "@/lib/server/queries";

export const dynamic = "force-dynamic";

export default async function BlogIndexPage() {
  const { posts, categories, total } = await fetchAllBlogs(12, 0);
  return <BlogIndexClient posts={posts} categories={categories} total={total} />;
}
