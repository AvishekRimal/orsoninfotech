"use client";

import { ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toSlug } from "@/lib/slug";

/** The address of an item's page. Left empty on a new item, the title is used. */
export function SlugField({
  base,
  title,
  value,
  saved,
  onChange,
}: {
  base: string;
  title: string;
  value: string;
  /** The item exists, so its page can be opened. */
  saved: boolean;
  onChange: (slug: string) => void;
}) {
  const address = base + (toSlug(value) || toSlug(title));
  return (
    <div>
      <label className="block">
        <span className="block text-xs font-semibold mb-1">Slug (page address)</span>
        <Input
          value={value}
          placeholder={toSlug(title) || "made-from-the-title"}
          // Spaces become dashes as they are typed.
          onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))}
        />
      </label>
      <p className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
        <span className="truncate">{address}</span>
        {saved && value && (
          <a href={base + value} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-secondary">
            View
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </p>
      {saved && (
        <p className="text-[11px] text-muted-foreground">
          Changing it breaks links to the old address.
        </p>
      )}
    </div>
  );
}
