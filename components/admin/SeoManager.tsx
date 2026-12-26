"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SeoFields } from "@/components/admin/SeoFields";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { STATIC_PAGES, type PageSlug } from "@/lib/pages";
import type { SeoContent } from "@/lib/seo";

/** SEO for the pages with a fixed address, picked by slug. */
export function SeoManager() {
  const [page, setPage] = useState<PageSlug>("home");
  const current = STATIC_PAGES.find((p) => p.slug === page)!;

  return (
    <Card className="border border-border">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold">Page SEO</h2>
        <div className="flex flex-wrap items-center gap-2">
          {STATIC_PAGES.map((p) => (
            <Button key={p.slug} type="button" size="sm" variant={p.slug === page ? "soft" : "outline"} aria-pressed={p.slug === page} onClick={() => setPage(p.slug)}>
              {p.label}
            </Button>
          ))}
          <a href={current.path} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-secondary">
            View {current.path}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        {/* A fresh form for each page, so nothing carries over */}
        <PageSeoForm key={page} page={current} />
      </CardContent>
    </Card>
  );
}

function PageSeoForm({ page }: { page: (typeof STATIC_PAGES)[number] }) {
  const { toast } = useToast();
  const [seo, setSeo] = useState<SeoContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ seo: SeoContent }>(`/api/settings/seo/${page.slug}`)
      .then((res) => setSeo(res.seo))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load"));
  }, [page.slug]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await apiFetch<{ seo: SeoContent }>(`/api/settings/seo/${page.slug}`, {
        method: "PUT",
        body: JSON.stringify({ seo }),
      });
      setSeo(res.seo);
      toast({ title: `${page.label} page SEO saved` });
    } catch (err) {
      toast({
        title: "Not saved",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!seo) {
    return <p role="status" className="text-sm text-muted-foreground">{error || "Loading..."}</p>;
  }
  return (
    <div className="space-y-4">
      <SeoFields value={seo} onChange={setSeo} />
      <Button variant="gradient" size="sm" onClick={save} disabled={saving}>
        <Save className="w-3.5 h-3.5" />
        {saving ? "Saving..." : `Save ${page.label}`}
      </Button>
    </div>
  );
}
