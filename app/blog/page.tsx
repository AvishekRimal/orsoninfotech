import BlogIndexClient from "@/components/pages/BlogIndexClient";
import { fetchAllBlogs } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function BlogIndexPage() {
  const { posts, categories } = await fetchAllBlogs();
  return <BlogIndexClient posts={posts} categories={categories} />;
}
