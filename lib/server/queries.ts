import { DbRow, getPool } from "./db/pool";
import {
  formatBlog,
  formatCourse,
  formatProject,
  formatService,
  formatStat,
  formatTeamMember,
} from "./utils";
import type {
  BlogPostItem,
  CourseItem,
  HeroStat,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
} from "../types";

export async function queryStats(includeAll = false): Promise<HeroStat[]> {
  const db = getPool();
  const sql = includeAll
    ? "SELECT * FROM hero_stats ORDER BY display_order ASC, id ASC"
    : "SELECT * FROM hero_stats WHERE is_active = 1 ORDER BY display_order ASC, id ASC";
  const rows = await db.query<DbRow[]>(sql);
  return rows.map(formatStat);
}

export async function queryServices(includeAll = false): Promise<ServiceItem[]> {
  const db = getPool();
  const sql = includeAll
    ? "SELECT * FROM services ORDER BY display_order ASC, id ASC"
    : "SELECT * FROM services WHERE is_active = 1 ORDER BY display_order ASC, id ASC";
  const rows = await db.query<DbRow[]>(sql);
  return rows.map(formatService);
}

export interface ProjectsQueryOptions {
  includeAll?: boolean;
  featuredOnly?: boolean;
  category?: string;
  limit?: number | null;
  offset?: number;
}

export async function queryProjects(opts: ProjectsQueryOptions = {}) {
  const {
    includeAll = false,
    featuredOnly = false,
    category = "",
    limit = null,
    offset = 0,
  } = opts;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!includeAll) conditions.push("is_active = 1");
  if (featuredOnly) conditions.push("is_featured = 1");
  if (category && category !== "All") {
    conditions.push("category = ?");
    params.push(category);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  let sql = `SELECT * FROM projects ${where} ORDER BY display_order ASC, id DESC`;
  const queryParams = [...params];
  if (limit && Number.isInteger(limit) && limit > 0) {
    sql += " LIMIT ? OFFSET ?";
    queryParams.push(limit, offset);
  }

  const db = getPool();
  const [rows, countRows, activeCountRows, catRows] = await Promise.all([
    db.query<DbRow[]>(sql, queryParams),
    db.query<DbRow[]>(`SELECT COUNT(*) AS total FROM projects ${where}`, params),
    db.query<DbRow[]>(
      "SELECT COUNT(*) AS total FROM projects WHERE is_active = 1"
    ),
    db.query<DbRow[]>(
      "SELECT DISTINCT category FROM projects WHERE is_active = 1 ORDER BY category ASC"
    ),
  ]);

  const total = Number(countRows[0]?.total ?? 0);
  const totalActive = Number(activeCountRows[0]?.total ?? 0);

  return {
    projects: rows.map(formatProject),
    categories: ["All", ...catRows.map((c) => String(c.category))],
    total,
    totalActive,
    hasMore: offset + rows.length < total,
  };
}

export interface CoursesQueryOptions {
  includeAll?: boolean;
  featuredOnly?: boolean;
  recommendedOnly?: boolean;
  category?: string;
  level?: string;
  search?: string;
  limit?: number | null;
  offset?: number;
}

export async function queryCourses(opts: CoursesQueryOptions = {}) {
  const {
    includeAll = false,
    featuredOnly = false,
    recommendedOnly = false,
    category = "",
    level = "",
    search = "",
    limit = null,
    offset = 0,
  } = opts;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!includeAll) conditions.push("is_active = 1");
  if (featuredOnly) conditions.push("is_featured = 1");
  if (recommendedOnly) conditions.push("recommended = 1");
  if (category && category !== "All") {
    conditions.push("category = ?");
    params.push(category);
  }
  if (level && level !== "All") {
    conditions.push("level = ?");
    params.push(level);
  }
  if (search) {
    conditions.push(
      "(title LIKE ? OR description LIKE ? OR category LIKE ? OR CAST(highlights AS CHAR) LIKE ?)"
    );
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  let sql = `SELECT * FROM courses ${where} ORDER BY display_order ASC, id ASC`;
  const queryParams = [...params];
  if (limit && Number.isInteger(limit) && limit > 0) {
    sql += " LIMIT ? OFFSET ?";
    queryParams.push(limit, offset);
  }

  const db = getPool();
  const [rows, countRows, activeCountRows, catRows] = await Promise.all([
    db.query<DbRow[]>(sql, queryParams),
    db.query<DbRow[]>(`SELECT COUNT(*) AS total FROM courses ${where}`, params),
    db.query<DbRow[]>(
      "SELECT COUNT(*) AS total FROM courses WHERE is_active = 1"
    ),
    db.query<DbRow[]>(
      "SELECT DISTINCT category FROM courses WHERE is_active = 1 ORDER BY category ASC"
    ),
  ]);

  const total = Number(countRows[0]?.total ?? 0);
  const totalActive = Number(activeCountRows[0]?.total ?? 0);

  return {
    courses: rows.map(formatCourse),
    categories: ["All", ...catRows.map((c) => String(c.category))],
    total,
    totalActive,
    hasMore: offset + rows.length < total,
  };
}

export interface BlogsQueryOptions {
  includeAll?: boolean;
  featuredOnly?: boolean;
  category?: string;
  search?: string;
  limit?: number | null;
  offset?: number;
}

