import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, resolveIncludeAll } from "@/lib/server/auth";
import { DbRow, DbUpsertResult, getPool } from "@/lib/server/db/pool";
import { queryTeamMembers } from "@/lib/server/queries";
import { formatTeamMember, jsonError } from "@/lib/server/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const access = resolveIncludeAll(req);
    if (access.errorResponse) return access.errorResponse;
    const { includeAll } = access;
    const team = await queryTeamMembers(includeAll);
    return NextResponse.json({ team });
  } catch (err) {
    console.error("Error fetching team:", err);
    return jsonError("Failed to fetch team members", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (auth.errorResponse) return auth.errorResponse;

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
      "INSERT INTO team_members (name, role, image_id, display_order, is_active) VALUES (?, ?, ?, ?, ?)",
      [
        String(name).trim(),
        String(role).trim(),
        image_id ? Number(image_id) : null,
        Number(display_order),
        is_active ? 1 : 0,
      ]
    );
    const rows = await db.query<DbRow[]>(
      "SELECT * FROM team_members WHERE id = ?",
      [result.insertId]
    );
    return NextResponse.json(
      { member: formatTeamMember(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating team member:", err);
    return jsonError("Failed to create team member", 500);
  }
}
