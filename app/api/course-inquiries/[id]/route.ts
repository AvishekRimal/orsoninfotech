import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError, parsePositiveIntId } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid inquiry ID", 400);

  try {
    const { status } = await req.json();
    const db = getPool();
    await db.query("UPDATE course_inquiries SET status = ? WHERE id = ?", [
      status,
      id,
    ]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error updating inquiry:", err);
    return jsonError("Failed to update inquiry", 500);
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
  if (!id) return jsonError("Invalid inquiry ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM course_inquiries WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Inquiry not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting inquiry:", err);
    return jsonError("Failed to delete inquiry", 500);
  }
}
