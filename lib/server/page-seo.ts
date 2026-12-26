import type { Metadata } from "next";
import type { PageSlug } from "@/lib/pages";
import { normalizeSeo } from "@/lib/seo";
import { queryPageSeo } from "./queries";

// A page still renders if its settings can't be read.
export const getPageSeo = (slug: PageSlug) =>
  queryPageSeo(slug).catch(() => normalizeSeo(null));

/** What is set in Admin, over the page's own defaults. */
export async function pageMetadata(
  slug: PageSlug,
  fallback: Metadata = {}
): Promise<Metadata> {
  const seo = await getPageSeo(slug);
  return {
    ...fallback,
    ...(seo.title && { title: seo.title }),
    ...(seo.description && { description: seo.description }),
    ...(seo.keywords && { keywords: seo.keywords }),
  };
}
