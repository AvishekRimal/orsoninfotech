import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeHref(url?: string | null): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function getLinkProps(url?: string | null) {
  const href = normalizeHref(url);
  if (!href) return null;
  const isInternal = href.startsWith("/") || href.startsWith("#");
  return isInternal
    ? { href }
    : { href, target: "_blank" as const, rel: "noopener noreferrer" };
}
