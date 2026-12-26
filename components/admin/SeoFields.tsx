"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import type { SeoContent } from "@/lib/seo";

/** The SEO form, shared by the home page and each course. */
export function SeoFields({
  value,
  onChange,
}: {
  value: SeoContent;
  onChange: (value: SeoContent) => void;
}) {
  const set = (patch: Partial<SeoContent>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="block text-xs font-semibold mb-1">
          Page title for search results ({value.title.length}/60 recommended)
        </span>
        <Input value={value.title} maxLength={150} onChange={(e) => set({ title: e.target.value })} />
      </label>
      <label className="block">
        <span className="block text-xs font-semibold mb-1">
          Meta description ({value.description.length}/160 recommended)
        </span>
        <Textarea rows={3} value={value.description} maxLength={320} onChange={(e) => set({ description: e.target.value })} />
      </label>
      <label className="block">
        <span className="block text-xs font-semibold mb-1">Keywords (comma separated)</span>
        <Input value={value.keywords} maxLength={500} onChange={(e) => set({ keywords: e.target.value })} />
      </label>
      <label className="block">
        <span className="block text-xs font-semibold mb-1">Heading of the published text</span>
        <Input value={value.heading} maxLength={150} onChange={(e) => set({ heading: e.target.value })} />
      </label>
      <RichTextEditor label="Published text (shown on the page)" value={value.content} onChange={(content) => set({ content })} />
    </div>
  );
}
