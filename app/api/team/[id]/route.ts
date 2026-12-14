import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import {
  formatTeamMember,
  jsonError,
  parsePositiveIntId,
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
  if (!id) return jsonError("Invalid team member ID", 400);

  try {
    const {
      name,
      role,
      image_id = null,
      display_order = 0,
      is_active = true,
    } = await req.json();

    if (!name || !role) {
      return jsonError("Name and role are required", 400);
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "UPDATE team_members SET name = ?, role = ?, image_id = ?, display_order = ?, is_active = ? WHERE id = ?",
      [
        String(name).trim(),
        String(role).trim(),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      return jsonError("Team member not found", 404);
    }
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM team_members WHERE id = ?",
      [id]
    );
    return NextResponse.json({ member: formatTeamMember(rows[0]) });
  } catch (err) {
    console.error("Error updating team member:", err);
    return jsonError("Failed to update team member", 500);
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
  if (!id) return jsonError("Invalid team member ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM team_members WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Team member not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting team member:", err);
    return jsonError("Failed to delete team member", 500);
  }
}
