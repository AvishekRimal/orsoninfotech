import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryBlogBySlug } from "@/lib/server/queries";
import {
  formatBlog,
  jsonError,
  parsePositiveIntId,
  parseStringList,
  toSlug,
} from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const data = await queryBlogBySlug(slug);
    if (!data) {
      return jsonError("Blog post not found", 404);
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error fetching blog post:", err);
    return jsonError("Failed to fetch blog post", 500);
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { slug: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid blog ID", 400);

  try {
    const {
      title,
      slug,
      excerpt,
      category,
      published_date,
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

    // The URL only changes when a new slug is sent explicitly, not when the title does.
    const wanted = slug ? toSlug(slug) : "";
    const finalSlug = wanted
      ? await uniqueSlug("blog_posts", wanted, id)
      : null;
    const tagsArr = parseStringList(tags);
    const normalizedContent =
      typeof content === "string" ? JSON.parse(content) : content;

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `UPDATE blog_posts
       SET slug = COALESCE(?, slug), title = ?, excerpt = ?, category = COALESCE(?, category), published_date = ?, read_time = ?, author_name = ?, author_role = ?, author_avatar_id = ?, image_id = ?, is_featured = ?, tags = ?, content = ?, is_published = ?
       WHERE id = ?`,
      [
        finalSlug,
        String(title).trim(),
        String(excerpt).trim(),
        category == null ? null : String(category).trim(),
        String(published_date || "Updated").trim(),
        String(read_time).trim(),
        String(author_name).trim(),
        String(author_role).trim(),
        author_avatar_id ? Number(author_avatar_id) : null,
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        JSON.stringify(tagsArr),
        JSON.stringify(normalizedContent),
        is_published ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return jsonError("Blog post not found", 404);
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM blog_posts WHERE id = ?",
      [id]
    );
    return NextResponse.json({ post: formatBlog(rows[0]) });
  } catch (err) {
    console.error("Error updating blog post:", err);
    return jsonError("Failed to update blog post", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { slug: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid blog ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM blog_posts WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Blog post not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting blog post:", err);
    return jsonError("Failed to delete blog post", 500);
  }
}
