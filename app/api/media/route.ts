import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { DbRow, getPool } from "@/lib/server/db/pool";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT id, original_name, mime_type, size_bytes, alt_text, created_at FROM media_files ORDER BY id DESC LIMIT 100"
    );
    const files = rows.map((row) => ({
      ...row,
      url: `/api/media/${row.id}`,
    }));
    return NextResponse.json({ files });
  } catch (err) {
    console.error("Error listing media:", err);
    return jsonError("Failed to list media files", 500);
  }
}
