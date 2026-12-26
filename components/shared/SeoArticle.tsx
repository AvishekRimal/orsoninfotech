import type { SeoContent } from "@/lib/seo";

/** The published SEO text. The HTML was cleaned when it was saved and read. */
export default function SeoArticle({
  seo,
  className = "",
}: {
  seo: SeoContent;
  className?: string;
}) {
  if (!seo.content) return null;
  return (
    <section className={className}>
      {seo.heading && (
        <h2 className="mb-3 text-lg sm:text-2xl font-extrabold tracking-tight text-foreground">
          {seo.heading}
        </h2>
      )}
      <div
        className="rich-text text-sm sm:text-[15px] leading-relaxed text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: seo.content }}
      />
    </section>
  );
}
