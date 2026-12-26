import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, resolveIncludeAll } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryStats } from "@/lib/server/queries";
import { formatStat, jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const access = resolveIncludeAll(req);
    if (access.errorResponse) return access.errorResponse;
    const { includeAll } = access;
    const stats = await queryStats(includeAll);
    return NextResponse.json({ stats });
  } catch (err) {
    console.error("Error fetching stats:", err);
    return jsonError("Failed to fetch hero stats", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const {
      label,
      value,
      suffix = "+",
      icon_name = "Rocket",
      display_order = 0,
      is_active = true,
    } = await req.json();

    if (!label || value === undefined || value === null) {
      return jsonError("Label and value are required", 400);
    }

    const db = getPool();
    const result = await db.query<DbUpsertResult>(
      "INSERT INTO hero_stats (label, value, suffix, icon_name, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?)",
      [
        String(label).trim(),
        Number(value),
        String(suffix),
        String(icon_name),
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );

    const rows = await db.query<DbRow[]>(
      "SELECT * FROM hero_stats WHERE id = ?",
      [result.insertId]
    );
    return NextResponse.json({ stat: formatStat(rows[0]) }, { status: 201 });
  } catch (err) {
    console.error("Error creating stat:", err);
    return jsonError("Failed to create hero stat", 500);
  }
}
