import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, resolveIncludeAll } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryBlogs } from "@/lib/server/queries";
import {
  formatBlog,
  jsonError,
  parseStringList,
  toSlug,
} from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const access = resolveIncludeAll(req);
    if (access.errorResponse) return access.errorResponse;
    const { includeAll } = access;
    const featuredOnly = sp.get("featured") === "true";
    const category = (sp.get("category") || "").trim();
    const search = (sp.get("search") || "").trim();
    const rawLimit = sp.get("limit");
    const rawOffset = sp.get("offset");
    const limit = rawLimit ? Number(rawLimit) : null;
    const offset = rawOffset ? Math.max(0, Number(rawOffset) || 0) : 0;

    const data = await queryBlogs({
      includeAll,
      featuredOnly,
      category,
      search,
      limit,
      offset,
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error fetching blog posts:", err);
    return jsonError("Failed to fetch blog posts", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const {
      title,
      slug,
      excerpt,
      category = "",
      published_date = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      read_time = "5 min read",
      author_name = "Orson Engineering Team",
      author_role = "Software Architect",
      author_avatar_id = null,
      image_id = null,
      is_featured = false,
      is_published = true,
      tags = [],
      content = { intro: "", sections: [], conclusion: "" },
    } = await req.json();

    if (!title || !excerpt) {
      return jsonError("Title and excerpt are required", 400);
    }

    const finalSlug = await uniqueSlug(
      "blog_posts",
      toSlug(slug || title) || `post-${Date.now()}`
    );
    const tagsArr = parseStringList(tags);
    const normalizedContent =
      typeof content === "string" ? JSON.parse(content) : content;

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `INSERT INTO blog_posts
       (slug, title, excerpt, category, published_date, read_time, author_name, author_role, author_avatar_id, image_id, is_featured, tags, content, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalSlug,
        String(title).trim(),
        String(excerpt).trim(),
        String(category || "").trim(),
        String(published_date).trim(),
        String(read_time).trim(),
        String(author_name).trim(),
        String(author_role).trim(),
        author_avatar_id ? Number(author_avatar_id) : null,
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        JSON.stringify(tagsArr),
        JSON.stringify(normalizedContent),
        is_published ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM blog_posts WHERE id = ?",
      [result.insertId]
    );
    return NextResponse.json({ post: formatBlog(rows[0]) }, { status: 201 });
  } catch (err) {
    console.error("Error creating blog post:", err);
    return jsonError("Failed to create blog post", 500);
  }
}