export async function queryBlogs(opts: BlogsQueryOptions = {}) {
  const {
    includeAll = false,
    featuredOnly = false,
    category = "",
    search = "",
    limit = null,
    offset = 0,
  } = opts;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!includeAll) conditions.push("is_published = 1");
  if (featuredOnly) conditions.push("is_featured = 1");
  if (category && category !== "All") {
    conditions.push("category = ?");
    params.push(category);
  }
  if (search) {
    conditions.push(
      "(title LIKE ? OR excerpt LIKE ? OR category LIKE ? OR CAST(tags AS CHAR) LIKE ?)"
    );
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  let sql = `SELECT * FROM blog_posts ${where} ORDER BY is_featured DESC, id DESC`;
  const queryParams = [...params];
  if (limit && Number.isInteger(limit) && limit > 0) {
    sql += " LIMIT ? OFFSET ?";
    queryParams.push(limit, offset);
  }

  const db = getPool();
  const [rows, countRows, activeCountRows, catRows] = await Promise.all([
    db.query<DbRow[]>(sql, queryParams),
    db.query<DbRow[]>(
      `SELECT COUNT(*) AS total FROM blog_posts ${where}`,
      params
    ),
    db.query<DbRow[]>(
      "SELECT COUNT(*) AS total FROM blog_posts WHERE is_published = 1"
    ),
    db.query<DbRow[]>(
      "SELECT DISTINCT category FROM blog_posts WHERE is_published = 1 ORDER BY category ASC"
    ),
  ]);

  const total = Number(countRows[0]?.total ?? 0);
  const totalActive = Number(activeCountRows[0]?.total ?? 0);

  return {
    posts: rows.map(formatBlog),
    categories: ["All", ...catRows.map((c) => String(c.category))],
    total,
    totalActive,
    hasMore: offset + rows.length < total,
  };
}

export async function queryBlogBySlug(
  slug: string
): Promise<{ post: BlogPostItem; relatedPosts: BlogPostItem[] } | null> {
  const db = getPool();
  const rows = await db.query<DbRow[]>(
    "SELECT * FROM blog_posts WHERE slug = ? LIMIT 1",
    [slug]
  );
  if (!rows[0]) return null;

  const post = formatBlog(rows[0]);
  const relatedRows = await db.query<DbRow[]>(
    "SELECT * FROM blog_posts WHERE is_published = 1 AND slug != ? ORDER BY (category = ?) DESC, id DESC LIMIT 3",
    [slug, post.category]
  );

  return {
    post,
    relatedPosts: relatedRows.map(formatBlog),
  };
}

export async function queryTeamMembers(
  includeAll = false
): Promise<TeamMemberItem[]> {
  const db = getPool();
  const sql = includeAll
    ? "SELECT * FROM team_members ORDER BY display_order ASC, id ASC"
    : "SELECT * FROM team_members WHERE is_active = 1 ORDER BY display_order ASC, id ASC";
  const rows = await db.query<DbRow[]>(sql);
  return rows.map(formatTeamMember);
}

export async function queryHeroSetting(): Promise<{
  hero_image_id: number | null;
  hero_image_url: string | null;
}> {
  const db = getPool();
  const rows = await db.query<DbRow[]>(
    "SELECT image_id, setting_value FROM site_settings WHERE setting_key = ? LIMIT 1",
    ["hero_image"]
  );
  const imageId = rows[0]?.image_id ? Number(rows[0].image_id) : null;
  return {
    hero_image_id: imageId,
    hero_image_url: imageId ? `/api/media/${imageId}` : null,
  };
}

// SSR helpers with graceful fallback when DB is unreachable
export async function fetchHomeData() {
  const [stats, services, projectsRes, coursesRes, blogsRes, heroRes] =
    await Promise.all([
      queryStats().catch((): HeroStat[] => []),
      queryServices().catch((): ServiceItem[] => []),
      queryProjects({ featuredOnly: true, limit: 4 }).catch(() => ({
        projects: [] as ProjectItem[],
        totalActive: 0,
      })),
      queryCourses({ featuredOnly: true, limit: 4 }).catch(() => ({
        courses: [] as CourseItem[],
        totalActive: 0,
      })),
      queryBlogs({ limit: 4 }).catch(() => ({
        posts: [] as BlogPostItem[],
        totalActive: 0,
      })),
      queryHeroSetting().catch(() => ({ hero_image_url: null })),
    ]);

  return {
    stats,
    services,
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
  return queryProjects({ limit, offset }).catch(() => ({
    projects: [] as ProjectItem[],
    categories: ["All"],
    total: 0,
    totalActive: 0,
    hasMore: false,
  }));
}

export async function fetchAllCourses(limit = 12, offset = 0) {
  return queryCourses({ limit, offset }).catch(() => ({
    courses: [] as CourseItem[],
    categories: ["All"],
    total: 0,
    totalActive: 0,
    hasMore: false,
  }));
}

export async function fetchAllBlogs(limit = 12, offset = 0) {
  return queryBlogs({ limit, offset }).catch(() => ({
    posts: [] as BlogPostItem[],
    categories: ["All"],
    total: 0,
    totalActive: 0,
    hasMore: false,
  }));
}

export async function fetchBlogBySlug(slug: string) {
  return queryBlogBySlug(slug).catch(() => null);
}

export async function fetchTeamMembers() {
  const team = await queryTeamMembers().catch((): TeamMemberItem[] => []);
  return { team };
}
