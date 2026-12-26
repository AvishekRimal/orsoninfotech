/** Pages with a fixed address whose SEO is edited in Admin. */
export const STATIC_PAGES = [
  { slug: "home", label: "Home", path: "/" },
  { slug: "about", label: "About", path: "/about" },
  { slug: "projects", label: "Projects", path: "/projects" },
  { slug: "training", label: "Training", path: "/training" },
  { slug: "blog", label: "Blog", path: "/blog" },
  { slug: "contact", label: "Contact", path: "/contact" },
] as const;

export type PageSlug = (typeof STATIC_PAGES)[number]["slug"];

export const isPageSlug = (value: string): value is PageSlug =>
  STATIC_PAGES.some((page) => page.slug === value);
