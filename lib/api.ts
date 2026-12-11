import type {
  BlogPostItem,
  CourseItem,
  HeroStat,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
} from "./types";

const getBackendBaseUrl = () => {
  if (typeof window !== "undefined") {
    return "";
  }
  return process.env.BACKEND_URL || "http://127.0.0.1:5000";
};

export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const base = getBackendBaseUrl();
  const res = await fetch(`${base}${path}`, {
    ...init,
    cache: init?.cache ?? "no-store",
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(init?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string })?.error || `Request failed (${res.status})`
    );
  }
  return data as T;
}

export async function fetchHomeData() {
  const [statsRes, servicesRes, projectsRes, coursesRes, blogsRes, heroRes] =
    await Promise.all([
      apiFetch<{ stats: HeroStat[] }>("/api/stats").catch(() => ({ stats: [] })),
      apiFetch<{ services: ServiceItem[] }>("/api/services").catch(() => ({
        services: [],
      })),
      apiFetch<{ projects: ProjectItem[] }>(
        "/api/projects?featured=true&limit=3"
      ).catch(() => ({ projects: [] })),
      apiFetch<{ courses: CourseItem[] }>(
        "/api/courses?featured=true&limit=3"
      ).catch(() => ({ courses: [] })),
      apiFetch<{ posts: BlogPostItem[] }>("/api/blogs?limit=3").catch(() => ({
        posts: [],
      })),
      apiFetch<{ hero_image_url?: string }>("/api/settings/hero").catch(
        () => ({ hero_image_url: "/banner.png" })
      ),
    ]);

  return {
    stats: statsRes.stats,
    services: servicesRes.services,
    featuredProjects: projectsRes.projects,
    featuredCourses: coursesRes.courses,
    latestPosts: blogsRes.posts,
    heroImageUrl: heroRes.hero_image_url || "/banner.png",
  };
}

export async function fetchAllProjects() {
  return apiFetch<{ projects: ProjectItem[] }>("/api/projects").catch(() => ({
    projects: [],
  }));
}

export async function fetchAllCourses() {
  return apiFetch<{ courses: CourseItem[]; categories: string[] }>(
    "/api/courses"
  ).catch(() => ({
    courses: [],
    categories: ["All"],
  }));
}

export async function fetchAllBlogs() {
  return apiFetch<{ posts: BlogPostItem[]; categories: string[] }>(
    "/api/blogs"
  ).catch(() => ({
    posts: [],
    categories: ["All"],
  }));
}

export async function fetchBlogBySlug(slug: string) {
  return apiFetch<{ post: BlogPostItem; relatedPosts: BlogPostItem[] }>(
    `/api/blogs/${encodeURIComponent(slug)}`
  ).catch(() => null);
}

export async function fetchTeamMembers() {
  return apiFetch<{ team: TeamMemberItem[] }>("/api/team").catch(() => ({
    team: [],
  }));
}
