import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import {
  formatProject,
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
  if (!id) return jsonError("Invalid project ID", 400);

  try {
    const {
      title,
      slug,
      category,
      description,
      technologies = [],
      image_id = null,
      project_url = null,
      is_featured = false,
      display_order = 0,
      is_active = true,
    } = await req.json();

    // The address only changes when a new slug is sent, not when the title does.
    const wanted = slug ? toSlug(slug) : "";
    const finalSlug = wanted
      ? await uniqueSlug("projects", wanted, id)
      : null;
    const techArray = parseStringList(technologies);

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      `UPDATE projects
       SET title = ?, slug = COALESCE(?, slug), category = ?, description = ?, technologies = ?, image_id = ?, project_url = ?, is_featured = ?, display_order = ?, is_active = ?
       WHERE id = ?`,
      [
        String(title).trim(),
        finalSlug,
        String(category).trim(),
        String(description).trim(),
        JSON.stringify(techArray),
        image_id ? Number(image_id) : null,
        project_url ? String(project_url).trim() : null,
        is_featured ? 1 : 0,
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return jsonError("Project not found", 404);
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM projects WHERE id = ?",
      [id]
    );
    return NextResponse.json({ project: formatProject(rows[0]) });
  } catch (err) {
    console.error("Error updating project:", err);
    return jsonError("Failed to update project", 500);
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
  if (!id) return jsonError("Invalid project ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM projects WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Project not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting project:", err);
    return jsonError("Failed to delete project", 500);
  }
}
