import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError, parsePositiveIntId } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

interface MediaRow extends DbRow {
  id: number;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  data: Buffer;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return jsonError("Invalid media ID", 400);

  try {
    const db = getPool();
    const rows = await db.query<MediaRow[]>(
      "SELECT id, original_name, mime_type, size_bytes, data FROM media_files WHERE id = ? LIMIT 1",
      [id]
    );

    const file = rows[0];
    if (!file) {
      return jsonError("Media file not found", 404);
    }

    const bytes = new Uint8Array(Buffer.from(file.data));
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": file.mime_type,
        "Content-Length": String(file.size_bytes),
        "Cache-Control": "public, max-age=3600",
        "Content-Disposition": `inline; filename="${file.original_name.replace(/"/g, "")}"`,
      },
    });
  } catch (err) {
    console.error("Error serving media from DB:", err);
    return jsonError("Failed to fetch media", 500);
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
  if (!id) return jsonError("Invalid media ID", 400);

  try {
    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "DELETE FROM media_files WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return jsonError("Media file not found", 404);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting media:", err);
    return jsonError("Failed to delete media", 500);
  }
}
