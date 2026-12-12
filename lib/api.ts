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
      apiFetch<{ projects: ProjectItem[]; totalActive?: number }>(
        "/api/projects?featured=true&limit=4"
      ).catch(() => ({ projects: [], totalActive: 0 })),
      apiFetch<{ courses: CourseItem[]; totalActive?: number }>(
        "/api/courses?featured=true&limit=4"
      ).catch(() => ({ courses: [], totalActive: 0 })),
      apiFetch<{ posts: BlogPostItem[]; totalActive?: number }>(
        "/api/blogs?limit=4"
      ).catch(() => ({
        posts: [],
        totalActive: 0,
      })),
      apiFetch<{ hero_image_url?: string | null }>("/api/settings/hero").catch(
        () => ({ hero_image_url: null })
      ),
    ]);

  return {
    stats: statsRes.stats,
    services: servicesRes.services,
    featuredProjects: projectsRes.projects,
    totalProjects: projectsRes.totalActive ?? projectsRes.projects.length,
    featuredCourses: coursesRes.courses,
    totalCourses: coursesRes.totalActive ?? coursesRes.courses.length,
    latestPosts: blogsRes.posts,
    totalPosts: blogsRes.totalActive ?? blogsRes.posts.length,
    heroImageUrl: heroRes.hero_image_url || null,
  };
}

export async function fetchAllProjects(limit = 12, offset = 0) {
  return apiFetch<{
    projects: ProjectItem[];
    categories: string[];
    total: number;
    hasMore: boolean;
  }>(`/api/projects?limit=${limit}&offset=${offset}`).catch(() => ({
    projects: [],
    categories: ["All"],
    total: 0,
    hasMore: false,
  }));
}

export async function fetchAllCourses(limit = 12, offset = 0) {
  return apiFetch<{
    courses: CourseItem[];
    categories: string[];
    total: number;
    hasMore: boolean;
  }>(`/api/courses?limit=${limit}&offset=${offset}`).catch(() => ({
    courses: [],
    categories: ["All"],
    total: 0,
    hasMore: false,
  }));
}

export async function fetchAllBlogs(limit = 12, offset = 0) {
  return apiFetch<{
    posts: BlogPostItem[];
    categories: string[];
    total: number;
    hasMore: boolean;
  }>(`/api/blogs?limit=${limit}&offset=${offset}`).catch(() => ({
    posts: [],
    categories: ["All"],
    total: 0,
    hasMore: false,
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
