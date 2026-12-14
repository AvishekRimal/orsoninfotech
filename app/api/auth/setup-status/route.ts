import { NextResponse } from "next/server";
import { DbRow, getPool } from "@/lib/server/db/pool";
import { jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getPool();
    const rows = await db.query<DbRow[]>(
      "SELECT COUNT(*) AS cnt FROM admins"
    );
    const hasAdmin = Number(rows[0]?.cnt ?? 0) > 0;
    return NextResponse.json({ hasAdmin });
  } catch (err) {
    console.error("Setup status error:", err);
    return jsonError("Failed to check admin setup status", 500);
  }
}
