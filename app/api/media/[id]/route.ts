import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { jsonError, parsePositiveIntId } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

// Uploads can be SVG, which may carry scripts. Images shown through <img> never
// run them; these headers also stop them when the file URL is opened directly.
const MEDIA_SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; sandbox",
  "X-Content-Type-Options": "nosniff",
};

// HTTP headers cannot carry most non-Latin characters, so send an ASCII
// fallback name plus the exact name percent-encoded as UTF-8 (RFC 6266).
function inlineDisposition(name: string) {
  const fallback = name.replace(/[^\x20-\x7e]|["\\]/g, "_");
  const encoded = encodeURIComponent(name.toWellFormed()).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `inline; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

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
        ...MEDIA_SECURITY_HEADERS,
        "Content-Type": file.mime_type,
        "Content-Length": String(file.size_bytes),
        "Cache-Control": "public, max-age=3600",
        "Content-Disposition": inlineDisposition(file.original_name),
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
