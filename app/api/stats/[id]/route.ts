import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { formatStat, jsonError, parsePositiveIntId } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid stat ID", 400);

  try {
    const {
      label,
      value,
      suffix = "+",
      icon_name = "Rocket",
      display_order = 0,
      is_active = true,
    } = await req.json();

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "UPDATE hero_stats SET label = ?, value = ?, suffix = ?, icon_name = ?, display_order = ?, is_active = ? WHERE id = ?",
      [
        String(label).trim(),
        Number(value),
        String(suffix),
        String(icon_name),
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return jsonError("Stat not found", 404);
    }

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM hero_stats WHERE id = ?",
      [id]
    );
    return NextResponse.json({ stat: formatStat(rows[0]) });
  } catch (err) {
    console.error("Error updating stat:", err);
    return jsonError("Failed to update hero stat", 500);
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
  if (!id) return jsonError("Invalid stat ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM hero_stats WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Stat not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting stat:", err);
    return jsonError("Failed to delete hero stat", 500);
  }
}
