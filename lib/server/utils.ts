import { normalizeCourseDetails } from "@/lib/course-details";
import { NextResponse } from "next/server";
import type { DbRow } from "./db/pool";
import type {
  BlogPostItem,
  CourseItem,
  HeroStat,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
} from "../types";

export { toSlug } from "../slug";

/** Normalize an array or comma-separated string into trimmed non-empty strings. */
export function parseStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseJsonArray<T = string>(
  value: unknown,
  fallback: T[] = []
): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function parseJsonObject<T>(value: unknown, fallback: T): T {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as T;
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function parsePositiveIntId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function jsonError(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}

export function formatStat(row: DbRow): HeroStat {
  return {
    ...(row as unknown as HeroStat),
    is_active: Boolean(row.is_active),
  };
}

export function formatService(row: DbRow): ServiceItem {
  return {
    ...(row as unknown as ServiceItem),
    is_active: Boolean(row.is_active),
    image_url: row.image_id ? `/api/media/${row.image_id}` : null,
  };
}

export function formatProject(row: DbRow): ProjectItem {
  return {
    ...(row as unknown as ProjectItem),
    technologies: parseJsonArray<string>(row.technologies),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    image: row.image_id ? `/api/media/${row.image_id}` : "/banner.png",
  };
}

export function formatCourse(row: DbRow): CourseItem {
  // Databases created earlier still hold the old external link columns.
  const course = { ...row };
  delete course.link;
  delete course.enroll_link;
  return {
    ...(course as unknown as CourseItem),
    highlights: parseJsonArray<string>(row.highlights),
    details: normalizeCourseDetails(row.details),
    is_featured: Boolean(row.is_featured),
    recommended: Boolean(row.recommended),
    is_active: Boolean(row.is_active),
    categoryIcon: String(row.category_icon ?? "💻"),
    image: row.image_id ? `/api/media/${row.image_id}` : "/banner.png",
  };
}

export function formatBlog(row: DbRow): BlogPostItem {
  const defaultContent: BlogPostItem["content"] = {
    intro: "",
    sections: [],
    conclusion: "",
  };
  const content = parseJsonObject<BlogPostItem["content"]>(
    row.content,
    defaultContent
  );

  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    category: String(row.category),
    date: String(row.published_date),
    published_date: String(row.published_date),
    readTime: String(row.read_time),
    read_time: String(row.read_time),
    author: {
      name: String(row.author_name),
      role: String(row.author_role),
      avatar: row.author_avatar_id
        ? `/api/media/${row.author_avatar_id}`
        : "/logo.png",
    },
    author_name: String(row.author_name),
    author_role: String(row.author_role),
    author_avatar_id: row.author_avatar_id ? Number(row.author_avatar_id) : null,
    image_id: row.image_id ? Number(row.image_id) : null,
    image: row.image_id ? `/api/media/${row.image_id}` : "/banner.png",
    featured: Boolean(row.is_featured),
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    tags: parseJsonArray<string>(row.tags),
    content,
  };
}

export function formatTeamMember(row: DbRow): TeamMemberItem {
  return {
    ...(row as unknown as TeamMemberItem),
    is_active: Boolean(row.is_active),
    image: row.image_id ? `/api/media/${row.image_id}` : "/logo.png",
  };
}
