import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { normalizeCourseDetails } from "@/lib/course-details";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import {
  formatCourse,
  jsonError,
  parsePositiveIntId,
  parseStringList,
  toSlug,
} from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid course ID", 400);

  try {
    const {
      title,
      slug,
      category,
      category_icon = "💻",
      description,
      image_id = null,
      is_featured = false,
      recommended = false,
      duration = "2 Months",
      level = "All Levels",
      highlights = [],
      details,
      display_order = 0,
      is_active = true,
    } = await req.json();

    // The URL only changes when a new slug is sent explicitly, not when the title does.
    const wanted = slug ? toSlug(slug) : "";
    const finalSlug = wanted
      ? await uniqueSlug("courses", wanted, id)
      : null;
    const highlightsArr = parseStringList(highlights);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `UPDATE courses
       SET slug = COALESCE(?, slug), title = ?, category = COALESCE(?, category), category_icon = ?, description = ?, image_id = ?, is_featured = ?, recommended = ?, duration = ?, level = ?, highlights = ?, details = COALESCE(?, details), display_order = ?, is_active = ?
       WHERE id = ?`,
      [
        finalSlug,
        String(title).trim(),
        category == null ? null : String(category).trim(),
        String(category_icon).trim() || "💻",
        String(description).trim(),
        image_id ? Number(image_id) : null,
        is_featured ? 1 : 0,
        recommended ? 1 : 0,
        String(duration).trim(),
        level,
        JSON.stringify(highlightsArr),
        details == null ? null : JSON.stringify(normalizeCourseDetails(details)),
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return jsonError("Course not found", 404);
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM courses WHERE id = ?",
      [id]
    );
    return NextResponse.json({ course: formatCourse(rows[0]) });
  } catch (err) {
    console.error("Error updating course:", err);
    return jsonError("Failed to update training course", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid course ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM courses WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Course not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting course:", err);
    return jsonError("Failed to delete training course", 500);
  }
}
