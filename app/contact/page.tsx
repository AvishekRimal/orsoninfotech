import type { Metadata } from "next";
import ContactClient from "@/components/pages/ContactClient";
import SeoArticle from "@/components/shared/SeoArticle";
import { getPageSeo, pageMetadata } from "@/lib/server/page-seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contact", { title: "Contact | Orson InfoTech" });
}

export default async function ContactPage() {
  const seo = await getPageSeo("contact");
  return (
    <>
      <ContactClient />
      <SeoArticle seo={seo} className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14" />
    </>
  );
}
