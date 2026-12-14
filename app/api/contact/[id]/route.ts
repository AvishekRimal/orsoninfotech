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
  if (!id) return jsonError("Invalid message ID", 400);

  try {
    const { status } = await req.json();
    const db = getPool();
    await db.query("UPDATE contact_messages SET status = ? WHERE id = ?", [
      status,
      id,
    ]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error updating message:", err);
    return jsonError("Failed to update message", 500);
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
  if (!id) return jsonError("Invalid message ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM contact_messages WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Contact message not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting message:", err);
    return jsonError("Failed to delete message", 500);
  }
}
