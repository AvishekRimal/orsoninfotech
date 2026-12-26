import { uniqueSlug } from "@/lib/server/slug";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import {
  formatService,
  jsonError,
  parsePositiveIntId,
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
  if (!id) return jsonError("Invalid service ID", 400);

  try {
    const {
      title,
      slug,
      description,
      icon_name = "Code",
      link = "/projects",
      image_id = null,
      display_order = 0,
      is_active = true,
    } = await req.json();

    // The address only changes when a new slug is sent, not when the title does.
    const wanted = slug ? toSlug(slug) : "";
    const finalSlug = wanted
      ? await uniqueSlug("services", wanted, id)
      : null;
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "UPDATE services SET title = ?, slug = COALESCE(?, slug), description = ?, icon_name = ?, link = ?, image_id = ?, display_order = ?, is_active = ? WHERE id = ?",
      [
        String(title).trim(),
        finalSlug,
        String(description).trim(),
        String(icon_name),
        String(link),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return jsonError("Service not found", 404);
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM services WHERE id = ?",
      [id]
    );
    return NextResponse.json({ service: formatService(rows[0]) });
  } catch (err) {
    console.error("Error updating service:", err);
    return jsonError("Failed to update service", 500);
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
  if (!id) return jsonError("Invalid service ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM services WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Service not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting service:", err);
    return jsonError("Failed to delete service", 500);
  }
}
