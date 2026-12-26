import { toHtml } from "@/lib/html";

/** Search-engine fields and the text published on the page for them. */
export interface SeoContent {
  title: string;
  description: string;
  keywords: string;
  heading: string;
  content: string;
}

const line = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export function normalizeSeo(value: unknown): SeoContent {
  let source = value;
  if (typeof source === "string") {
    try {
      source = JSON.parse(source);
    } catch {
      source = null;
    }
  }
  const s = (source && typeof source === "object" ? source : {}) as Record<string, unknown>;
  return {
    title: line(s.title, 150),
    description: line(s.description, 320),
    keywords: line(s.keywords, 500),
    heading: line(s.heading, 150),
    content: toHtml(s.content),
  };
}
